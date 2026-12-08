import {
  ATENDENTES,
  CAMPOS_DATACRAZY,
  CATEGORIAS_IFOOD,
  CORES_IFOOD,
  ETAPAS_FILA,
  OUTROS_ATENDENTE,
  REGIOES,
  SEM_ATENDENTE,
  SEM_REGIAO,
  STATUS_FECHADOS,
  TIMEZONE,
} from './constants';
import type {
  DailySeriesPoint,
  DaySummary,
  IfoodSummary,
  MonthlySummary,
  PipelineLead,
  PipelineStage,
  RangeSummary,
  RecentActivityItem,
  RowMetric,
  SevenDaysSummary,
  StageFunnelItem,
} from './types';

// ============================================================
// DATAS NO FUSO AMERICA/SAO_PAULO
// ============================================================

export function todaySP(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function toLocalDateSP(isoTimestamp: string | null | undefined): string | null {
  if (!isoTimestamp) return null;
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return null;
  return todaySP(d);
}

export function extractDateISO(valor: unknown): string | null {
  if (!valor) return null;
  const s = String(valor).trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  return null;
}

export function addDaysISO(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

export function formatDateBR(iso: string | null | undefined): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
}

export function formatShortBR(iso: string): string {
  const parts = iso.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : iso;
}

export function isBusinessHoursSP(now: Date = new Date()): boolean {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const wd = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  if (wd === 'Sun') return false;
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const mins = h * 60 + m;
  return mins >= 9 * 60 && mins <= 18 * 60 + 35;
}

// ============================================================
// NORMALIZAÇÃO E REGRAS DE NEGÓCIO
// ============================================================

export function normalizeText(s: string | null | undefined): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const ETAPAS_FILA_NORM = ETAPAS_FILA.map((e) => normalizeText(e));

export function etapaNaFila(etapa: string | null | undefined): boolean {
  const e = normalizeText(etapa);
  if (!e) return false;
  return ETAPAS_FILA_NORM.some((x) => e === x || e.includes(x));
}

export function categorizeIfood(valor: string | null | undefined): string {
  const raw = String(valor || '').trim();
  if (!raw) return 'Conversas';
  const t = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (t.includes('nao tenho conta')) return 'Não tenho conta no IFood';
  if (t.includes('nuvem')) return 'Nuvem';
  if (/\bsou ol\b/.test(t)) return 'Sou OL';
  if (t.includes('fila de espera')) return 'Fila de espera';
  return 'Outros';
}

export interface RawAdditionalField {
  value?: unknown;
  additionalField?: { id?: string; name?: string };
}

export interface RawLead {
  id: string;
  name?: string;
  phone?: string;
  additionalFields?: RawAdditionalField[];
}

export interface RawStage {
  id: string;
  name: string;
  index: number;
}

export interface RawBusiness {
  id: string;
  code?: number;
  leadId: string;
  stageId: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  lastMovedAt?: string;
  attendant?: { id?: string; name?: string } | null;
  stage?: { id?: string; name?: string } | null;
  lead?: RawLead | null;
}

export function getAdditionalField(lead: RawLead | null | undefined, fieldName: string): string | null {
  const campos = lead?.additionalFields || [];
  if (!campos.length) return null;
  const alvo = fieldName.trim().toLowerCase();
  const semEspaco = (s: string) => s.replace(/\s+/g, '');
  const nomeDe = (a: RawAdditionalField) => String(a.additionalField?.name || '').trim().toLowerCase();
  const item =
    campos.find((a) => nomeDe(a) === alvo) ||
    campos.find((a) => semEspaco(nomeDe(a)) === semEspaco(alvo));
  if (!item || item.value == null) return null;
  const str = String(item.value).trim();
  return str || null;
}

export function resolveRegiao(lead: RawLead | null | undefined): string {
  const sub = String(getAdditionalField(lead, CAMPOS_DATACRAZY.subpraca) || '').toLowerCase();
  if (sub.includes('tabo')) return 'Taboão da Serra';
  return String(getAdditionalField(lead, CAMPOS_DATACRAZY.regiao) || '').trim() || SEM_REGIAO;
}

export function mapSingleBusinessToLead(
  n: RawBusiness,
  leadObj: RawLead | null | undefined,
  stageOrderMap: Record<string, number>,
  stageNameMap: Record<string, string>
): PipelineLead {
  const lead = leadObj || n.lead || ({ id: n.leadId } as RawLead);
  const ifoodRaw = String(getAdditionalField(lead, CAMPOS_DATACRAZY.ifood) || '').trim();
  const statusStr = String(n.status || '').trim();
  const aberto = !STATUS_FECHADOS.includes(statusStr.toLowerCase() as (typeof STATUS_FECHADOS)[number]);

  return {
    lead_id: n.leadId,
    business_id: n.id,
    code: typeof n.code === 'number' ? n.code : null,
    lead_name: String(lead.name || '').trim(),
    phone: String(lead.phone || '').trim(),
    attendant: n.attendant?.name?.trim() || SEM_ATENDENTE,
    regiao: resolveRegiao(lead),
    subpraca: String(getAdditionalField(lead, CAMPOS_DATACRAZY.subpraca) || '').trim(),
    etapa: n.stage?.name || stageNameMap[n.stageId] || '',
    stage_id: n.stageId,
    ordem_etapa: stageOrderMap[n.stageId] ?? 99,
    status_negocio: statusStr,
    aberto,
    rodando: String(getAdditionalField(lead, CAMPOS_DATACRAZY.rodando) || '').trim(),
    ifood: ifoodRaw,
    categoria_ifood: categorizeIfood(ifoodRaw),
    modal: String(getAdditionalField(lead, CAMPOS_DATACRAZY.modal) || '').trim(),
    criado_em: toLocalDateSP(n.createdAt),
    dt_enviar: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.dtEnviar)),
    dt_1: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.dt1)),
    liberado_dia: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.liberadoDia)),
    rodou_dia: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.rodouDia)),
    last_moved_at: n.lastMovedAt || null,
    business_updated_at: n.updatedAt || null,
  };
}

