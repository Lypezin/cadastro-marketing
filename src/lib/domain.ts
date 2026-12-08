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
  HeatmapDay,
  IfoodSummary,
  LeadTimeMetrics,
  MonthlySummary,
  OperationalInsights,
  PipelineLead,
  PipelineStage,
  RangeSummary,
  RecentActivityItem,
  RowMetric,
  SevenDaysSummary,
  SlaRadarItem,
  SlaRadarSummary,
  StageFunnelItem,
  SubpracaModalSummary,
  WeekdayStat,
  WeekOverWeekSummary,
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

export function mergeLeadAdditionalFields(
  existing: PipelineLead,
  lead: RawLead
): PipelineLead {
  const ifoodRaw = String(getAdditionalField(lead, CAMPOS_DATACRAZY.ifood) || '').trim();
  return {
    ...existing,
    lead_name: String(lead.name || existing.lead_name || '').trim(),
    phone: String(lead.phone || existing.phone || '').trim(),
    regiao: resolveRegiao(lead),
    subpraca: String(getAdditionalField(lead, CAMPOS_DATACRAZY.subpraca) || '').trim(),
    rodando: String(getAdditionalField(lead, CAMPOS_DATACRAZY.rodando) || '').trim(),
    ifood: ifoodRaw,
    categoria_ifood: categorizeIfood(ifoodRaw),
    modal: String(getAdditionalField(lead, CAMPOS_DATACRAZY.modal) || '').trim(),
    dt_enviar: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.dtEnviar)),
    dt_1: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.dt1)),
    liberado_dia: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.liberadoDia)),
    rodou_dia: extractDateISO(getAdditionalField(lead, CAMPOS_DATACRAZY.rodouDia)),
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
    // Comparativo do dia anterior (ontem) — alinhado 100% ao Apps Script (DT A ENVIAR = data)
    const yEnv = r.dt_enviar === ontem;
    if (yEnv) envOntem++;
    if (r.liberado_dia === ontem) libOntem++;
    if (r.rodou_dia === anteontem) rodOntem++;

    const mEnv = r.dt_enviar === dateRef;
    const mLib = r.liberado_dia === dateRef;
    const mRod = r.rodou_dia === ontem;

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
// HEATMAP (84 DIAS), LEAD TIME (D+0/D+1/D+2+), DIA DA SEMANA E INSIGHTS
// ============================================================

export function computeHeatmapDays(
  leads: PipelineLead[],
  todayIso: string,
  totalDays = 84
): HeatmapDay[] {
  const startIso = addDaysISO(todayIso, -(totalDays - 1));
  const map: Record<string, HeatmapDay> = {};

  for (let i = 0; i < totalDays; i++) {
    const d = addDaysISO(startIso, i);
    const [y, m, day] = d.split('-').map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
    map[d] = { date: d, weekday, env: 0, lib: 0, rod: 0 };
  }

  for (const l of leads) {
    if (l.dt_enviar && map[l.dt_enviar]) map[l.dt_enviar].env++;
    if (l.liberado_dia && map[l.liberado_dia]) map[l.liberado_dia].lib++;
    if (l.rodou_dia && map[l.rodou_dia]) map[l.rodou_dia].rod++;
  }

  return Object.values(map);
}

export function computeLeadTimeMetrics(
  leads: PipelineLead[],
  startIso?: string,
  endIso?: string
): LeadTimeMetrics {
  let d0 = 0;
  let d1 = 0;
  let d2 = 0;
  let d3plus = 0;
  let sumDays = 0;
  let sampleSize = 0;

  for (const l of leads) {
    if (!l.dt_enviar || !l.liberado_dia) continue;
    if (startIso && l.liberado_dia < startIso) continue;
    if (endIso && l.liberado_dia > endIso) continue;

    const [sy, sm, sd] = l.dt_enviar.split('-').map(Number);
    const [ey, em, ed] = l.liberado_dia.split('-').map(Number);
    const delta = Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000);
    if (delta < 0 || delta > 60) continue;

    sampleSize++;
    sumDays += delta;
    if (delta === 0) d0++;
    else if (delta === 1) d1++;
    else if (delta === 2) d2++;
    else d3plus++;
  }

  const pct = (n: number) => (sampleSize > 0 ? Math.round((n / sampleSize) * 100) : 0);

  return {
    sampleSize,
    avgDays: sampleSize > 0 ? Number((sumDays / sampleSize).toFixed(1)) : 0,
    sameDayCount: d0,
    sameDayPct: pct(d0),
    buckets: [
      { label: 'Mesmo dia (D+0)', count: d0, pct: pct(d0) },
      { label: '1 dia (D+1)', count: d1, pct: pct(d1) },
      { label: '2 dias (D+2)', count: d2, pct: pct(d2) },
      { label: '3+ dias', count: d3plus, pct: pct(d3plus) },
    ],
  };
}

