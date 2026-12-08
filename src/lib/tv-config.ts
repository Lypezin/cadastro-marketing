export type TvKpiId =
  | 'kpi_enviados'
  | 'kpi_liberados'
  | 'kpi_comecou_ontem'
  | 'kpi_aguardando'
  | 'kpi_eficiencia_7d'
  | 'kpi_ritmo_mes';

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
  | 'panel_leadtime';

export interface TvConfig {
  mode: 'carousel' | 'single';
  carouselIntervalSec: 15 | 25 | 40 | 60;
  ambientIntensity: 'highlight' | 'subtle' | 'off';
  celebrationVisual: boolean;
  celebrationSound: boolean;
  showBottomTicker: boolean;
  kpis: TvKpiId[];
  slide1Panels: TvPanelId[];
  slide2Panels: TvPanelId[];
}

export interface TvKpiMeta {
  id: TvKpiId;
  label: string;
  description: string;
  accent: string;
}

export interface TvPanelMeta {
  id: TvPanelId;
  label: string;
  description: string;
  category: 'ao-vivo' | 'tendencia' | 'pipeline';
}

export const TV_KPI_CATALOG: TvKpiMeta[] = [
  {
    id: 'kpi_enviados',
    label: 'Cadastros Enviados',
    description: 'Total DT a enviar hoje + tendência 7d e comparativo vs ontem',
    accent: '#0A66FF',
  },
  {
    id: 'kpi_liberados',
    label: 'Cadastros Liberados',
    description: 'Liberados hoje + taxa de conversão + barra de progresso',
    accent: '#10B981',
  },
  {
    id: 'kpi_comecou_ontem',
    label: 'Começou Ontem',
    description: 'Leads que rodaram ontem + sparkline de ritmo 7d',
    accent: '#A1A1AA',
  },
  {
    id: 'kpi_aguardando',
    label: 'Aguardando na Fila',
    description: 'Pendentes nas etapas de fila hoje com alerta visual',
    accent: '#F59E0B',
  },
  {
    id: 'kpi_eficiencia_7d',
    label: 'Eficiência 7 Dias',
    description: 'Anel radial com taxa média de liberação dos últimos 7 dias',
    accent: '#10B981',
  },
  {
    id: 'kpi_ritmo_mes',
    label: 'Ritmo do Mês',
    description: 'Total liberado no mês atual + projeção linear de fechamento',
    accent: '#0A66FF',
  },
];

export const TV_PANEL_CATALOG: TvPanelMeta[] = [
  {
    id: 'panel_regioes',
    label: 'Por Região',
    description: 'Tabela por praça com Enviados, Liberados, Ontem e barra de conversão',
    category: 'ao-vivo',
  },
  {
    id: 'panel_atendentes',
    label: 'Ranking de Atendentes',
    description: 'Ordenado ao vivo por desempenho com destaque para o líder do dia',
    category: 'ao-vivo',
  },
  {
    id: 'panel_fila',
    label: 'Fila Aguardando Liberação',
    description: 'Lista paginada automaticamente com nome, atendente, região e etapa',
    category: 'ao-vivo',
  },
  {
    id: 'panel_funil_etapas',
    label: 'Funil Pipeline Status',
    description: 'Volume de leads por etapa da pipeline para enxergar gargalos',
    category: 'pipeline',
  },
  {
    id: 'panel_feed_recente',
    label: 'Movimentações Recentes',
    description: 'Feed ao vivo das últimas liberações e cards movimentados no CRM',
    category: 'ao-vivo',
  },
  {
    id: 'panel_evolucao_7d',
    label: 'Evolução Últimos 7 Dias',
    description: 'Gráfico comparativo dia a dia com destaque na coluna de HOJE',
    category: 'tendencia',
  },
  {
    id: 'panel_ifood',
    label: 'Situação iFood (14d)',
    description: 'Distribuição dos novos leads por perfil iFood com percentuais',
    category: 'pipeline',
  },
  {
    id: 'panel_mensal',
    label: 'Consolidado do Mês',
    description: 'Totais mensais de Enviados, Liberados e Rodou + média/dia e projeção',
    category: 'tendencia',
  },
  {
    id: 'panel_heatmap',
    label: 'Mapa de Calor (8 Semanas)',
    description: 'Matriz de intensidade diária de liberações nas últimas 8 semanas',
    category: 'tendencia',
  },
  {
    id: 'panel_leadtime',
    label: 'Velocidade de Liberação',
    description: 'Tempo entre envio e liberação (D+0, D+1, D+2+) e funil de conversão',
    category: 'pipeline',
  },
];