export function mapRawToPipelineLeads(
  stages: RawStage[],
  businesses: RawBusiness[],
  leadsMap: Record<string, RawLead>
): PipelineLead[] {
  const stageOrderMap: Record<string, number> = {};
  const stageNameMap: Record<string, string> = {};
  stages.forEach((s) => {
    stageOrderMap[s.id] = s.index;
    stageNameMap[s.id] = s.name;
  });

  // Deduplica por leadId: negócio movido mais recentemente na pipeline Status
  const porLead: Record<string, RawBusiness> = {};
  for (const n of businesses) {
    if (!n.leadId) continue;
    const atual = porLead[n.leadId];
    if (!atual || (n.lastMovedAt || '') > (atual.lastMovedAt || '')) {
      porLead[n.leadId] = n;
    }
  }

  return Object.values(porLead)
    .map((n) => mapSingleBusinessToLead(n, leadsMap[n.leadId], stageOrderMap, stageNameMap))
    .sort(
      (a, b) =>
        a.ordem_etapa - b.ordem_etapa ||
        a.attendant.localeCompare(b.attendant) ||
        a.lead_name.localeCompare(b.lead_name)
    );
}

// ============================================================
// AGREGADORES (DIA, 7 DIAS, MENSAL, IFOOD)
// ============================================================

function initRegioes(): RowMetric[] {
  return [
    ...REGIOES.map((r) => ({ rotulo: r.rotulo, valor: r.valor, env: 0, lib: 0, rod: 0 })),
    { rotulo: SEM_REGIAO, valor: SEM_REGIAO, env: 0, lib: 0, rod: 0 },
  ];
}

function initAtendentes(): RowMetric[] {
  return [
    ...ATENDENTES.map((a) => ({ rotulo: a.nome, cor: a.cor, env: 0, lib: 0, rod: 0 })),
    { rotulo: OUTROS_ATENDENTE.nome, cor: OUTROS_ATENDENTE.cor, env: 0, lib: 0, rod: 0 },
  ];
}

export function findAtendenteIndex(nome: string): number {
  const n = String(nome || '').toLowerCase();
  for (let i = 0; i < ATENDENTES.length; i++) {
    if (n.includes(ATENDENTES[i].trecho)) return i;
  }
  return ATENDENTES.length;
}

function findRegiaoRow(regs: RowMetric[], regiao: string): RowMetric {
  return regs.find((g) => g.valor === regiao) || regs[regs.length - 1];
}