export function computeWeekdayPattern(
  leads: PipelineLead[],
  todayIso: string,
  daysWindow = 30
): WeekdayStat[] {
  const startIso = addDaysISO(todayIso, -(daysWindow - 1));
  const labels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const stats: WeekdayStat[] = labels.map((label, dayIndex) => ({
    dayIndex,
    label,
    env: 0,
    lib: 0,
    rod: 0,
    taxaLib: 0,
  }));

  const dayOf = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  };

  for (const l of leads) {
    if (l.dt_enviar && l.dt_enviar >= startIso && l.dt_enviar <= todayIso) {
      stats[dayOf(l.dt_enviar)].env++;
    }
    if (l.liberado_dia && l.liberado_dia >= startIso && l.liberado_dia <= todayIso) {
      stats[dayOf(l.liberado_dia)].lib++;
    }
    if (l.rodou_dia && l.rodou_dia >= startIso && l.rodou_dia <= todayIso) {
      stats[dayOf(l.rodou_dia)].rod++;
    }
  }

  // Reordena de Segunda (1) até Domingo (0)
  const ordered = [...stats.slice(1), stats[0]];
  for (const s of ordered) {
    s.taxaLib = s.env > 0 ? Math.round((s.lib / s.env) * 100) : 0;
  }
  return ordered;
}

export function computeOperationalInsights(
  rowsAtendentes: RowMetric[],
  rowsRegioes: RowMetric[],
  filaAguardando: PipelineLead[],
  leadTime: LeadTimeMetrics
): OperationalInsights {
  const namedAts = rowsAtendentes.filter((a) => a.rotulo !== 'Outros' && (a.lib > 0 || a.env > 0));
  namedAts.sort((a, b) => b.lib - a.lib || b.env - a.env);
  const topAt = namedAts[0]
    ? {
        name: namedAts[0].rotulo,
        lib: namedAts[0].lib,
        env: namedAts[0].env,
        taxa: namedAts[0].env > 0 ? Math.round((namedAts[0].lib / namedAts[0].env) * 100) : 0,
      }
    : null;

  const validRegs = rowsRegioes.filter((r) => r.rotulo !== SEM_REGIAO && (r.lib > 0 || r.env > 0));
  validRegs.sort((a, b) => b.lib - a.lib || b.env - a.env);
  const topReg = validRegs[0]
    ? {
        name: validRegs[0].rotulo,
        lib: validRegs[0].lib,
        env: validRegs[0].env,
        taxa: validRegs[0].env > 0 ? Math.round((validRegs[0].lib / validRegs[0].env) * 100) : 0,
      }
    : null;

  const stageCounts: Record<string, number> = {};
  for (const f of filaAguardando) {
    const key = f.etapa || 'Sem etapa';
    stageCounts[key] = (stageCounts[key] || 0) + 1;
  }
  const topBottleneckEntry = Object.entries(stageCounts).sort((a, b) => b[1] - a[1])[0];

  return {
    topAttendant: topAt,
    topRegion: topReg,
    bottleneckStage: topBottleneckEntry
      ? { name: topBottleneckEntry[0], count: topBottleneckEntry[1] }
      : null,
    sameDayRatePct: leadTime.sameDayPct,
    avgLeadTimeDays: leadTime.avgDays,
  };
}

// ============================================================
// RADAR DE SLA (FILA GLOBAL), SUBPRAÇAS & MODAL, COMPARATIVO WoW
// ============================================================

function elapsedDaysISO(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000);
}

export function normalizeModalLabel(raw: string | null | undefined): 'Moto' | 'Bicicleta' | 'Outros' | null {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return null;
  if (s.includes('moto')) return 'Moto';
  if (s.includes('bike') || s.includes('biike') || s.includes('bicic')) return 'Bicicleta';
  return 'Outros';
}

