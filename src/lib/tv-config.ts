export type TvKpiId =
  | 'kpi_enviados'
  | 'kpi_liberados'
  | 'kpi_comecou_ontem'
  | 'kpi_aguardando'
  | 'kpi_eficiencia_7d'
  | 'kpi_ritmo_mes'
  | 'kpi_velocidade_d0'
  | 'kpi_sla_aberto';

export type TvPanelId =
  | 'panel_regioes'
  | 'panel_atendentes'
  | 'panel_fila'
  | 'panel_funil_etapas'
  | 'panel_feed_recente'
  | 'panel_evolucao_7d'
  | 'panel_ifood'
  | 'panel_mensal'
  | 'panel_heatmap'
  | 'panel_leadtime'
  | 'panel_sla_radar'
  | 'panel_subpracas_modal'
  | 'panel_comparativo_wow';

export type TvPanelSpan = 3 | 4 | 6 | 8 | 9 | 12;
export type TvPanelRowSpan = 1 | 2;
export type TvPanelVariant = 'default' | 'compact' | 'expanded';
export type TvPanelAccent = 'none' | 'brand' | 'emerald' | 'amber';

export interface TvPanelSlot {
  id: TvPanelId;
  colSpan: TvPanelSpan;
  rowSpan: TvPanelRowSpan;
  variant: TvPanelVariant;
  accent: TvPanelAccent;
}

export type TvKpiLayout = 'bento' | 'strip' | 'hero-first' | 'minimal';
export type TvKpiPosition = 'top' | 'bottom' | 'hidden';
export type TvSurfaceStyle = 'bezel' | 'glass' | 'flat';
export type TvDensity = 'compact' | 'balanced' | 'spacious';
export type TvHeaderStyle = 'editorial' | 'compact' | 'minimal';

export interface TvConfig {
  mode: 'carousel' | 'single';
  carouselIntervalSec: 15 | 25 | 40 | 60;
  ambientIntensity: 'highlight' | 'subtle' | 'off';
  celebrationVisual: boolean;
  celebrationSound: boolean;
  showBottomTicker: boolean;
  kpiLayout: TvKpiLayout;
  kpiPosition: TvKpiPosition;
  surfaceStyle: TvSurfaceStyle;
  density: TvDensity;
  headerStyle: TvHeaderStyle;
  kpis: TvKpiId[];
  slide1Slots: TvPanelSlot[];
  slide2Slots: TvPanelSlot[];
  // Espelho legado mantido para compatibilidade retroativa
  slide1Panels: TvPanelId[];
  slide2Panels: TvPanelId[];
}

export interface TvKpiMeta {
  id: TvKpiId;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
}

export interface TvPanelMeta {
  id: TvPanelId;
  label: string;
  shortLabel: string;
  description: string;
  category: 'ao-vivo' | 'tendencia' | 'pipeline' | 'sla';
  recommendedSpan: TvPanelSpan;
}

export const TV_SPAN_OPTIONS: Array<{ value: TvPanelSpan; label: string; ratio: string }> = [
  { value: 3, label: '1/4', ratio: '3 col' },
  { value: 4, label: '1/3', ratio: '4 col' },
  { value: 6, label: '1/2', ratio: '6 col' },
  { value: 8, label: '2/3', ratio: '8 col' },
  { value: 9, label: '3/4', ratio: '9 col' },
  { value: 12, label: '100%', ratio: '12 col' },
];

