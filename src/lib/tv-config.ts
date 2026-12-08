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
export type TvPanelAccent =
  | 'none'
  | 'brand'
  | 'emerald'
  | 'amber'
  | 'cyan'
  | 'violet'
  | 'rose'
  | 'white';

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

export type TvThemePreset =
  | 'entrego-blue'
  | 'obsidian-emerald'
  | 'midnight-cobalt'
  | 'carbon-amber'
  | 'violet-telemetry'
  | 'crimson-ops'
  | 'monochrome-swiss'
  | 'arctic-light';

export type TvBgPattern = 'dots' | 'grid' | 'glow' | 'clean';
export type TvFontScale = 'normal' | 'large' | 'xlarge';

export interface TvThemeMeta {
  id: TvThemePreset;
  name: string;
  description: string;
  isLight: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  primary: string;
  secondary: string;
  text: string;
  muted: string;
}

export const TV_THEME_CATALOG: TvThemeMeta[] = [
  {
    id: 'entrego-blue',
    name: 'EntreGO Azul',
    description: 'Assinatura oficial EntreGO em dark suíço com azul #0A66FF',
    isLight: false,
    bg: '#09090B',
    surface: '#0D0D10',
    surfaceAlt: '#141418',
    border: 'rgba(255,255,255,0.08)',
    primary: '#0A66FF',
    secondary: '#10B981',
    text: '#FAFAFA',
    muted: '#71717A',
  },
  {
    id: 'obsidian-emerald',
    name: 'Esmeralda Executivo',
    description: 'Obsidiana profunda com acento esmeralda e foco em conversão',
    isLight: false,
    bg: '#070B09',
    surface: '#0B120F',
    surfaceAlt: '#111B16',
    border: 'rgba(52,211,153,0.12)',
    primary: '#10B981',
    secondary: '#34D399',
    text: '#F0FDF4',
    muted: '#6B8F7E',
  },
  {
    id: 'midnight-cobalt',
    name: 'Cobalto Profundo',
    description: 'Azul noturno espacial com telemetria ciano frio',
    isLight: false,
    bg: '#060A14',
    surface: '#0B1222',
    surfaceAlt: '#111B31',
    border: 'rgba(56,189,248,0.13)',
    primary: '#2563EB',
    secondary: '#38BDF8',
    text: '#F8FAFC',
    muted: '#64748B',
  },
  {
    id: 'carbon-amber',
    name: 'Carbono & Âmbar',
    description: 'Sala de controle industrial em carbono quente com âmbar',
    isLight: false,
    bg: '#0B0A08',
    surface: '#12100C',
    surfaceAlt: '#1B1812',
    border: 'rgba(245,158,11,0.14)',
    primary: '#F59E0B',
    secondary: '#10B981',
    text: '#FAFAF9',
    muted: '#8C8476',
  },
  {
    id: 'violet-telemetry',
    name: 'Índigo & Violeta',
    description: 'Visual moderno estilo Linear com índigo e violeta suave',
    isLight: false,
    bg: '#090910',
    surface: '#10101B',
    surfaceAlt: '#171726',
    border: 'rgba(129,140,248,0.14)',
    primary: '#6366F1',
    secondary: '#A78BFA',
    text: '#F8FAFC',
    muted: '#787796',
  },
  {
    id: 'crimson-ops',
    name: 'Operação Rubi',
    description: 'Alto impacto para sala de guerra e monitoramento crítico',
    isLight: false,
    bg: '#0D080A',
    surface: '#150D10',
    surfaceAlt: '#1F1418',
    border: 'rgba(244,63,94,0.14)',
    primary: '#F43F5E',
    secondary: '#FB923C',
    text: '#FFF1F2',
    muted: '#94747C',
  },
  {
    id: 'monochrome-swiss',
    name: 'Suíço Monocromático',
    description: 'Contraste puro em preto e branco sem distrações cromáticas',
    isLight: false,
    bg: '#080808',
    surface: '#101010',
    surfaceAlt: '#181818',
    border: 'rgba(255,255,255,0.11)',
    primary: '#FAFAFA',
    secondary: '#A1A1AA',
    text: '#FFFFFF',
    muted: '#737373',
  },
  {
    id: 'arctic-light',
    name: 'Claro Executivo (Dia)',
    description: 'Modo claro limpo para ambientes com muita luz solar na TV',
    isLight: true,
    bg: '#F4F6FA',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF2F7',
    border: 'rgba(9,9,11,0.1)',
    primary: '#0A66FF',
    secondary: '#059669',
    text: '#09090B',
    muted: '#64748B',
  },
];