export function computeDaySummary(leads: PipelineLead[], dateRef: string): DaySummary {
  const ontem = addDaysISO(dateRef, -1);
  const anteontem = addDaysISO(dateRef, -2);
  const regs = initRegioes();
  const ats = initAtendentes();
  let env = 0;
  let lib = 0;
  let rod = 0;
  let envOntem = 0;
  let libOntem = 0;
  let rodOntem = 0;
  const filaAguardando: PipelineLead[] = [];

  for (const r of leads) {
    // Comparativo do dia anterior (ontem)
    let yEnv = r.dt_enviar === ontem;
    if (yEnv && !r.liberado_dia && !etapaNaFila(r.etapa)) yEnv = false;
    if (yEnv) envOntem++;
    if (r.liberado_dia === ontem) libOntem++;
    if (r.rodou_dia === anteontem) rodOntem++;

    let mEnv = r.dt_enviar === dateRef;
    const mLib = r.liberado_dia === dateRef;
    const mRod = r.rodou_dia === ontem;

    // Regra oficial da TV: enviado só conta se já foi liberado ou está numa etapa da fila
    if (mEnv && !r.liberado_dia && !etapaNaFila(r.etapa)) {
      mEnv = false;
    }

    if (!mEnv && !mLib && !mRod) continue;

    const reg = findRegiaoRow(regs, r.regiao);
    const at = ats[findAtendenteIndex(r.attendant)];

    if (mEnv) {
      env++;
      reg.env++;
      at.env++;
    }
    if (mLib) {
      lib++;
      reg.lib++;
      at.lib++;
    }
    if (mRod) {
      rod++;
      reg.rod++;
      at.rod++;
    }

    if (mEnv && !r.liberado_dia && r.lead_name && etapaNaFila(r.etapa)) {
      filaAguardando.push(r);
    }
  }

  filaAguardando.sort(
    (a, b) =>
      a.ordem_etapa - b.ordem_etapa ||
      a.attendant.localeCompare(b.attendant) ||
      a.lead_name.localeCompare(b.lead_name)
  );

  return {
    dataRef: dateRef,
    ontem,
    totais: {
      env,
      lib,
      rod,
      aguardando: filaAguardando.length,
      taxaLib: env > 0 ? Math.round((lib / env) * 100) : 0,
    },
    comparativoOntem: {
      env: envOntem,
      lib: libOntem,
      rod: rodOntem,
    },
    porRegiao: regs,
    porAtendente: ats,
    filaAguardando,
  };
}

export function computeSevenDaysSummary(leads: PipelineLead[], dateRef: string): SevenDaysSummary {
  const inicio = addDaysISO(dateRef, -6);
  const regs = initRegioes();
  const ats = initAtendentes();
  const serieMap: Record<string, DailySeriesPoint> = {};

  for (let i = 6; i >= 0; i--) {
    const d = addDaysISO(dateRef, -i);
    serieMap[d] = { date: d, label: formatShortBR(d), env: 0, lib: 0, rod: 0 };
  }

  let env = 0;
  let lib = 0;
  let rod = 0;

  for (const r of leads) {
    const mEnv = !!r.dt_enviar && r.dt_enviar >= inicio && r.dt_enviar <= dateRef;
    const mLib = !!r.liberado_dia && r.liberado_dia >= inicio && r.liberado_dia <= dateRef;
    const mRod = !!r.rodou_dia && r.rodou_dia >= inicio && r.rodou_dia <= dateRef;

    if (!mEnv && !mLib && !mRod) continue;

    const reg = findRegiaoRow(regs, r.regiao);
    const at = ats[findAtendenteIndex(r.attendant)];

    if (mEnv) {
      env++;
      reg.env++;
      at.env++;
      if (r.dt_enviar && serieMap[r.dt_enviar]) serieMap[r.dt_enviar].env++;
    }
    if (mLib) {
      lib++;
      reg.lib++;
      at.lib++;
      if (r.liberado_dia && serieMap[r.liberado_dia]) serieMap[r.liberado_dia].lib++;
    }
    if (mRod) {
      rod++;
      reg.rod++;
      at.rod++;
      if (r.rodou_dia && serieMap[r.rodou_dia]) serieMap[r.rodou_dia].rod++;
    }
  }

  return {
    inicio,
    fim: dateRef,
    totais: {
      env,
      lib,
      rod,
      taxaLib: env > 0 ? Math.round((lib / env) * 100) : 0,
    },
    serieDiaria: Object.values(serieMap),
    porRegiao: regs,
    porAtendente: ats,
  };
}