export const TV_KPI_CATALOG: TvKpiMeta[] = [
  {
    id: 'kpi_enviados',
    label: 'Cadastros Enviados',
    shortLabel: 'Enviados',
    description: 'Total DT a enviar hoje + sparkline 7d e delta vs ontem',
    accent: '#0A66FF',
  },
  {
    id: 'kpi_liberados',
    label: 'Cadastros Liberados',
    shortLabel: 'Liberados',
    description: 'Liberados hoje + taxa de conversão + barra de progresso',
    accent: '#10B981',
  },
  {
    id: 'kpi_comecou_ontem',
    label: 'Começou Ontem',
    shortLabel: 'Ontem',
    description: 'Leads que entraram rodando ontem + tendência 7d',
    accent: '#A1A1AA',
  },
  {
    id: 'kpi_aguardando',
    label: 'Aguardando na Fila',
    shortLabel: 'Fila Hoje',
    description: 'Pendentes nas etapas de fila de hoje com status instantâneo',
    accent: '#F59E0B',
  },
  {
    id: 'kpi_eficiencia_7d',
    label: 'Eficiência 7 Dias',
    shortLabel: 'Efic. 7d',
    description: 'Anel radial com taxa média de liberação dos últimos 7 dias',
    accent: '#10B981',
  },
  {
    id: 'kpi_ritmo_mes',
    label: 'Ritmo do Mês',
    shortLabel: 'Mês',
    description: 'Total liberado no mês atual + projeção linear de fechamento',
    accent: '#0A66FF',
  },
  {
    id: 'kpi_velocidade_d0',
    label: 'Velocidade D+0 (30d)',
    shortLabel: 'D+0',
    description: 'Percentual de leads liberados no mesmo dia + média em dias',
    accent: '#10B981',
  },
  {
    id: 'kpi_sla_aberto',
    label: 'Radar SLA Global',
    shortLabel: 'SLA Global',
    description: 'Total na fila global (todas as datas) + quantos estão >72h',
    accent: '#F59E0B',
  },
];

export const TV_PANEL_CATALOG: TvPanelMeta[] = [
  {
    id: 'panel_regioes',
    label: 'Por Região',
    shortLabel: 'Regiões',
    description: 'Tabela por praça com Enviados, Liberados, Ontem e barra de conversão',
    category: 'ao-vivo',
    recommendedSpan: 4,
  },
  {
    id: 'panel_atendentes',
    label: 'Ranking de Atendentes',
    shortLabel: 'Atendentes',
    description: 'Ordenado ao vivo por desempenho com destaque para o líder do dia',
    category: 'ao-vivo',
    recommendedSpan: 4,
  },
  {
    id: 'panel_fila',
    label: 'Fila Aguardando (Hoje)',
    shortLabel: 'Fila Hoje',
    description: 'Lista paginada automaticamente com nome, atendente, região e etapa',
    category: 'ao-vivo',
    recommendedSpan: 4,
  },
  {
    id: 'panel_sla_radar',
    label: 'Radar de SLA & Fila Crítica',
    shortLabel: 'Radar SLA',
    description: 'Todos os pendentes ativos no funil com aging (Hoje, 1-2d, 3+d crítico)',
    category: 'sla',
    recommendedSpan: 6,
  },
  {
    id: 'panel_funil_etapas',
    label: 'Funil Pipeline Status',
    shortLabel: 'Funil Status',
    description: 'Volume de negócios por etapa da pipeline para identificar gargalos',
    category: 'pipeline',
    recommendedSpan: 6,
  },
  {
    id: 'panel_feed_recente',
    label: 'Movimentações Recentes',
    shortLabel: 'Feed Ao Vivo',
    description: 'Stream das últimas liberações e cards movimentados no DataCrazy',
    category: 'ao-vivo',
    recommendedSpan: 4,
  },
  {
    id: 'panel_evolucao_7d',
    label: 'Evolução Últimos 7 Dias',
    shortLabel: '7 Dias',
    description: 'Gráfico comparativo dia a dia com destaque na coluna de HOJE',
    category: 'tendencia',
    recommendedSpan: 8,
  },
  {
    id: 'panel_comparativo_wow',
    label: 'Comparativo Semanal (WoW)',
    shortLabel: 'Semanal WoW',
    description: 'Esta semana vs semana anterior com variação % de Env, Lib e Rodou',
    category: 'tendencia',
    recommendedSpan: 6,
  },
  {
    id: 'panel_subpracas_modal',
    label: 'Top Subpraças & Modal',
    shortLabel: 'Subpraças',
    description: 'Ranking das subpraças (Itaim, Campolin, etc.) + divisão Moto vs Bike',
    category: 'pipeline',
    recommendedSpan: 6,
  },
  {
    id: 'panel_ifood',
    label: 'Situação iFood (14d)',
    shortLabel: 'iFood 14d',
    description: 'Distribuição dos novos leads por perfil iFood com percentuais',
    category: 'pipeline',
    recommendedSpan: 4,
  },
  {
    id: 'panel_mensal',
    label: 'Consolidado do Mês',
    shortLabel: 'Mensal',
    description: 'Totais mensais de Enviados, Liberados e Rodou + média/dia e projeção',
    category: 'tendencia',
    recommendedSpan: 4,
  },
  {
    id: 'panel_heatmap',
    label: 'Mapa de Calor (8 Semanas)',
    shortLabel: 'Heatmap 8s',
    description: 'Matriz de intensidade diária de liberações nas últimas 8 semanas',
    category: 'tendencia',
    recommendedSpan: 8,
  },
  {
    id: 'panel_leadtime',
    label: 'Velocidade de Liberação',
    shortLabel: 'Lead Time',
    description: 'Tempo entre envio e liberação (D+0, D+1, D+2, 3+d) + gauge D+0',
    category: 'pipeline',
    recommendedSpan: 4,
  },
];