export function computeSlaRadar(leads: PipelineLead[], todayIso: string): SlaRadarSummary {
  const items: SlaRadarItem[] = [];
  const stageMap: Record<string, { count: number; critico: number }> = {};
  let hoje = 0;
  let atencao = 0;
  let critico = 0;
  let sumAge = 0;

  for (const l of leads) {
    if (l.liberado_dia) continue;
    if (!etapaNaFila(l.etapa)) continue;
    if (!l.lead_name) continue;

    const refDate =
      l.dt_enviar ||
      (l.last_moved_at ? l.last_moved_at.slice(0, 10) : null) ||
      l.criado_em ||
      todayIso;

    const rawAge = elapsedDaysISO(refDate, todayIso);
    const ageDays = Math.max(0, Math.min(rawAge, 90));
    const severity: SlaRadarItem['severity'] =
      ageDays >= 3 ? 'critico' : ageDays >= 1 ? 'atencao' : 'hoje';

    if (severity === 'critico') critico++;
    else if (severity === 'atencao') atencao++;
    else hoje++;

    sumAge += ageDays;
    const st = l.etapa || 'Sem etapa';
    if (!stageMap[st]) stageMap[st] = { count: 0, critico: 0 };
    stageMap[st].count++;
    if (severity === 'critico') stageMap[st].critico++;

    items.push({
      lead_id: l.lead_id,
      lead_name: l.lead_name,
      phone: l.phone,
      attendant: l.attendant,
      regiao: l.regiao,
      subpraca: l.subpraca,
      etapa: st,
      refDate,
      ageDays,
      severity,
    });
  }

  items.sort((a, b) => b.ageDays - a.ageDays || a.lead_name.localeCompare(b.lead_name));

  const byStage = Object.entries(stageMap)
    .map(([stage, v]) => ({ stage, count: v.count, critico: v.critico }))
    .sort((a, b) => b.count - a.count);

  return {
    total: items.length,
    hoje,
    atencao,
    critico,
    avgAgeDays: items.length > 0 ? Number((sumAge / items.length).toFixed(1)) : 0,
    byStage,
    items: items.slice(0, 80),
  };
}

export function computeSubpracaModalSummary(
  leads: PipelineLead[],
  todayIso: string,
  daysWindow = 30
): SubpracaModalSummary {
  const startIso = addDaysISO(todayIso, -(daysWindow - 1));
  const subMap: Record<string, { env: number; lib: number; rod: number }> = {};
  const modalCounts: Record<string, number> = { Moto: 0, Bicicleta: 0, Outros: 0 };
  let totalWindow = 0;
  let totalModal = 0;

  for (const l of leads) {
    const mEnv = !!l.dt_enviar && l.dt_enviar >= startIso && l.dt_enviar <= todayIso;
    const mLib = !!l.liberado_dia && l.liberado_dia >= startIso && l.liberado_dia <= todayIso;
    const mRod = !!l.rodou_dia && l.rodou_dia >= startIso && l.rodou_dia <= todayIso;
    if (!mEnv && !mLib && !mRod) continue;

    totalWindow++;
    const sub = String(l.subpraca || '').trim();
    if (sub) {
      if (!subMap[sub]) subMap[sub] = { env: 0, lib: 0, rod: 0 };
      if (mEnv) subMap[sub].env++;
      if (mLib) subMap[sub].lib++;
      if (mRod) subMap[sub].rod++;
    }

    const normModal = normalizeModalLabel(l.modal);
    if (normModal) {
      modalCounts[normModal]++;
      totalModal++;
    }
  }

  const totalLibAll = Math.max(
    1,
    Object.values(subMap).reduce((s, v) => s + v.lib, 0)
  );

  const topSubpracas = Object.entries(subMap)
    .map(([subpraca, v]) => ({
      subpraca,
      env: v.env,
      lib: v.lib,
      rod: v.rod,
      taxaLib: v.env > 0 ? Math.round((v.lib / v.env) * 100) : 0,
      sharePct: Math.round((v.lib / totalLibAll) * 100),
    }))
    .sort((a, b) => b.lib - a.lib || b.env - a.env)
    .slice(0, 8);

  const modalColors: Record<string, string> = {
    Moto: '#0A66FF',
    Bicicleta: '#10B981',
    Outros: '#71717A',
  };

  const modais = (['Moto', 'Bicicleta', 'Outros'] as const)
    .map((m) => ({
      modal: m,
      count: modalCounts[m],
      pct: totalModal > 0 ? Math.round((modalCounts[m] / totalModal) * 100) : 0,
      color: modalColors[m],
    }))
    .filter((m) => m.count > 0 || m.modal !== 'Outros');

  return {
    daysWindow,
    totalLeads: totalWindow,
    topSubpracas,
    modais,
  };
}

