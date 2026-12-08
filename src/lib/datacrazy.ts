import { PIPELINE_STATUS_ID } from './constants';
import type { RawBusiness, RawLead, RawStage } from './domain';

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
 * Sync incremental ultra-rápido (~2 segundos, apenas 3 reqs HTTP):
 * Busca os 200 negócios e 200 leads atualizados mais recentemente na pipeline Status
 * (cobre ~48h-96h de atividade em tempo real), evitando qualquer timeout na Vercel Hobby.
 */
export async function fetchPipelineStatusIncremental(take = 200) {
  const stagesRes = await datacrazyRequest<{ data?: RawStage[] }>(
    `/pipelines/${PIPELINE_STATUS_ID}/stages`,
    { params: { take: 100 } }
  );
  const stages = (stagesRes.data || []).sort((a, b) => a.index - b.index);
  const allStageIds = stages.map((s) => s.id).join(',');

  const [bizRes, leadsRes] = await Promise.all([
    datacrazyRequest<{ data?: RawBusiness[]; count?: number }>('/businesses', {
      params: {
        take,
        skip: 0,
        'filter[stages]': allStageIds,
        sort: '-updatedAt',
      },
    }),
    datacrazyRequest<{ data?: RawLead[] }>('/leads', {
      params: {
        take,
        skip: 0,
        'complete[additionalFields]': 'true',
        'filter[stages]': `some ${allStageIds}`,
        sort: '-updatedAt',
      },
    }),
  ]);

  const businesses = bizRes.data || [];
  const leadsMap: Record<string, RawLead> = {};
  for (const l of leadsRes.data || []) {
    if (l.id) leadsMap[l.id] = l;
  }

  // Completa eventuais leads cujo negócio moveu sem alterar updatedAt do lead (máx 18 chamadas rápidas em lotes de 6)
  const missingLeadIds: string[] = [];
  const seenMissing = new Set<string>();
  for (const b of businesses) {
    if (b.leadId && !leadsMap[b.leadId] && !seenMissing.has(b.leadId)) {
      seenMissing.add(b.leadId);
      missingLeadIds.push(b.leadId);
      if (missingLeadIds.length >= 18) break;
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

  return {
    stages,
    businesses,
    totalBusinesses: typeof bizRes.count === 'number' ? bizRes.count : businesses.length,
    leadsMap,
    rateLimitRemaining: lastRateLimitRemaining,
  };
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