function slot(
  id: TvPanelId,
  colSpan: TvPanelSpan,
  rowSpan: TvPanelRowSpan = 1,
  variant: TvPanelVariant = 'default',
  accent: TvPanelAccent = 'none'
): TvPanelSlot {
  return { id, colSpan, rowSpan, variant, accent };
}

function defaultSlotsFromPanels(panels: TvPanelId[]): TvPanelSlot[] {
  const n = panels.length;
  if (n === 1) return [slot(panels[0], 12)];
  if (n === 2) {
    if (panels[0] === 'panel_evolucao_7d' || panels[0] === 'panel_heatmap') {
      return [slot(panels[0], 8), slot(panels[1], 4)];
    }
    if (panels[1] === 'panel_evolucao_7d' || panels[1] === 'panel_heatmap') {
      return [slot(panels[0], 4), slot(panels[1], 8)];
    }
    return [slot(panels[0], 6), slot(panels[1], 6)];
  }
  if (n === 3) {
    return panels.map((p) => slot(p, 4));
  }
  return panels.map((p) => slot(p, 6));
}

export const DEFAULT_TV_CONFIG: TvConfig = {
  mode: 'carousel',
  carouselIntervalSec: 25,
  ambientIntensity: 'highlight',
  celebrationVisual: true,
  celebrationSound: false,
  showBottomTicker: true,
  kpiLayout: 'bento',
  kpiPosition: 'top',
  surfaceStyle: 'bezel',
  density: 'balanced',
  headerStyle: 'editorial',
  kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando', 'kpi_velocidade_d0'],
  slide1Slots: [
    slot('panel_regioes', 4, 1, 'default', 'brand'),
    slot('panel_atendentes', 4, 1, 'default', 'emerald'),
    slot('panel_sla_radar', 4, 1, 'default', 'amber'),
  ],
  slide2Slots: [
    slot('panel_evolucao_7d', 8, 1, 'default', 'brand'),
    slot('panel_leadtime', 4, 1, 'default', 'emerald'),
  ],
  slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_sla_radar'],
  slide2Panels: ['panel_evolucao_7d', 'panel_leadtime'],
};

export interface TvPresetItem {
  id: string;
  name: string;
  tag: string;
  description: string;
  config: TvConfig;
}

