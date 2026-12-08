import type { TvConfig } from './tv-config';

export interface PipelineStage {
  id: string;
  pipeline_id: string;
  name: string;
  stage_index: number;
}

export interface PipelineLead {
  lead_id: string;
  business_id: string;
  code: number | null;
  lead_name: string;
  phone: string;
  attendant: string;
  regiao: string;
  subpraca: string;
  etapa: string;
  stage_id: string;
  ordem_etapa: number;
  status_negocio: string;
  aberto: boolean;
  rodando: string;
  ifood: string;
  categoria_ifood: string;
  modal: string;
  criado_em: string | null;
  dt_enviar: string | null;
  dt_1: string | null;
  liberado_dia: string | null;
  rodou_dia: string | null;
  last_moved_at: string | null;
  business_updated_at: string | null;
  synced_at?: string;
}

export interface SyncState {
  id: string;
  status: 'idle' | 'syncing' | 'ok' | 'error' | string;
  in_progress: boolean;
  started_at: string | null;
  last_full_sync_at: string | null;
  last_webhook_at: string | null;
  last_event_summary: string | null;
  total_businesses: number;
  total_leads: number;
  last_duration_ms: number | null;
  last_error: string | null;
  rate_limit_remaining: number | null;
  version: number;
  updated_at: string;
}

export interface RowMetric {
  rotulo: string;
  valor?: string;
  cor?: string;
  env: number;
  lib: number;
  rod: number;
}

export interface DaySummary {
  dataRef: string;
  ontem: string;
  totais: {
    env: number;
    lib: number;
    rod: number;
    aguardando: number;
    taxaLib: number;
  };
  comparativoOntem: {
    env: number;
    lib: number;
    rod: number;
  };
  porRegiao: RowMetric[];
  porAtendente: RowMetric[];
  filaAguardando: PipelineLead[];
}

export interface DailySeriesPoint {
  date: string;
  label: string;
  env: number;
  lib: number;
  rod: number;
}

export interface SevenDaysSummary {
  inicio: string;
  fim: string;
  totais: {
    env: number;
    lib: number;
    rod: number;
    taxaLib: number;
  };
  serieDiaria: DailySeriesPoint[];
  porRegiao: RowMetric[];
  porAtendente: RowMetric[];
}

export interface MonthlySummary {
  monthKey: string;
  useDt1: boolean;
  diasDecorridos: number;
  diasNoMes: number;
  totais: {
    env: number;
    lib: number;
    rod: number;
    taxaLib: number;
  };
  projecao: {
    env: number;
    lib: number;
    rod: number;
  };
  mediaDiaria: {
    env: number;
    lib: number;
    rod: number;
  };
  custoMensal: number;
  serieDiaria: DailySeriesPoint[];
  porRegiao: RowMetric[];
  porAtendente: RowMetric[];
}

export interface IfoodSummary {
  days: number;
  inicio: string;
  fim: string;
  total: number;
  porCategoria: Array<{ categoria: string; count: number; pct: number; cor: string }>;
  serieDiaria: Array<Record<string, string | number>>;
  porRegiao: Array<{ regiao: string; total: number; porCat: Record<string, number> }>;
  porAtendente: Array<{ atendente: string; cor: string; total: number; porCat: Record<string, number> }>;
}

export interface RangeSummary {
  startDate: string;
  endDate: string;
  daysCount: number;
  isSingleDay: boolean;
  ontem: string;
  totais: {
    env: number;
    lib: number;
    rod: number;
    aguardando: number;
    taxaLib: number;
  };
  comparativoAnterior: {
    label: string;
    env: number;
    lib: number;
    rod: number;
  };
  serieDiaria: DailySeriesPoint[];
  porRegiao: RowMetric[];
  porAtendente: RowMetric[];
  filaAguardando: PipelineLead[];
}

export interface StageFunnelItem {
  stage_id: string;
  name: string;
  stage_index: number;
  count: number;
  abertos: number;
  pct: number;
}

export interface RecentActivityItem {
  lead_id: string;
  lead_name: string;
  attendant: string;
  regiao: string;
  etapa: string;
  liberado_dia: string | null;
  dt_enviar: string | null;
  last_moved_at: string | null;
  isLiberadoHoje: boolean;
}

export interface HeatmapDay {
  date: string;
  weekday: number; // 0 = Dom .. 6 = Sab
  env: number;
  lib: number;
  rod: number;
}