export const DEFAULT_TV_CONFIG: TvConfig = {
  mode: 'carousel',
  carouselIntervalSec: 25,
  ambientIntensity: 'highlight',
  celebrationVisual: true,
  celebrationSound: false,
  showBottomTicker: true,
  kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando'],
  slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_fila'],
  slide2Panels: ['panel_mensal', 'panel_evolucao_7d', 'panel_leadtime'],
};

export const TV_PRESETS: Array<{ id: string; name: string; description: string; config: TvConfig }> = [
  {
    id: 'operacao',
    name: 'Operação Ao Vivo',
    description: 'Equilíbrio ideal: Hoje + Fila no Slide 1 e Consolidado + Velocidade no Slide 2',
    config: DEFAULT_TV_CONFIG,
  },
  {
    id: 'warroom',
    name: 'Sala de Guerra',
    description: 'Máxima densidade: 6 KPIs, Funil, Feed ao vivo, Ranking e Mapa de Calor',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 25,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      kpis: [
        'kpi_enviados',
        'kpi_liberados',
        'kpi_comecou_ontem',
        'kpi_aguardando',
        'kpi_eficiencia_7d',
        'kpi_ritmo_mes',
      ],
      slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_fila', 'panel_feed_recente'],
      slide2Panels: ['panel_evolucao_7d', 'panel_funil_etapas', 'panel_heatmap', 'panel_ifood'],
    },
  },
  {
    id: 'executivo',
    name: 'Executivo Minimalista',
    description: 'Tela limpa e direta focada em ritmo, conversão e tendência de 8 semanas',
    config: {
      mode: 'single',
      carouselIntervalSec: 40,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_eficiencia_7d', 'kpi_ritmo_mes'],
      slide1Panels: ['panel_evolucao_7d', 'panel_leadtime', 'panel_heatmap'],
      slide2Panels: [],
    },
  },
];

const VALID_KPI_IDS = new Set<string>(TV_KPI_CATALOG.map((k) => k.id));
const VALID_PANEL_IDS = new Set<string>(TV_PANEL_CATALOG.map((p) => p.id));
const VALID_INTERVALS = new Set([15, 25, 40, 60]);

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

  const kpis = Array.isArray(obj.kpis)
    ? Array.from(new Set(obj.kpis.filter((k): k is TvKpiId => typeof k === 'string' && VALID_KPI_IDS.has(k)))).slice(0, 6)
    : DEFAULT_TV_CONFIG.kpis;

  const slide1Panels = Array.isArray(obj.slide1Panels)
    ? Array.from(new Set(obj.slide1Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, 4)
    : DEFAULT_TV_CONFIG.slide1Panels;

  const slide2Panels = Array.isArray(obj.slide2Panels)
    ? Array.from(new Set(obj.slide2Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, 4)
    : DEFAULT_TV_CONFIG.slide2Panels;

  return {
    mode,
    carouselIntervalSec,
    ambientIntensity,
    celebrationVisual: obj.celebrationVisual !== false,
    celebrationSound: obj.celebrationSound === true,
    showBottomTicker: obj.showBottomTicker !== false,
    kpis,
    slide1Panels: slide1Panels.length > 0 ? slide1Panels : DEFAULT_TV_CONFIG.slide1Panels,
    slide2Panels,
  };
}