export function computeMonthlySummary(
  leads: PipelineLead[],
  monthKey: string,
  todayIso: string,
  custoMensal: number = 0,
  useDt1: boolean = false
): MonthlySummary {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const diasNoMes = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const isCurrentMonth = todayIso.startsWith(monthKey);
  const diasDecorridos = isCurrentMonth
    ? Math.max(1, Number(todayIso.slice(8, 10)))
    : todayIso > `${monthKey}-31`
      ? diasNoMes
      : 1;

  const regs = initRegioes();
  const ats = initAtendentes();
  const serieMap: Record<string, DailySeriesPoint> = {};

  for (let day = 1; day <= diasNoMes; day++) {
    const d = `${monthKey}-${String(day).padStart(2, '0')}`;
    serieMap[d] = { date: d, label: String(day).padStart(2, '0'), env: 0, lib: 0, rod: 0 };
  }

  let env = 0;
  let lib = 0;
  let rod = 0;

  for (const r of leads) {
    const dtBaseEnv = useDt1 ? r.dt_1 : r.dt_enviar;
    const mEnv = !!dtBaseEnv && dtBaseEnv.startsWith(monthKey);
    const mLib = !!r.liberado_dia && r.liberado_dia.startsWith(monthKey);
    const mRod = !!r.rodou_dia && r.rodou_dia.startsWith(monthKey);

    if (!mEnv && !mLib && !mRod) continue;

    const reg = findRegiaoRow(regs, r.regiao);
    const at = ats[findAtendenteIndex(r.attendant)];

    if (mEnv) {
      env++;
      reg.env++;
      at.env++;
      if (dtBaseEnv && serieMap[dtBaseEnv]) serieMap[dtBaseEnv].env++;
    }
    if (mLib) {
      lib++;
      reg.lib++;
      at.lib++;
      if (r.liberado_dia && serieMap[r.liberado_dia]) serieMap[r.liberado_dia].lib++;
    }
    if (mRod) {
      rod++;
      reg.rod++;
      at.rod++;
      if (r.rodou_dia && serieMap[r.rodou_dia]) serieMap[r.rodou_dia].rod++;
    }
  }

  const fator = diasNoMes / Math.max(1, diasDecorridos);

  return {
    monthKey,
    useDt1,
    diasDecorridos,
    diasNoMes,
    totais: {
      env,
      lib,
      rod,
      taxaLib: env > 0 ? Math.round((lib / env) * 100) : 0,
    },
    projecao: {
      env: Math.round(env * fator),
      lib: Math.round(lib * fator),
      rod: Math.round(rod * fator),
    },
    mediaDiaria: {
      env: Number((env / Math.max(1, diasDecorridos)).toFixed(1)),
      lib: Number((lib / Math.max(1, diasDecorridos)).toFixed(1)),
      rod: Number((rod / Math.max(1, diasDecorridos)).toFixed(1)),
    },
    custoMensal,
    serieDiaria: Object.values(serieMap),
    porRegiao: regs,
    porAtendente: ats,
  };
}