export const TV_ACCENT_CATALOG: Array<{
  id: TvPanelAccent;
  label: string;
  dotColor: string;
}> = [
  { id: 'none', label: 'Neutra', dotColor: '#52525B' },
  { id: 'brand', label: 'Tema', dotColor: '#0A66FF' },
  { id: 'emerald', label: 'Verde', dotColor: '#10B981' },
  { id: 'amber', label: 'Âmbar', dotColor: '#F59E0B' },
  { id: 'cyan', label: 'Ciano', dotColor: '#38BDF8' },
  { id: 'violet', label: 'Violeta', dotColor: '#8B5CF6' },
  { id: 'rose', label: 'Rubi', dotColor: '#F43F5E' },
  { id: 'white', label: 'Branco', dotColor: '#FAFAFA' },
];

export interface TvConfig {
  mode: 'carousel' | 'single';
  carouselIntervalSec: 15 | 25 | 40 | 60;
  ambientIntensity: 'highlight' | 'subtle' | 'off';
  celebrationVisual: boolean;
  celebrationSound: boolean;
  showBottomTicker: boolean;
  themePreset: TvThemePreset;
  bgPattern: TvBgPattern;
  fontScale: TvFontScale;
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
  if (n === 0) return [];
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
  themePreset: 'entrego-blue',
  bgPattern: 'dots',
  fontScale: 'normal',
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
    tag: 'EntreGO Azul',
    description: 'Regiões + Atendentes + Radar SLA no Slide 1; Evolução 7d + Velocidade D+0 no Slide 2.',
    config: DEFAULT_TV_CONFIG,
  },
  {
    id: 'warroom-denso',
    name: 'Sala de Guerra',
    tag: 'Carbono & Âmbar',
    description: 'Faixa KPI compacta + 5 cards simultâneos em Bento assimétrico para visão total da operação.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      themePreset: 'carbon-amber',
      bgPattern: 'grid',
      fontScale: 'normal',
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
    tag: 'Cobalto 2×',
    description: '1º KPI em formato gigante + card principal ocupando 2 linhas (8×2) com satélites na lateral.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 25,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      themePreset: 'midnight-cobalt',
      bgPattern: 'glow',
      fontScale: 'large',
      kpiLayout: 'hero-first',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'balanced',
      headerStyle: 'editorial',
      kpis: ['kpi_liberados', 'kpi_enviados', 'kpi_comecou_ontem', 'kpi_aguardando'],
      slide1Slots: [
        slot('panel_regioes', 8, 2, 'expanded', 'cyan'),
        slot('panel_atendentes', 4, 1, 'compact', 'emerald'),
        slot('panel_fila', 4, 1, 'compact', 'amber'),
      ],
      slide2Slots: [
        slot('panel_evolucao_7d', 8, 2, 'expanded', 'brand'),
        slot('panel_leadtime', 4, 1, 'compact', 'cyan'),
        slot('panel_mensal', 4, 1, 'compact', 'none'),
      ],
      slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_fila'],
      slide2Panels: ['panel_evolucao_7d', 'panel_leadtime', 'panel_mensal'],
    },
  },
  {
    id: 'sla-gargalos',
    name: 'Radar SLA & Gargalos',
    tag: 'Rubi · Tela Única',
    description: 'Sem rotação: foco absoluto em destravar pendentes >24h/72h, funil e movimentações ao vivo.',
    config: {
      mode: 'single',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      themePreset: 'crimson-ops',
      bgPattern: 'dots',
      fontScale: 'normal',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'balanced',
      headerStyle: 'compact',
      kpis: ['kpi_sla_aberto', 'kpi_aguardando', 'kpi_liberados', 'kpi_velocidade_d0'],
      slide1Slots: [
        slot('panel_sla_radar', 6, 2, 'expanded', 'rose'),
        slot('panel_funil_etapas', 6, 1, 'default', 'amber'),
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
    tag: 'Índigo Analytics',
    description: 'Heatmap 8 semanas, Velocidade D+0, Comparativo WoW e distribuição de Subpraças + Moto/Bike.',
    config: {
      mode: 'single',
      carouselIntervalSec: 40,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      themePreset: 'violet-telemetry',
      bgPattern: 'glow',
      fontScale: 'normal',
      kpiLayout: 'minimal',
      kpiPosition: 'top',
      surfaceStyle: 'glass',
      density: 'balanced',
      headerStyle: 'editorial',
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_velocidade_d0', 'kpi_ritmo_mes'],
      slide1Slots: [
        slot('panel_heatmap', 8, 1, 'default', 'violet'),
        slot('panel_leadtime', 4, 1, 'default', 'cyan'),
        slot('panel_comparativo_wow', 6, 1, 'default', 'brand'),
        slot('panel_subpracas_modal', 6, 1, 'default', 'emerald'),
      ],
      slide2Slots: [],
      slide1Panels: ['panel_heatmap', 'panel_leadtime', 'panel_comparativo_wow', 'panel_subpracas_modal'],
      slide2Panels: [],
    },
  },
  {
    id: 'esmeralda-performance',
    name: 'Esmeralda Performance',
    tag: 'Esmeralda · Grande',
    description: 'Tema obsidiana esmeralda com fonte ampliada e grade técnica para leitura rápida de metas de liberação.',
    config: {
      mode: 'single',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      themePreset: 'obsidian-emerald',
      bgPattern: 'grid',
      fontScale: 'large',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'balanced',
      headerStyle: 'editorial',
      kpis: ['kpi_liberados', 'kpi_enviados', 'kpi_eficiencia_7d', 'kpi_velocidade_d0'],
      slide1Slots: [
        slot('panel_regioes', 4, 1, 'default', 'emerald'),
        slot('panel_atendentes', 4, 1, 'default', 'emerald'),
        slot('panel_leadtime', 4, 1, 'default', 'cyan'),
      ],
      slide2Slots: [],
      slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_leadtime'],
      slide2Panels: [],
    },
  },
  {
    id: 'executivo-4k',
    name: 'Executivo 4K',
    tag: 'Mono · Extra',
    description: 'Respiro generoso e fonte extra grande para leitura a 5 metros: 4 KPIs limpos e 2 painéis grandes.',
    config: {
      mode: 'carousel',
      carouselIntervalSec: 40,
      ambientIntensity: 'highlight',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: false,
      themePreset: 'monochrome-swiss',
      bgPattern: 'clean',
      fontScale: 'xlarge',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      surfaceStyle: 'bezel',
      density: 'spacious',
      headerStyle: 'minimal',
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_eficiencia_7d', 'kpi_ritmo_mes'],
      slide1Slots: [
        slot('panel_regioes', 6, 1, 'expanded', 'white'),
        slot('panel_atendentes', 6, 1, 'expanded', 'white'),
      ],
      slide2Slots: [
        slot('panel_evolucao_7d', 8, 1, 'expanded', 'white'),
        slot('panel_mensal', 4, 1, 'expanded', 'white'),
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
      themePreset: 'entrego-blue',
      bgPattern: 'dots',
      fontScale: 'normal',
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
  {
    id: 'executivo-claro',
    name: 'Claro Executivo (Dia)',
    tag: 'Modo Dia',
    description: 'Tema claro de alto contraste ideal para escritórios muito iluminados ou TVs com reflexo solar.',
    config: {
      mode: 'single',
      carouselIntervalSec: 25,
      ambientIntensity: 'subtle',
      celebrationVisual: true,
      celebrationSound: false,
      showBottomTicker: true,
      themePreset: 'arctic-light',
      bgPattern: 'clean',
      fontScale: 'large',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      surfaceStyle: 'flat',
      density: 'balanced',
      headerStyle: 'editorial',
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando'],
      slide1Slots: [
        slot('panel_regioes', 4, 1, 'default', 'brand'),
        slot('panel_atendentes', 4, 1, 'default', 'emerald'),
        slot('panel_fila', 4, 1, 'default', 'amber'),
      ],
      slide2Slots: [],
      slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_fila'],
      slide2Panels: [],
    },
  },
];

const VALID_KPI_IDS = new Set<string>(TV_KPI_CATALOG.map((k) => k.id));
const VALID_PANEL_IDS = new Set<string>(TV_PANEL_CATALOG.map((p) => p.id));
const VALID_INTERVALS = new Set([15, 25, 40, 60]);
const VALID_SPANS = new Set<number>([3, 4, 6, 8, 9, 12]);
const VALID_VARIANTS = new Set<string>(['default', 'compact', 'expanded']);
const VALID_ACCENTS = new Set<string>(TV_ACCENT_CATALOG.map((a) => a.id));
const VALID_THEMES = new Set<string>(TV_THEME_CATALOG.map((t) => t.id));
const VALID_PATTERNS = new Set<string>(['dots', 'grid', 'glow', 'clean']);
const VALID_FONT_SCALES = new Set<string>(['normal', 'large', 'xlarge']);

function sanitizeSlots(rawSlots: unknown, fallbackPanels: TvPanelId[]): TvPanelSlot[] {
  // CRÍTICO: se rawSlots for explicitamente um array (inclusive vazio []), respeitar exatamente ele!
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

  const intervalNum = Number(obj.carouselIntervalSec);
  const carouselIntervalSec = (VALID_INTERVALS.has(intervalNum) ? intervalNum : 25) as 15 | 25 | 40 | 60;
  const ambientIntensity =
    obj.ambientIntensity === 'off' || obj.ambientIntensity === 'subtle'
      ? obj.ambientIntensity
      : 'highlight';

  const themePreset = (
    typeof obj.themePreset === 'string' && VALID_THEMES.has(obj.themePreset)
      ? obj.themePreset
      : 'entrego-blue'
  ) as TvThemePreset;

  const bgPattern = (
    typeof obj.bgPattern === 'string' && VALID_PATTERNS.has(obj.bgPattern)
      ? obj.bgPattern
      : 'dots'
  ) as TvBgPattern;

  const fontScale = (
    typeof obj.fontScale === 'string' && VALID_FONT_SCALES.has(obj.fontScale)
      ? obj.fontScale
      : 'normal'
  ) as TvFontScale;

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

  // CRÍTICO: se slide2Panels for explicitamente [], manter [] (nunca restaurar o default!)
  const legacySlide2 = Array.isArray(obj.slide2Panels)
    ? Array.from(new Set(obj.slide2Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, 6)
    : [];

  const slide1Slots = sanitizeSlots(obj.slide1Slots, legacySlide1);
  const slide2Slots = sanitizeSlots(obj.slide2Slots, legacySlide2);

  const finalSlide1 = slide1Slots.length > 0 ? slide1Slots : DEFAULT_TV_CONFIG.slide1Slots;

  // Se slide2Slots estiver vazio, garante mode = 'single' para o slide 2 nunca reaparecer
  const requestedMode = obj.mode === 'single' ? 'single' : 'carousel';
  const mode: 'carousel' | 'single' = slide2Slots.length === 0 ? 'single' : requestedMode;

  return {
    mode,
    carouselIntervalSec,
    ambientIntensity,
    celebrationVisual: obj.celebrationVisual !== false,
    celebrationSound: obj.celebrationSound === true,
    showBottomTicker: obj.showBottomTicker !== false,
    themePreset,
    bgPattern,
    fontScale,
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