export interface LeadTimeMetrics {
  sampleSize: number;
  avgDays: number;
  sameDayCount: number;
  sameDayPct: number;
  buckets: Array<{ label: string; count: number; pct: number }>;
}

export interface WeekdayStat {
  dayIndex: number;
  label: string;
  env: number;
  lib: number;
  rod: number;
  taxaLib: number;
}

export interface OperationalInsights {
  topAttendant: { name: string; lib: number; env: number; taxa: number } | null;
  topRegion: { name: string; lib: number; env: number; taxa: number } | null;
  bottleneckStage: { name: string; count: number } | null;
  sameDayRatePct: number;
  avgLeadTimeDays: number;
}

export interface SlaRadarItem {
  lead_id: string;
  lead_name: string;
  phone: string;
  attendant: string;
  regiao: string;
  subpraca: string;
  etapa: string;
  refDate: string;
  ageDays: number;
  severity: 'hoje' | 'atencao' | 'critico';
}

export interface SlaRadarSummary {
  total: number;
  hoje: number;
  atencao: number; // 1-2 dias
  critico: number; // 3+ dias
  avgAgeDays: number;
  byStage: Array<{ stage: string; count: number; critico: number }>;
  items: SlaRadarItem[];
}

export interface SubpracaMetric {
  subpraca: string;
  env: number;
  lib: number;
  rod: number;
  taxaLib: number;
  sharePct: number;
}

export interface ModalMetric {
  modal: string;
  count: number;
  pct: number;
  color: string;
}

export interface SubpracaModalSummary {
  daysWindow: number;
  totalLeads: number;
  topSubpracas: SubpracaMetric[];
  modais: ModalMetric[];
}

export interface WeekOverWeekSummary {
  currentRange: { inicio: string; fim: string };
  previousRange: { inicio: string; fim: string };
  current: { env: number; lib: number; rod: number; taxaLib: number };
  previous: { env: number; lib: number; rod: number; taxaLib: number };
  deltaPct: { env: number | null; lib: number | null; rod: number | null; taxaDiff: number };
  dailyPaired: Array<{
    dayLabel: string;
    dateAtual: string;
    atualEnv: number;
    anteriorEnv: number;
    atualLib: number;
    anteriorLib: number;
  }>;
}

export interface AttendantTimeMetric {
  nome: string;
  cor: string;
  chats: number;
  activeChats: number;
  pendingChats: number;
  avgWaitMin: number | null;
  waitSamples: number;
  avgRespMin: number | null;
  respSamples: number;
}

export interface AttendantTimeSummary {
  updatedAt: string;
  totalConversations: number;
  teamAvgWaitMin: number | null;
  teamAvgRespMin: number | null;
  fastestAttendant: { nome: string; avgWaitMin: number } | null;
  attendants: AttendantTimeMetric[];
}

export interface DashboardTVPayload {
  hoje: string;
  serverTime: string;
  daySummary: DaySummary;
  sevenDays: SevenDaysSummary;
  monthly: MonthlySummary;
  ifood: IfoodSummary;
  stageFunnel: StageFunnelItem[];
  recentActivity: RecentActivityItem[];
  heatmap: HeatmapDay[];
  leadTime: LeadTimeMetrics;
  insights: OperationalInsights;
  slaRadar: SlaRadarSummary;
  subpracaModal: SubpracaModalSummary;
  weekOverWeek: WeekOverWeekSummary;
  attendantTime: AttendantTimeSummary;
  tvConfig: TvConfig;
  custoDia: number;
  custoSemana: number;
  syncState: SyncState;
}

export interface DashboardFullPayload extends DashboardTVPayload {
  dailyCosts: Record<string, number>;
  periodCosts: Record<string, number>;
  stages: PipelineStage[];
  leads: PipelineLead[];
}

export interface SheetMapping {
  id: string;
  pipeline_id: string;
  stage_id: string | null;
  column_map: Record<string, string>;
  dedupe_by: 'phone' | 'row';
  create_business: boolean;
  updated_at?: string;
}

export interface SheetIngestLog {
  id: number;
  dedupe_key: string;
  row_number: number | null;
  lead_name: string | null;
  phone: string | null;
  datacrazy_lead_id: string | null;
  datacrazy_business_id: string | null;
  status: 'success' | 'duplicate' | 'error' | string;
  error_message: string | null;
  payload: Record<string, unknown> | null;
  created_at: string;
}

export interface WebhookEventLog {
  id: number;
  source: string;
  event_type: string;
  lead_id: string | null;
  business_id: string | null;
  status: string;
  message: string | null;
  created_at: string;
}