export function computeIfoodSummary(leads: PipelineLead[], dateRef: string, days: number = 14): IfoodSummary {
  const inicio = addDaysISO(dateRef, -(days - 1));
  const catCounts: Record<string, number> = {};
  CATEGORIAS_IFOOD.forEach((c) => (catCounts[c] = 0));

  const serieMap: Record<string, Record<string, string | number>> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = addDaysISO(dateRef, -i);
    const row: Record<string, string | number> = { date: d, label: formatShortBR(d) };
    CATEGORIAS_IFOOD.forEach((c) => (row[c] = 0));
    serieMap[d] = row;
  }

  const regMap: Record<string, { regiao: string; total: number; porCat: Record<string, number> }> = {};
  [...REGIOES.map((r) => r.valor), SEM_REGIAO].forEach((r) => {
    regMap[r] = { regiao: r, total: 0, porCat: {} };
    CATEGORIAS_IFOOD.forEach((c) => (regMap[r].porCat[c] = 0));
  });

  const atList = [
    ...ATENDENTES.map((a) => ({ atendente: a.nome, cor: a.cor, total: 0, porCat: {} as Record<string, number> })),
    { atendente: OUTROS_ATENDENTE.nome, cor: OUTROS_ATENDENTE.cor, total: 0, porCat: {} as Record<string, number> },
  ];
  atList.forEach((a) => CATEGORIAS_IFOOD.forEach((c) => (a.porCat[c] = 0)));

  let total = 0;

  for (const r of leads) {
    if (!r.criado_em || r.criado_em < inicio || r.criado_em > dateRef) continue;
    const cat = CATEGORIAS_IFOOD.includes(r.categoria_ifood as (typeof CATEGORIAS_IFOOD)[number])
      ? r.categoria_ifood
      : 'Outros';
    total++;
    catCounts[cat] = (catCounts[cat] || 0) + 1;

    if (serieMap[r.criado_em]) {
      serieMap[r.criado_em][cat] = Number(serieMap[r.criado_em][cat] || 0) + 1;
    }

    const regRow = regMap[r.regiao] || regMap[SEM_REGIAO];
    regRow.total++;
    regRow.porCat[cat] = (regRow.porCat[cat] || 0) + 1;

    const atRow = atList[findAtendenteIndex(r.attendant)];
    atRow.total++;
    atRow.porCat[cat] = (atRow.porCat[cat] || 0) + 1;
  }

  return {
    days,
    inicio,
    fim: dateRef,
    total,
    porCategoria: CATEGORIAS_IFOOD.map((c) => ({
      categoria: c,
      count: catCounts[c] || 0,
      pct: total > 0 ? Math.round(((catCounts[c] || 0) / total) * 100) : 0,
      cor: CORES_IFOOD[c] || '#94A3B8',
    })),
    serieDiaria: Object.values(serieMap),
    porRegiao: Object.values(regMap),
    porAtendente: atList,
  };
}

// ============================================================
// INTERVALO PERSONALIZADO (DE -> ATÉ), FUNIL E FEED RECENTE
// ============================================================

export function diffDaysISO(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const a = Date.UTC(sy, sm - 1, sd);
  const b = Date.UTC(ey, em - 1, ed);
  return Math.max(1, Math.round((b - a) / 86400000) + 1);
}

export function computeRangeSummary(
  leads: PipelineLead[],
  rawStart: string,
  rawEnd: string
): RangeSummary {
  const startDate = rawStart <= rawEnd ? rawStart : rawEnd;
  const endDate = rawStart <= rawEnd ? rawEnd : rawStart;
  const isSingleDay = startDate === endDate;

  if (isSingleDay) {
    const day = computeDaySummary(leads, startDate);
    return {
      startDate,
      endDate,
      daysCount: 1,
      isSingleDay: true,
      ontem: day.ontem,
      totais: day.totais,
      comparativoAnterior: {
        label: 'vs ontem',
        env: day.comparativoOntem.env,
        lib: day.comparativoOntem.lib,
        rod: day.comparativoOntem.rod,
      },
      serieDiaria: [
        {
          date: startDate,
          label: formatShortBR(startDate),
          env: day.totais.env,
          lib: day.totais.lib,
          rod: day.totais.rod,
        },
      ],
      porRegiao: day.porRegiao,
      porAtendente: day.porAtendente,
      filaAguardando: day.filaAguardando,
    };
  }

  const daysCount = Math.min(diffDaysISO(startDate, endDate), 120);
  const prevEnd = addDaysISO(startDate, -1);
  const prevStart = addDaysISO(prevEnd, -(daysCount - 1));

  const regs = initRegioes();
  const ats = initAtendentes();
  const serieMap: Record<string, DailySeriesPoint> = {};

  for (let i = 0; i < daysCount; i++) {
    const d = addDaysISO(startDate, i);
    serieMap[d] = { date: d, label: formatShortBR(d), env: 0, lib: 0, rod: 0 };
  }

  let env = 0;
  let lib = 0;
  let rod = 0;
  let prevEnv = 0;
  let prevLib = 0;
  let prevRod = 0;
  const filaAguardando: PipelineLead[] = [];

  for (const r of leads) {
    // Período anterior equivalente
    if (r.dt_enviar && r.dt_enviar >= prevStart && r.dt_enviar <= prevEnd) prevEnv++;
    if (r.liberado_dia && r.liberado_dia >= prevStart && r.liberado_dia <= prevEnd) prevLib++;
    if (r.rodou_dia && r.rodou_dia >= prevStart && r.rodou_dia <= prevEnd) prevRod++;

    const mEnv = !!r.dt_enviar && r.dt_enviar >= startDate && r.dt_enviar <= endDate;
    const mLib = !!r.liberado_dia && r.liberado_dia >= startDate && r.liberado_dia <= endDate;
    const mRod = !!r.rodou_dia && r.rodou_dia >= startDate && r.rodou_dia <= endDate;

    if (!mEnv && !mLib && !mRod) continue;

    const reg = findRegiaoRow(regs, r.regiao);
    const at = ats[findAtendenteIndex(r.attendant)];

    if (mEnv) {
      env++;
      reg.env++;
      at.env++;
      if (r.dt_enviar && serieMap[r.dt_enviar]) serieMap[r.dt_enviar].env++;
    }
    if (mLib) {
      lib++;
      reg.lib++;
      at.lib++;
      if (r.liberado_dia && serieMap[r.liberado_dia]) serieMap[r.liberado_dia].lib++;
    }
    if (mRod) {
      rod++;
      reg.rod++;
      at.rod++;
      if (r.rodou_dia && serieMap[r.rodou_dia]) serieMap[r.rodou_dia].rod++;
    }

    if (mEnv && !r.liberado_dia && r.lead_name && etapaNaFila(r.etapa)) {
      filaAguardando.push(r);
    }
  }

  filaAguardando.sort(
    (a, b) =>
      a.ordem_etapa - b.ordem_etapa ||
      a.attendant.localeCompare(b.attendant) ||
      a.lead_name.localeCompare(b.lead_name)
  );

  return {
    startDate,
    endDate,
    daysCount,
    isSingleDay: false,
    ontem: addDaysISO(endDate, -1),
    totais: {
      env,
      lib,
      rod,
      aguardando: filaAguardando.length,
      taxaLib: env > 0 ? Math.round((lib / env) * 100) : 0,
    },
    comparativoAnterior: {
      label: `vs ${daysCount}d ant.`,
      env: prevEnv,
      lib: prevLib,
      rod: prevRod,
    },
    serieDiaria: Object.values(serieMap),
    porRegiao: regs,
    porAtendente: ats,
    filaAguardando,
  };
}