export const TV_PRESETS: TvPresetItem[] = [
  {
    id: 'operacao-bento',
    name: 'Operação Ao Vivo',
    tag: 'Padrão 12-Col',
    description: 'Regiões + Atendentes + Radar SLA no Slide 1; Evolução 7d + Velocidade D+0 no Slide 2.',
    config: DEFAULT_TV_CONFIG,
  },
  {
    id: 'warroom-denso',
    name: 'Sala de Guerra',
    tag: 'Alta Densidade',
    description: 'Faixa KPI compacta + 5 cards simultâneos em Bento assimétrico para visão total da operação.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      kpiLayout: 'strip',
      kpiPosition: 'top',
      surfaceStyle: 'flat',
      density: 'compact',
      headerStyle: 'compact',
      kpis: [
        'kpi_enviados',
        'kpi_liberados',
        'kpi_comecou_ontem',
        'kpi_aguardando',
        'kpi_sla_aberto',
        'kpi_eficiencia_7d',
      ],
      slide1Slots: [
        slot('panel_regioes', 4, 1, 'compact', 'brand'),
        slot('panel_atendentes', 4, 1, 'compact', 'emerald'),
        slot('panel_sla_radar', 4, 1, 'compact', 'amber'),
        slot('panel_evolucao_7d', 8, 1, 'compact', 'none'),
        slot('panel_feed_recente', 4, 1, 'compact', 'none'),
      ],
      slide2Slots: [
        slot('panel_comparativo_wow', 6, 1, 'compact', 'brand'),
        slot('panel_subpracas_modal', 6, 1, 'compact', 'emerald'),
        slot('panel_funil_etapas', 6, 1, 'compact', 'none'),
        slot('panel_ifood', 6, 1, 'compact', 'none'),
      ],
      slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_sla_radar', 'panel_evolucao_7d', 'panel_feed_recente'],
      slide2Panels: ['panel_comparativo_wow', 'panel_subpracas_modal', 'panel_funil_etapas', 'panel_ifood'],
    },
  },
  {
    id: 'hero-assimetrico',
    name: 'Hero Assimétrico',
    tag: 'Destaque 2×',
    description: '1º KPI em formato gigante + card principal ocupando 2 linhas (8×2) com satélites na lateral.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 30 as 25,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      kpiLayout: 'hero-first',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'balanced',
      headerStyle: 'editorial',
      kpis: ['kpi_liberados', 'kpi_enviados', 'kpi_comecou_ontem', 'kpi_aguardando'],
      slide1Slots: [
        slot('panel_regioes', 8, 2, 'expanded', 'brand'),
        slot('panel_atendentes', 4, 1, 'compact', 'emerald'),
        slot('panel_fila', 4, 1, 'compact', 'amber'),
      ],
      slide2Slots: [
        slot('panel_evolucao_7d', 8, 2, 'expanded', 'brand'),
        slot('panel_leadtime', 4, 1, 'compact', 'emerald'),
        slot('panel_mensal', 4, 1, 'compact', 'none'),
      ],
      slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_fila'],
      slide2Panels: ['panel_evolucao_7d', 'panel_leadtime', 'panel_mensal'],
    },
  },
  {
    id: 'sla-gargalos',
    name: 'Radar SLA & Gargalos',
    tag: 'Tela Única',
    description: 'Sem rotação: foco absoluto em destravar pendentes >24h/72h, funil e movimentações ao vivo.',
    config: {
      mode: 'single',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      kpiLayout: 'bento',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'balanced',
      headerStyle: 'compact',
      kpis: ['kpi_sla_aberto', 'kpi_aguardando', 'kpi_liberados', 'kpi_velocidade_d0'],
      slide1Slots: [
        slot('panel_sla_radar', 6, 2, 'expanded', 'amber'),
        slot('panel_funil_etapas', 6, 1, 'default', 'brand'),
        slot('panel_feed_recente', 6, 1, 'compact', 'emerald'),
      ],
      slide2Slots: [],
      slide1Panels: ['panel_sla_radar', 'panel_funil_etapas', 'panel_feed_recente'],
      slide2Panels: [],
    },
  },
  {
    id: 'inteligencia-30d',
    name: 'Inteligência & Ritmo',
    tag: 'Analytics',
    description: 'Heatmap 8 semanas, Velocidade D+0, Comparativo WoW e distribuição de Subpraças + Moto/Bike.',
    config: {
      mode: 'single',
      carouselIntervalSec: 40,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      kpiLayout: 'minimal',
      kpiPosition: 'top',
      surfaceStyle: 'glass',
      density: 'balanced',
      headerStyle: 'editorial',
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_velocidade_d0', 'kpi_ritmo_mes'],
      slide1Slots: [
        slot('panel_heatmap', 8, 1, 'default', 'emerald'),
        slot('panel_leadtime', 4, 1, 'default', 'brand'),
        slot('panel_comparativo_wow', 6, 1, 'default', 'none'),
        slot('panel_subpracas_modal', 6, 1, 'default', 'none'),
      ],
      slide2Slots: [],
      slide1Panels: ['panel_heatmap', 'panel_leadtime', 'panel_comparativo_wow', 'panel_subpracas_modal'],
      slide2Panels: [],
    },
  },
  {
    id: 'executivo-4k',
    name: 'Executivo 4K',
    tag: 'Minimalista',
    description: 'Respiro generoso e leitura a 5 metros: 4 KPIs limpos e apenas 2 painéis grandes por tela.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 40,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: false,
      kpiLayout: 'bento',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'spacious',
      headerStyle: 'minimal',
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_eficiencia_7d', 'kpi_ritmo_mes'],
      slide1Slots: [
        slot('panel_regioes', 6, 1, 'expanded', 'none'),
        slot('panel_atendentes', 6, 1, 'expanded', 'none'),
      ],
      slide2Slots: [
        slot('panel_evolucao_7d', 8, 1, 'expanded', 'none'),
        slot('panel_mensal', 4, 1, 'expanded', 'none'),
      ],
      slide1Panels: ['panel_regioes', 'panel_atendentes'],
      slide2Panels: ['panel_evolucao_7d', 'panel_mensal'],
    },
  },
  {
    id: 'broadcast-rodape',
    name: 'Cockpit Broadcast',
    tag: 'KPIs Rodapé',
    description: 'Estilo estúdio F1: gráficos e rankings dominam o centro com a barra de KPIs ancorada embaixo.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: false,
      kpiLayout: 'strip',
      kpiPosition: 'bottom',
      surfaceStyle: 'flat',
      density: 'balanced',
      headerStyle: 'compact',
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando', 'kpi_eficiencia_7d'],
      slide1Slots: [
        slot('panel_evolucao_7d', 8, 1, 'default', 'brand'),
        slot('panel_atendentes', 4, 1, 'default', 'emerald'),
        slot('panel_subpracas_modal', 6, 1, 'compact', 'none'),
        slot('panel_comparativo_wow', 6, 1, 'compact', 'none'),
      ],
      slide2Slots: [
        slot('panel_regioes', 6, 1, 'default', 'brand'),
        slot('panel_sla_radar', 6, 1, 'default', 'amber'),
      ],
      slide1Panels: ['panel_evolucao_7d', 'panel_atendentes', 'panel_subpracas_modal', 'panel_comparativo_wow'],
      slide2Panels: ['panel_regioes', 'panel_sla_radar'],
    },
  },
];