export function computeWeekOverWeek(leads: PipelineLead[], todayIso: string): WeekOverWeekSummary {
  const curStart = addDaysISO(todayIso, -6);
  const prevEnd = addDaysISO(todayIso, -7);
  const prevStart = addDaysISO(todayIso, -13);

  const current = { env: 0, lib: 0, rod: 0, taxaLib: 0 };
  const previous = { env: 0, lib: 0, rod: 0, taxaLib: 0 };

  const curByDate: Record<string, { env: number; lib: number }> = {};
  const prevByDate: Record<string, { env: number; lib: number }> = {};
  for (let i = 6; i >= 0; i--) {
    curByDate[addDaysISO(todayIso, -i)] = { env: 0, lib: 0 };
    prevByDate[addDaysISO(prevEnd, -i)] = { env: 0, lib: 0 };
  }

  for (const l of leads) {
    if (l.dt_enviar) {
      if (l.dt_enviar >= curStart && l.dt_enviar <= todayIso) {
        current.env++;
        if (curByDate[l.dt_enviar]) curByDate[l.dt_enviar].env++;
      } else if (l.dt_enviar >= prevStart && l.dt_enviar <= prevEnd) {
        previous.env++;
        if (prevByDate[l.dt_enviar]) prevByDate[l.dt_enviar].env++;
      }
    }
    if (l.liberado_dia) {
      if (l.liberado_dia >= curStart && l.liberado_dia <= todayIso) {
        current.lib++;
        if (curByDate[l.liberado_dia]) curByDate[l.liberado_dia].lib++;
      } else if (l.liberado_dia >= prevStart && l.liberado_dia <= prevEnd) {
        previous.lib++;
        if (prevByDate[l.liberado_dia]) prevByDate[l.liberado_dia].lib++;
      }
    }
    if (l.rodou_dia) {
      if (l.rodou_dia >= curStart && l.rodou_dia <= todayIso) current.rod++;
      else if (l.rodou_dia >= prevStart && l.rodou_dia <= prevEnd) previous.rod++;
    }
  }

  current.taxaLib = current.env > 0 ? Math.round((current.lib / current.env) * 100) : 0;
  previous.taxaLib = previous.env > 0 ? Math.round((previous.lib / previous.env) * 100) : 0;

  const pctDelta = (cur: number, prev: number) =>
    prev > 0 ? Math.round(((cur - prev) / prev) * 100) : cur > 0 ? 100 : null;

  const weekdayShort = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const dailyPaired = [];
  for (let i = 6; i >= 0; i--) {
    const dCur = addDaysISO(todayIso, -i);
    const dPrev = addDaysISO(prevEnd, -i);
    const [y, m, d] = dCur.split('-').map(Number);
    const wd = weekdayShort[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    dailyPaired.push({
      dayLabel: i === 0 ? 'Hoje' : wd,
      dateAtual: dCur,
      atualEnv: curByDate[dCur]?.env || 0,
      anteriorEnv: prevByDate[dPrev]?.env || 0,
      atualLib: curByDate[dCur]?.lib || 0,
      anteriorLib: prevByDate[dPrev]?.lib || 0,
    });
  }

  return {
    currentRange: { inicio: curStart, fim: todayIso },
    previousRange: { inicio: prevStart, fim: prevEnd },
    current,
    previous,
    deltaPct: {
      env: pctDelta(current.env, previous.env),
      lib: pctDelta(current.lib, previous.lib),
      rod: pctDelta(current.rod, previous.rod),
      taxaDiff: current.taxaLib - previous.taxaLib,
    },
    dailyPaired,
  };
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