export function computeStageFunnel(
  leads: PipelineLead[],
  stages: PipelineStage[]
): StageFunnelItem[] {
  const byStage: Record<string, { name: string; stage_index: number; count: number; abertos: number }> = {};

  for (const s of stages) {
    byStage[s.id] = { name: s.name, stage_index: s.stage_index, count: 0, abertos: 0 };
  }

  for (const l of leads) {
    const key = l.stage_id || l.etapa || 'outro';
    if (!byStage[key]) {
      byStage[key] = { name: l.etapa || 'Sem etapa', stage_index: l.ordem_etapa ?? 99, count: 0, abertos: 0 };
    }
    byStage[key].count++;
    if (l.aberto) byStage[key].abertos++;
  }

  const list = Object.entries(byStage)
    .map(([stage_id, v]) => ({ stage_id, ...v }))
    .filter((s) => s.count > 0)
    .sort((a, b) => a.stage_index - b.stage_index);

  const total = Math.max(1, list.reduce((acc, s) => acc + s.count, 0));

  return list.map((s) => ({
    ...s,
    pct: Math.round((s.count / total) * 100),
  }));
}

export function computeRecentActivity(
  leads: PipelineLead[],
  todayIso: string,
  limit = 14
): RecentActivityItem[] {
  return leads
    .filter((l) => l.lead_name && (l.last_moved_at || l.liberado_dia === todayIso || l.dt_enviar === todayIso))
    .sort((a, b) => (b.last_moved_at || '').localeCompare(a.last_moved_at || ''))
    .slice(0, limit)
    .map((l) => ({
      lead_id: l.lead_id,
      lead_name: l.lead_name,
      attendant: l.attendant,
      regiao: l.regiao,
      etapa: l.etapa,
      liberado_dia: l.liberado_dia,
      dt_enviar: l.dt_enviar,
      last_moved_at: l.last_moved_at,
      isLiberadoHoje: l.liberado_dia === todayIso,
    }));
}

// ============================================================
// NORMALIZAÇÃO DE TELEFONE BR PARA INGESTÃO SHEETS -> DATACRAZY
// ============================================================

export function normalizePhoneBR(raw: string | null | undefined): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    return `+${digits}`;
  }
  if (digits.length === 10 || digits.length === 11) {
    return `+55${digits}`;
  }
  return digits.startsWith('+') ? digits : `+${digits}`;
}