// Corrige o intervalo do preset hero-assimetrico para um valor válido
TV_PRESETS[2].config.carouselIntervalSec = 25;

const VALID_KPI_IDS = new Set<string>(TV_KPI_CATALOG.map((k) => k.id));
const VALID_PANEL_IDS = new Set<string>(TV_PANEL_CATALOG.map((p) => p.id));
const VALID_INTERVALS = new Set([15, 25, 40, 60]);
const VALID_SPANS = new Set<number>([3, 4, 6, 8, 9, 12]);
const VALID_VARIANTS = new Set<string>(['default', 'compact', 'expanded']);
const VALID_ACCENTS = new Set<string>(['none', 'brand', 'emerald', 'amber']);

function sanitizeSlots(rawSlots: unknown, fallbackPanels: TvPanelId[]): TvPanelSlot[] {
  if (!Array.isArray(rawSlots)) {
    return defaultSlotsFromPanels(fallbackPanels);
  }
  const seen = new Set<string>();
  const out: TvPanelSlot[] = [];
  for (const item of rawSlots) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const id = typeof o.id === 'string' && VALID_PANEL_IDS.has(o.id) ? (o.id as TvPanelId) : null;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const colSpanNum = Number(o.colSpan);
    const colSpan = (VALID_SPANS.has(colSpanNum) ? colSpanNum : 6) as TvPanelSpan;
    const rowSpan: TvPanelRowSpan = o.rowSpan === 2 ? 2 : 1;
    const variant = (VALID_VARIANTS.has(String(o.variant)) ? o.variant : 'default') as TvPanelVariant;
    const accent = (VALID_ACCENTS.has(String(o.accent)) ? o.accent : 'none') as TvPanelAccent;
    out.push({ id, colSpan, rowSpan, variant, accent });
    if (out.length >= 6) break;
  }
  return out;
}

