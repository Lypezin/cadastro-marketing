import { ATENDENTES, OUTROS_ATENDENTE, PIPELINE_STATUS_ID } from './constants';
import { findAtendenteIndex, type RawBusiness, type RawLead, type RawStage } from './domain';
import type { AttendantTimeMetric, AttendantTimeSummary } from './types';

const API_BASE = process.env.DATACRAZY_API_BASE || 'https://api.g1.datacrazy.io/api/v1';

let lastRateLimitRemaining: number | null = null;
let lastRateLimitReset: number | null = null;

export function getRateLimitTelemetry() {
  return {
    remaining: lastRateLimitRemaining,
    resetSeconds: lastRateLimitReset,
  };
}

function getApiKey(): string {
  const key = process.env.DATACRAZY_API_KEY;
  if (!key) {
    throw new Error('DATACRAZY_API_KEY não configurada nas variáveis de ambiente.');
  }
  return key;
}

function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const url = new URL(`${API_BASE}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, String(v));
      }
    }
  }
  return url.toString();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function datacrazyRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    params?: Record<string, string | number | undefined>;
    body?: unknown;
    maxRetries?: number;
  } = {}
): Promise<T> {
  const { method = 'GET', params, body, maxRetries = 4 } = options;
  const url = buildUrl(path, params);
  const key = getApiKey();

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });

    const rem = res.headers.get('x-ratelimit-remaining');
    const rst = res.headers.get('x-ratelimit-reset');
    if (rem !== null) lastRateLimitRemaining = Number(rem);
    if (rst !== null) lastRateLimitReset = Number(rst);

    if (res.ok) {
      const text = await res.text();
      if (!text) return {} as T;
      return JSON.parse(text) as T;
    }

    if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
      const retryAfterHeader = Number(res.headers.get('retry-after') || rst || 0);
      const waitMs =
        res.status === 429
          ? Math.min(Math.max(retryAfterHeader * 1000, 4000 * attempt), 20000)
          : 1500 * attempt;
      await sleep(waitMs);
      continue;
    }

    const errText = await res.text().catch(() => '');
    throw new Error(`DataCrazy ${res.status} em ${method} ${path}: ${errText.slice(0, 240)}`);
  }

  throw new Error(`DataCrazy falhou após ${maxRetries} tentativas em ${path}`);
}

/**
 * Pagina um endpoint usando take=1000 em pequenos lotes paralelos (concurrency = 3),
 * mantendo o consumo bem abaixo dos 60 req/min do DataCrazy.
 */
async function paginateAll<T>(
  path: string,
  baseParams: Record<string, string | number>,
  take = 1000,
  concurrency = 3
): Promise<T[]> {
  // Primeira página para descobrir se há total/count ou mais páginas
  const first = await datacrazyRequest<{ data?: T[]; count?: number }>(path, {
    params: { ...baseParams, take, skip: 0 },
  });
  const firstItems = first.data || [];
  if (firstItems.length < take) return firstItems;

  const all: T[] = [...firstItems];

  // Se o endpoint retorna count (como /businesses), sabemos exatamente quantas páginas faltam
  if (typeof first.count === 'number' && first.count > take) {
    const skips: number[] = [];
    for (let s = take; s < first.count; s += take) skips.push(s);

    for (let i = 0; i < skips.length; i += concurrency) {
      const chunk = skips.slice(i, i + concurrency);
      const results = await Promise.all(
        chunk.map((skip) =>
          datacrazyRequest<{ data?: T[] }>(path, {
            params: { ...baseParams, take, skip },
          })
        )
      );
      for (const r of results) {
        if (r.data?.length) all.push(...r.data);
      }
    }
    return all;
  }

  // Sem count (como /leads): busca em rodadas paralelas até uma página vir menor que take
  let skip = take;
  for (;;) {
    const batchSkips = Array.from({ length: concurrency }, (_, k) => skip + k * take);
    const results = await Promise.all(
      batchSkips.map((s) =>
        datacrazyRequest<{ data?: T[] }>(path, {
          params: { ...baseParams, take, skip: s },
        })
      )
    );
    let done = false;
    for (const r of results) {
      const items = r.data || [];
      if (items.length) all.push(...items);
      if (items.length < take) {
        done = true;
        break;
      }
    }
    if (done) break;
    skip += concurrency * take;
  }

  return all;
}

/**
 * Sync completo otimizado:
 * ~13 requisições HTTP no total (em vez de ~110 do Apps Script legado).
 */
export async function fetchPipelineStatusFull() {
  const stagesRes = await datacrazyRequest<{ data?: RawStage[] }>(
    `/pipelines/${PIPELINE_STATUS_ID}/stages`,
    { params: { take: 100 } }
  );
  const stages = (stagesRes.data || []).sort((a, b) => a.index - b.index);
  const allStageIds = stages.map((s) => s.id).join(',');

  // Executa businesses e leads em paralelo (3 páginas simultâneas cada, total ~12 reqs)
  const [businesses, leadsArr] = await Promise.all([
    paginateAll<RawBusiness>('/businesses', { 'filter[stages]': allStageIds }, 1000, 3),
    paginateAll<RawLead>(
      '/leads',
      {
        'complete[additionalFields]': 'true',
        'filter[stages]': `some ${allStageIds}`,
      },
      1000,
      2
    ),
  ]);

  const leadsMap: Record<string, RawLead> = {};
  for (const l of leadsArr) {
    if (l.id) leadsMap[l.id] = l;
  }

  return {
    stages,
    businesses,
    leadsMap,
    rateLimitRemaining: lastRateLimitRemaining,
  };
}

/**
 * Sync incremental preciso (~3-5s):
 * Busca os 150 negócios mais ativos + 500 leads mais recentes na pipeline Status,
 * além de atualizar leads da fila aberta (extraLeadIds) e até 40 leads antigos que
 * voltaram a se mover hoje (nunca sobrescreve negócios sem additionalFields).
 * Retorna também `leadsOnly` (leads cujo additionalFields mudou sem mover o negócio),
 * garantindo paridade exata com o Apps Script.
 */
export async function fetchPipelineStatusIncremental(
  take = 150,
  extraLeadIds: string[] = []
) {
  const stagesRes = await datacrazyRequest<{ data?: RawStage[] }>(
    `/pipelines/${PIPELINE_STATUS_ID}/stages`,
    { params: { take: 100 } }
  );
  const stages = (stagesRes.data || []).sort((a, b) => a.index - b.index);
  const allStageIds = stages.map((s) => s.id).join(',');

  // 2 requisições paralelas: negócios mais ativos + 500 leads mais novos com additionalFields
  const [bizRes, leadsRes] = await Promise.all([
    datacrazyRequest<{ data?: RawBusiness[]; count?: number }>('/businesses', {
      params: {
        take,
        skip: 0,
        'filter[stages]': allStageIds,
        'order[lastMovedAt]': 'desc',
        sort: '-updatedAt',
      },
    }),
    datacrazyRequest<{ data?: RawLead[] }>('/leads', {
      params: {
        take: Math.max(take, 1000),
        skip: 0,
        'complete[additionalFields]': 'true',
        'filter[stages]': `some ${allStageIds}`,
      },
    }),
  ]);

  const rawBusinesses = bizRes.data || [];
  // Prioriza negócios com movimentação/edição mais recente ao completar leads antigos
  const businesses = [...rawBusinesses].sort((a, b) => {
    const ta = Math.max(Date.parse(a.updatedAt || '') || 0, Date.parse(a.lastMovedAt || '') || 0);
    const tb = Math.max(Date.parse(b.updatedAt || '') || 0, Date.parse(b.lastMovedAt || '') || 0);
    return tb - ta;
  });
  const leadsList = leadsRes.data || [];
  const leadsMap: Record<string, RawLead> = {};
  for (const l of leadsList) {
    if (l.id) leadsMap[l.id] = l;
  }

  // Coleta leads da fila aberta + leads antigos cujos negócios se moveram hoje e não vieram nos 500 novos
  const missingLeadIds: string[] = [];
  const seenMissing = new Set<string>();
  const bizLeadIds = new Set<string>();
  const pushMissing = (id: string | null | undefined) => {
    if (!id || leadsMap[id] || seenMissing.has(id) || missingLeadIds.length >= 28) return;
    seenMissing.add(id);
    missingLeadIds.push(id);
  };

  for (const id of extraLeadIds) {
    pushMissing(id);
  }
  for (const b of businesses) {
    if (b.leadId) {
      bizLeadIds.add(b.leadId);
      pushMissing(b.leadId);
    }
  }

  for (let i = 0; i < missingLeadIds.length; i += 6) {
    const chunk = missingLeadIds.slice(i, i + 6);
    const fetched = await Promise.all(
      chunk.map((id) =>
        datacrazyRequest<RawLead>(`/leads/${id}`, {
          params: { 'complete[additionalFields]': 'true' },
          maxRetries: 2,
        }).catch(() => null)
      )
    );
    for (const l of fetched) {
      if (l?.id) leadsMap[l.id] = l;
    }
  }

  // Filtra negócios que efetivamente possuem lead completo com additionalFields (evita apagar datas!)
  const resolvedBusinesses = businesses.filter((b) => Boolean(b.leadId && leadsMap[b.leadId]));

  // Leads recentes ou da fila aberta cujo additionalFields pode ter mudado sem mover o negócio
  const leadsOnly = Object.values(leadsMap).filter((l) => Boolean(l.id && !bizLeadIds.has(l.id)));

  return {
    stages,
    businesses: resolvedBusinesses,
    leadsOnly,
    totalBusinesses: typeof bizRes.count === 'number' ? bizRes.count : businesses.length,
    leadsMap,
    rateLimitRemaining: lastRateLimitRemaining,
  };
}

interface RawConversationAttendant {
  id?: string;
  userId?: string;
  name?: string;
  isAgent?: boolean;
}

interface RawConversation {
  id?: string;
  finished?: boolean;
  isPending?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastReceivedMessageDate?: string | null;
  lastSendedMessageDate?: string | null;
  attendants?: RawConversationAttendant[];
  currentThread?: {
    waitTimeInMs?: number | null;
    startedAt?: string | null;
    createdAt?: string | null;
  } | null;
}

export function emptyAttendantTimeSummary(): AttendantTimeSummary {
  return {
    updatedAt: new Date().toISOString(),
    totalConversations: 0,
    teamAvgWaitMin: null,
    teamAvgRespMin: null,
    fastestAttendant: null,
    attendants: ATENDENTES.map((a) => ({
      nome: a.nome,
      cor: a.cor,
      chats: 0,
      activeChats: 0,
      pendingChats: 0,
      avgWaitMin: null,
      waitSamples: 0,
      avgRespMin: null,
      respSamples: 0,
    })),
  };
}

interface CachedAttendantTime {
  ts: number;
  data: AttendantTimeSummary;
}

const gCache = globalThis as unknown as { __entregoAttendantTimeCache?: CachedAttendantTime };

/**
 * Calcula Tempo Médio de 1º Atendimento (Espera) e Tempo Médio de Resposta por Atendente
 * a partir de GET /conversations do DataCrazy (com cache de 90s em memória).
 */
export async function fetchAttendantResponseTimes(
  take = 250,
  forceRefresh = false
): Promise<AttendantTimeSummary> {
  const now = Date.now();
  const cached = gCache.__entregoAttendantTimeCache;
  if (!forceRefresh && cached && now - cached.ts < 120_000) {
    return cached.data;
  }

  try {
    const res = await datacrazyRequest<{ data?: RawConversation[] }>('/conversations', {
      params: { take },
      maxRetries: 2,
    });
    const list = res.data || [];

    const buckets = [
      ...ATENDENTES.map((a) => ({
        nome: a.nome as string,
        cor: a.cor as string,
        chats: 0,
        activeChats: 0,
        pendingChats: 0,
        waitSumMs: 0,
        waitSamples: 0,
        respSumMs: 0,
        respSamples: 0,
      })),
      {
        nome: OUTROS_ATENDENTE.nome as string,
        cor: OUTROS_ATENDENTE.cor as string,
        chats: 0,
        activeChats: 0,
        pendingChats: 0,
        waitSumMs: 0,
        waitSamples: 0,
        respSumMs: 0,
        respSamples: 0,
      },
    ];

    let teamWaitSum = 0;
    let teamWaitN = 0;
    let teamRespSum = 0;
    let teamRespN = 0;

    for (const c of list) {
      const humans = (c.attendants || []).filter((a) => !a.isAgent && a.name);
      if (!humans.length) continue;

      const th = c.currentThread;
      let waitMs: number | null = null;
      if (th && typeof th.waitTimeInMs === 'number' && th.waitTimeInMs > 0 && th.waitTimeInMs < 86_400_000) {
        waitMs = th.waitTimeInMs;
      } else if (th && th.startedAt && th.createdAt) {
        const diff = new Date(th.startedAt).getTime() - new Date(th.createdAt).getTime();
        if (diff > 0 && diff < 86_400_000) waitMs = diff;
      }

      let respMs: number | null = null;
      if (c.lastSendedMessageDate && c.lastReceivedMessageDate) {
        const diff =
          new Date(c.lastSendedMessageDate).getTime() - new Date(c.lastReceivedMessageDate).getTime();
        if (diff > 0 && diff < 28_800_000) respMs = diff;
      }

      const seenIdx = new Set<number>();
      for (const a of humans) {
        const idx = findAtendenteIndex(a.name || '');
        if (seenIdx.has(idx)) continue;
        seenIdx.add(idx);
        const b = buckets[idx];
        b.chats++;
        if (!c.finished) b.activeChats++;
        if (c.isPending) b.pendingChats++;
        if (waitMs !== null) {
          b.waitSumMs += waitMs;
          b.waitSamples++;
          if (idx < ATENDENTES.length) {
            teamWaitSum += waitMs;
            teamWaitN++;
          }
        }
        if (respMs !== null) {
          b.respSumMs += respMs;
          b.respSamples++;
          if (idx < ATENDENTES.length) {
            teamRespSum += respMs;
            teamRespN++;
          }
        }
      }
    }

    const mapped: AttendantTimeMetric[] = buckets
      .filter((b, idx) => idx < ATENDENTES.length || b.chats > 0)
      .map((b) => ({
        nome: b.nome,
        cor: b.cor,
        chats: b.chats,
        activeChats: b.activeChats,
        pendingChats: b.pendingChats,
        avgWaitMin: b.waitSamples > 0 ? Number((b.waitSumMs / b.waitSamples / 60000).toFixed(1)) : null,
        waitSamples: b.waitSamples,
        avgRespMin: b.respSamples > 0 ? Number((b.respSumMs / b.respSamples / 60000).toFixed(1)) : null,
        respSamples: b.respSamples,
      }));

    // Ordena equipe oficial do mais rápido ao mais lento (quem não tem amostra vai para o fim, Outros sempre por último)
    const named = mapped.filter((m) => m.nome !== OUTROS_ATENDENTE.nome);
    const others = mapped.filter((m) => m.nome === OUTROS_ATENDENTE.nome);
    named.sort((a, b) => {
      const av = a.avgWaitMin ?? 999999;
      const bv = b.avgWaitMin ?? 999999;
      return av - bv || b.chats - a.chats;
    });

    const fastest = named.find((m) => m.avgWaitMin !== null) || null;

    const summary: AttendantTimeSummary = {
      updatedAt: new Date().toISOString(),
      totalConversations: list.length,
      teamAvgWaitMin: teamWaitN > 0 ? Number((teamWaitSum / teamWaitN / 60000).toFixed(1)) : null,
      teamAvgRespMin: teamRespN > 0 ? Number((teamRespSum / teamRespN / 60000).toFixed(1)) : null,
      fastestAttendant:
        fastest && fastest.avgWaitMin !== null
          ? { nome: fastest.nome, avgWaitMin: fastest.avgWaitMin }
          : null,
      attendants: [...named, ...others],
    };

    gCache.__entregoAttendantTimeCache = { ts: now, data: summary };
    return summary;
  } catch {
    return cached?.data || emptyAttendantTimeSummary();
  }
}

/**
 * Busca unitária ultra-rápida (~300ms) para processamento de Webhooks em tempo real.
 */
export async function fetchSingleLeadAndBusiness(params: {
  leadId?: string | null;
  businessId?: string | null;
  validStageIds: Set<string>;
}): Promise<{ lead: RawLead | null; business: RawBusiness | null }> {
  let business: RawBusiness | null = null;
  let leadId = params.leadId || null;

  if (params.businessId) {
    try {
      business = await datacrazyRequest<RawBusiness>(`/businesses/${params.businessId}`);
      if (business?.leadId) leadId = business.leadId;
    } catch {
      business = null;
    }
  }

  if (!leadId) {
    return { lead: null, business: null };
  }

  const lead = await datacrazyRequest<RawLead>(`/leads/${leadId}`, {
    params: { 'complete[additionalFields]': 'true' },
  });

  // Se não veio businessId ou se o negócio não é da pipeline Status, procura o negócio do lead na pipeline Status
  if (!business || !params.validStageIds.has(business.stageId)) {
    const allStageIds = Array.from(params.validStageIds).join(',');
    if (allStageIds) {
      const bRes = await datacrazyRequest<{ data?: RawBusiness[] }>('/businesses', {
        params: {
          take: 20,
          'filter[leadId]': leadId,
          'filter[stages]': allStageIds,
        },
      });
      const list = (bRes.data || []).filter((b) => params.validStageIds.has(b.stageId));
      if (list.length > 0) {
        list.sort((a, b) => (b.lastMovedAt || '').localeCompare(a.lastMovedAt || ''));
        business = list[0];
      } else {
        business = null;
      }
    }
  }

  return { lead, business };
}

export async function listPipelines() {
  const res = await datacrazyRequest<{ data?: Array<{ id: string; name: string }> }>('/pipelines', {
    params: { take: 100 },
  });
  return res.data || [];
}

export async function listPipelineStages(pipelineId: string) {
  const res = await datacrazyRequest<{ data?: RawStage[] }>(`/pipelines/${pipelineId}/stages`, {
    params: { take: 100 },
  });
  return (res.data || []).sort((a, b) => a.index - b.index);
}

export async function findLeadByPhone(phone: string): Promise<RawLead | null> {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  try {
    const res = await datacrazyRequest<{ data?: RawLead[] }>('/leads', {
      params: { take: 5, search: digits.slice(-9) },
    });
    const list = res.data || [];
    const exact = list.find((l) => String(l.phone || '').replace(/\D/g, '').endsWith(digits.slice(-9)));
    return exact || null;
  } catch {
    return null;
  }
}

export async function createLeadInDataCrazy(payload: Record<string, unknown>): Promise<RawLead> {
  return datacrazyRequest<RawLead>('/leads', {
    method: 'POST',
    body: payload,
  });
}

export async function updateLeadInDataCrazy(
  leadId: string,
  payload: Record<string, unknown>
): Promise<RawLead> {
  return datacrazyRequest<RawLead>(`/leads/${leadId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export async function createBusinessInDataCrazy(payload: {
  leadId: string;
  stageId: string;
  pipelineId?: string;
}): Promise<RawBusiness> {
  return datacrazyRequest<RawBusiness>('/businesses', {
    method: 'POST',
    body: payload,
  });
}