export function sanitizeTvConfig(raw: unknown): TvConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_TV_CONFIG;
  const obj = raw as Record<string, unknown>;

  const mode = obj.mode === 'single' ? 'single' : 'carousel';
  const intervalNum = Number(obj.carouselIntervalSec);
  const carouselIntervalSec = (VALID_INTERVALS.has(intervalNum) ? intervalNum : 25) as 15 | 25 | 40 | 60;
  const ambientIntensity =
    obj.ambientIntensity === 'off' || obj.ambientIntensity === 'subtle'
      ? obj.ambientIntensity
      : 'highlight';

  const kpiLayout: TvKpiLayout =
    obj.kpiLayout === 'strip' || obj.kpiLayout === 'hero-first' || obj.kpiLayout === 'minimal'
      ? obj.kpiLayout
      : 'bento';

  const kpiPosition: TvKpiPosition =
    obj.kpiPosition === 'bottom' || obj.kpiPosition === 'hidden' ? obj.kpiPosition : 'top';

  const surfaceStyle: TvSurfaceStyle =
    obj.surfaceStyle === 'glass' || obj.surfaceStyle === 'flat' ? obj.surfaceStyle : 'bezel';

  const density: TvDensity =
    obj.density === 'compact' || obj.density === 'spacious' ? obj.density : 'balanced';

  const headerStyle: TvHeaderStyle =
    obj.headerStyle === 'compact' || obj.headerStyle === 'minimal' ? obj.headerStyle : 'editorial';

  const kpis = Array.isArray(obj.kpis)
    ? Array.from(new Set(obj.kpis.filter((k): k is TvKpiId => typeof k === 'string' && VALID_KPI_IDS.has(k)))).slice(0, 6)
    : DEFAULT_TV_CONFIG.kpis;

  const legacySlide1 = Array.isArray(obj.slide1Panels)
    ? Array.from(new Set(obj.slide1Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, 6)
    : DEFAULT_TV_CONFIG.slide1Panels;

  const legacySlide2 = Array.isArray(obj.slide2Panels)
    ? Array.from(new Set(obj.slide2Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, 6)
    : DEFAULT_TV_CONFIG.slide2Panels;

  const slide1Slots = sanitizeSlots(obj.slide1Slots, legacySlide1);
  const slide2Slots = sanitizeSlots(obj.slide2Slots, legacySlide2);

  const finalSlide1 = slide1Slots.length > 0 ? slide1Slots : DEFAULT_TV_CONFIG.slide1Slots;

  return {
    mode,
    carouselIntervalSec,
    ambientIntensity,
    celebrationVisual: obj.celebrationVisual !== false,
    celebrationSound: obj.celebrationSound === true,
    showBottomTicker: obj.showBottomTicker !== false,
    kpiLayout,
    kpiPosition,
    surfaceStyle,
    density,
    headerStyle,
    kpis,
    slide1Slots: finalSlide1,
    slide2Slots,
    slide1Panels: finalSlide1.map((s) => s.id),
    slide2Panels: slide2Slots.map((s) => s.id),
  };
}
