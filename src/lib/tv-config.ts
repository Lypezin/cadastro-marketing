export type TvKpiId =
  | 'kpi_enviados'
  | 'kpi_liberados'
  | 'kpi_comecou_ontem'
  | 'kpi_aguardando'
  | 'kpi_eficiencia_7d'
  | 'kpi_ritmo_mes'
  | 'kpi_velocidade_d0'
  | 'kpi_sla_aberto'
  | 'kpi_tempo_medio';

export type TvKpiSize = 'sm' | 'md' | 'lg';
export type TvKpiStyle = 'default' | 'compact' | 'highlight';
export type TvKpiColorMode = 'auto' | 'primary' | 'secondary' | 'amber' | 'neutral';

export interface TvKpiSlot {
  id: TvKpiId;
  size: TvKpiSize;
  style: TvKpiStyle;
  accent: 'brand' | 'none';
  colorMode: TvKpiColorMode;
  showMeta: boolean;
  customLabel?: string;
}

export type TvPanelId =
  | 'panel_regioes'
  | 'panel_atendentes'
  | 'panel_tempo_atendentes'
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
export type TvPanelAccent = 'none' | 'brand';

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
  | 'midnight-cobalt'
  | 'graphite'
  | 'obsidian-emerald'
  | 'deep-violet'
  | 'warm-slate'
  | 'monochrome-swiss'
  | 'arctic-light';

export type TvBgPattern =
  | 'clean'
  | 'gradient'
  | 'grid'
  | 'dots'
  | 'silk'
  | 'aurora'
  | 'beams'
  | 'constellation'
  | 'grid-flow'
  | 'mesh-pulse';

export type TvBgMotion = 'slow' | 'normal' | 'fast';
export type TvBgIntensity = 'subtle' | 'balanced' | 'vivid';
export type TvCardRadius = 'sharp' | 'rounded' | 'pill';
export type TvBorderStyle = 'subtle' | 'normal' | 'strong' | 'accent';
export type TvFontScale = 'normal' | 'large' | 'xlarge' | 'tv40';

export interface TvBgPatternMeta {
  id: TvBgPattern;
  label: string;
  animated: boolean;
  description: string;
}

export const TV_BG_PATTERNS: TvBgPatternMeta[] = [
  { id: 'clean', label: 'Liso', animated: false, description: 'Fundo sólido limpo sem distrações' },
  { id: 'gradient', label: 'Degradê', animated: false, description: 'Luz radial suave no topo na cor principal' },
  { id: 'grid', label: 'Grade Fina', animated: false, description: 'Malha arquitetônica discreta e estática' },
  { id: 'dots', label: 'Pontos', animated: false, description: 'Matriz geométrica limpa de pontos' },
  { id: 'silk', label: 'Ondas de Seda', animated: true, description: 'Faixas senoidais fluidas em camadas luminosas' },
  { id: 'aurora', label: 'Malha Fluida', animated: true, description: 'Gradiente orgânico multicamadas em movimento contínuo' },
  { id: 'beams', label: 'Feixes Curvos', animated: true, description: 'Trajetórias vetoriais com pulsos luminosos suaves' },
  { id: 'constellation', label: 'Rede Logística', animated: true, description: 'Nós conectados dinamicamente por vetores sutis' },
  { id: 'grid-flow', label: 'Horizonte 3D', animated: true, description: 'Grade em perspectiva avançando com brilho no horizonte' },
  { id: 'mesh-pulse', label: 'Holofotes', animated: true, description: 'Duplos feixes volumétricos cruzando o plano de fundo' },
];

export interface TvThemeMeta {
  id: TvThemePreset;
  name: string;
  description: string;
  isLight: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  defaultPrimary: string;
  defaultSecondary: string;
  text: string;
  muted: string;
}

export const TV_THEME_CATALOG: TvThemeMeta[] = [
  {
    id: 'entrego-blue',
    name: 'Escuro Padrão',
    description: 'Fundo escuro neutro (#09090B) com contraste equilibrado',
    isLight: false,
    bg: '#09090B',
    surface: '#0F0F13',
    surfaceAlt: '#16161C',
    border: 'rgba(255,255,255,0.08)',
    defaultPrimary: '#0A66FF',
    defaultSecondary: '#10B981',
    text: '#FAFAFA',
    muted: '#71717A',
  },
  {
    id: 'midnight-cobalt',
    name: 'Azul Noturno',
    description: 'Base azul marinho profunda para salas escuras',
    isLight: false,
    bg: '#060A14',
    surface: '#0B1222',
    surfaceAlt: '#111B31',
    border: 'rgba(148,163,184,0.14)',
    defaultPrimary: '#2563EB',
    defaultSecondary: '#38BDF8',
    text: '#F8FAFC',
    muted: '#64748B',
  },
  {
    id: 'graphite',
    name: 'Grafite',
    description: 'Cinza chumbo suave com menor fadiga visual',
    isLight: false,
    bg: '#111215',
    surface: '#17191E',
    surfaceAlt: '#1F2229',
    border: 'rgba(255,255,255,0.09)',
    defaultPrimary: '#0A66FF',
    defaultSecondary: '#10B981',
    text: '#F4F4F5',
    muted: '#8A8F98',
  },
  {
    id: 'obsidian-emerald',
    name: 'Esmeralda Escuro',
    description: 'Fundo verde-obsidiana discreto e limpo',
    isLight: false,
    bg: '#070B09',
    surface: '#0C1310',
    surfaceAlt: '#121D18',
    border: 'rgba(167,243,208,0.11)',
    defaultPrimary: '#10B981',
    defaultSecondary: '#34D399',
    text: '#F0FDF4',
    muted: '#6B8F7E',
  },
  {
    id: 'deep-violet',
    name: 'Índigo Profundo',
    description: 'Fundo roxo-índigo noturno com excelente contraste de leitura',
    isLight: false,
    bg: '#0A0814',
    surface: '#110E22',
    surfaceAlt: '#191430',
    border: 'rgba(167,139,250,0.14)',
    defaultPrimary: '#8B5CF6',
    defaultSecondary: '#34D399',
    text: '#F5F3FF',
    muted: '#8B83A8',
  },
  {
    id: 'warm-slate',
    name: 'Bronze Carvão',
    description: 'Escuro quente tom grafite-âmbar para ambientes acolhedores',
    isLight: false,
    bg: '#0E0C0A',
    surface: '#171411',
    surfaceAlt: '#211D18',
    border: 'rgba(251,191,36,0.13)',
    defaultPrimary: '#F59E0B',
    defaultSecondary: '#10B981',
    text: '#FAF8F5',
    muted: '#9A9082',
  },
  {
    id: 'monochrome-swiss',
    name: 'Preto OLED',
    description: 'Preto puro absoluto com máximo contraste em TVs 4K',
    isLight: false,
    bg: '#000000',
    surface: '#0B0B0D',
    surfaceAlt: '#141418',
    border: 'rgba(255,255,255,0.11)',
    defaultPrimary: '#FAFAFA',
    defaultSecondary: '#10B981',
    text: '#FFFFFF',
    muted: '#737373',
  },
  {
    id: 'arctic-light',
    name: 'Claro (Dia)',
    description: 'Fundo claro limpo para ambientes com bastante luz natural',
    isLight: true,
    bg: '#F4F6FA',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF2F7',
    border: 'rgba(9,9,11,0.1)',
    defaultPrimary: '#0A66FF',
    defaultSecondary: '#059669',
    text: '#09090B',
    muted: '#64748B',
  },
];

export const TV_PRIMARY_SWATCHES: Array<{ hex: string; name: string }> = [
  { hex: '#0A66FF', name: 'Azul EntreGO' },
  { hex: '#2563EB', name: 'Cobalto' },
  { hex: '#06B6D4', name: 'Ciano' },
  { hex: '#10B981', name: 'Esmeralda' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#8B5CF6', name: 'Violeta' },
  { hex: '#F43F5E', name: 'Rubi' },
  { hex: '#FAFAFA', name: 'Branco' },
];

export const TV_SECONDARY_SWATCHES: Array<{ hex: string; name: string }> = [
  { hex: '#10B981', name: 'Verde' },
  { hex: '#34D399', name: 'Menta' },
  { hex: '#38BDF8', name: 'Azul Claro' },
  { hex: '#60A5FA', name: 'Celeste' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#A78BFA', name: 'Lavanda' },
  { hex: '#FB7185', name: 'Coral' },
  { hex: '#D4D4D8', name: 'Prata' },
];

export interface TvConfig {
  mode: 'carousel' | 'single';
  carouselIntervalSec: 15 | 25 | 40 | 60;
  ambientIntensity: 'highlight' | 'subtle' | 'off';
  celebrationVisual: boolean;
  celebrationSound: boolean;
  showBottomTicker: boolean;
  themePreset: TvThemePreset;
  primaryColor: string;
  secondaryColor: string;
  cardTopAccent: boolean;
  bgPattern: TvBgPattern;
  bgMotion: TvBgMotion;
  bgIntensity: TvBgIntensity;
  cardRadius: TvCardRadius;
  borderStyle: TvBorderStyle;
  tvTitle: string;
  tvSubtitle: string;
  showClockSeconds: boolean;
  fontScale: TvFontScale;
  kpiLayout: TvKpiLayout;
  kpiPosition: TvKpiPosition;
  surfaceStyle: TvSurfaceStyle;
  density: TvDensity;
  headerStyle: TvHeaderStyle;
  kpis: TvKpiId[];
  kpiSlots: TvKpiSlot[];
  slide1Slots: TvPanelSlot[];
  slide2Slots: TvPanelSlot[];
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
  {
    id: 'kpi_tempo_medio',
    label: 'Tempo Médio (Equipe)',
    shortLabel: 'Tempo Médio',
    description: 'Tempo médio de 1º atendimento no DataCrazy + atendente mais rápido',
    accent: '#38BDF8',
  },
];

export const TV_PANEL_CATALOG: TvPanelMeta[] = [
  {
    id: 'panel_regioes',
    label: 'Por Região',
    shortLabel: 'Regiões',
    description: 'Tabela por praça com Enviados, Liberados, Ontem e conversão',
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
    id: 'panel_tempo_atendentes',
    label: 'Tempo Médio por Atendente',
    shortLabel: 'Tempo Atend.',
    description: 'Tempo médio de 1º atendimento, resposta e chats ativos no DataCrazy por atendente',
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
    description: 'Todos os pendentes ativos no funil por tempo de espera (Hoje, 1-2d, 3+d)',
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
    description: 'Últimas liberações e cards movimentados no DataCrazy',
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

export interface TvCapacityRules {
  maxKpis: number;
  maxPanels: number;
  maxCols: number;
  maxRows: 1 | 2;
  label: string;
}

export const TV_CAPACITY_BY_SCALE: Record<TvFontScale, TvCapacityRules> = {
  normal: { maxKpis: 6, maxPanels: 6, maxCols: 24, maxRows: 2, label: 'Até 6 cards · 2 linhas' },
  large: { maxKpis: 5, maxPanels: 4, maxCols: 24, maxRows: 2, label: 'Até 4 cards · 2 linhas' },
  xlarge: { maxKpis: 4, maxPanels: 4, maxCols: 24, maxRows: 2, label: 'Até 4 cards · 2 linhas' },
  tv40: { maxKpis: 4, maxPanels: 3, maxCols: 12, maxRows: 1, label: 'TV ≤40″ · até 3 cards em 1 linha' },
};

export function getTvCapacity(fontScale: TvFontScale): TvCapacityRules {
  return TV_CAPACITY_BY_SCALE[fontScale] || TV_CAPACITY_BY_SCALE.normal;
}

export interface SlideGridUsage {
  totalCells: number;
  rows: number;
  hasRowSpan2: boolean;
  overflows: boolean;
}

export function computeSlideGridUsage(slots: TvPanelSlot[], maxRows: 1 | 2 = 2): SlideGridUsage {
  if (!slots.length) {
    return { totalCells: 0, rows: 1, hasRowSpan2: false, overflows: false };
  }
  const hasRowSpan2 = slots.some((s) => s.rowSpan === 2);
  let totalCells = 0;
  // Simula grid-auto-flow: dense em 12 colunas para detectar quebras reais de linha
  const occupied: boolean[][] = [];
  const ensureRow = (r: number) => {
    while (occupied.length <= r) occupied.push(new Array<boolean>(12).fill(false));
  };
  let usedRows = 1;

  for (const s of slots) {
    const cs = Math.min(12, Math.max(1, s.colSpan || 4));
    const rs = s.rowSpan === 2 ? 2 : 1;
    totalCells += cs * rs;
    let placed = false;
    for (let r = 0; !placed && r < 12; r++) {
      for (let c = 0; c <= 12 - cs; c++) {
        let ok = true;
        for (let dr = 0; dr < rs && ok; dr++) {
          ensureRow(r + dr);
          for (let dc = 0; dc < cs; dc++) {
            if (occupied[r + dr][c + dc]) {
              ok = false;
              break;
            }
          }
        }
        if (ok) {
          for (let dr = 0; dr < rs; dr++) {
            for (let dc = 0; dc < cs; dc++) {
              occupied[r + dr][c + dc] = true;
            }
          }
          if (r + rs > usedRows) usedRows = r + rs;
          placed = true;
          break;
        }
      }
    }
  }

  const maxCols = maxRows * 12;
  return {
    totalCells,
    rows: usedRows,
    hasRowSpan2,
    overflows: usedRows > maxRows || totalCells > maxCols,
  };
}

function isWideVisualPanel(id: TvPanelId): boolean {
  return id === 'panel_evolucao_7d' || id === 'panel_heatmap';
}

export function autoBalanceSlideSlots(
  slots: TvPanelSlot[],
  maxRows: 1 | 2 = 2
): TvPanelSlot[] {
  const n = slots.length;
  if (n === 0) return [];
  let spans: TvPanelSpan[];
  if (n === 1) {
    spans = [12];
  } else if (n === 2) {
    if (isWideVisualPanel(slots[0].id) && !isWideVisualPanel(slots[1].id)) {
      spans = [8, 4];
    } else if (isWideVisualPanel(slots[1].id) && !isWideVisualPanel(slots[0].id)) {
      spans = [4, 8];
    } else {
      spans = [6, 6];
    }
  } else if (n === 3) {
    spans = [4, 4, 4];
  } else if (n === 4) {
    spans = maxRows === 1 ? [3, 3, 3, 3] : [6, 6, 6, 6];
  } else if (n === 5) {
    spans = [4, 4, 4, 6, 6];
  } else {
    spans = [4, 4, 4, 4, 4, 4];
  }

  return slots.map((s, idx) => ({
    ...s,
    colSpan: spans[idx] ?? 4,
    rowSpan: 1,
  }));
}

export function defaultKpiSlot(id: TvKpiId): TvKpiSlot {
  return {
    id,
    size: 'sm',
    style: 'default',
    accent: 'brand',
    colorMode: 'auto',
    showMeta: true,
    customLabel: '',
  };
}

function slot(
  id: TvPanelId,
  colSpan: TvPanelSpan,
  rowSpan: TvPanelRowSpan = 1,
  variant: TvPanelVariant = 'default',
  accent: TvPanelAccent = 'brand'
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
  ambientIntensity: 'subtle',
  celebrationVisual: true,
  celebrationSound: false,
  showBottomTicker: true,
  themePreset: 'entrego-blue',
  primaryColor: '#0A66FF',
  secondaryColor: '#10B981',
  cardTopAccent: true,
  bgPattern: 'clean',
  bgMotion: 'normal',
  bgIntensity: 'balanced',
  cardRadius: 'rounded',
  borderStyle: 'normal',
  tvTitle: 'Controle de Liberação',
  tvSubtitle: 'Operação Marketing · Entrego Itaim',
  showClockSeconds: true,
  fontScale: 'normal',
  kpiLayout: 'bento',
  kpiPosition: 'top',
  surfaceStyle: 'bezel',
  density: 'balanced',
  headerStyle: 'editorial',
  kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando', 'kpi_velocidade_d0'],
  kpiSlots: [
    defaultKpiSlot('kpi_enviados'),
    defaultKpiSlot('kpi_liberados'),
    defaultKpiSlot('kpi_comecou_ontem'),
    defaultKpiSlot('kpi_aguardando'),
    defaultKpiSlot('kpi_velocidade_d0'),
  ],
  slide1Slots: [
    slot('panel_regioes', 4, 1, 'default', 'brand'),
    slot('panel_atendentes', 4, 1, 'default', 'brand'),
    slot('panel_sla_radar', 4, 1, 'default', 'brand'),
  ],
  slide2Slots: [
    slot('panel_evolucao_7d', 8, 1, 'default', 'brand'),
    slot('panel_leadtime', 4, 1, 'default', 'brand'),
  ],
  slide1Panels: ['panel_regioes', 'panel_atendentes', 'panel_sla_radar'],
  slide2Panels: ['panel_evolucao_7d', 'panel_leadtime'],
};

/** 7 padrões puros de layout (não sobrescrevem as cores/fundo escolhidos pelo usuário) */
export interface TvLayoutPreset {
  id: string;
  name: string;
  tag: string;
  description: string;
  layout: Pick<
    TvConfig,
    | 'mode'
    | 'kpiLayout'
    | 'kpiPosition'
    | 'density'
    | 'headerStyle'
    | 'showBottomTicker'
    | 'kpis'
    | 'slide1Slots'
    | 'slide2Slots'
  > & {
    fontScale?: TvFontScale;
    kpiSlots?: TvKpiSlot[];
  };
}

export const TV_PRESETS: TvLayoutPreset[] = [
  {
    id: 'tv-40-sala',
    name: 'TV ≤40″ (Sala)',
    tag: 'Leitura à Distância',
    description: 'Ideal para TVs de 32″ a 40″: números gigantes, 3 KPIs largos e 2 painéis por slide.',
    layout: {
      mode: 'carousel',
      fontScale: 'tv40',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      density: 'compact',
      headerStyle: 'compact',
      showBottomTicker: true,
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_aguardando'],
      kpiSlots: [
        defaultKpiSlot('kpi_enviados'),
        { ...defaultKpiSlot('kpi_liberados'), style: 'highlight' },
        defaultKpiSlot('kpi_aguardando'),
      ],
      slide1Slots: [
        slot('panel_regioes', 6, 1, 'expanded'),
        slot('panel_atendentes', 6, 1, 'expanded'),
      ],
      slide2Slots: [
        slot('panel_tempo_atendentes', 6, 1, 'expanded'),
        slot('panel_fila', 6, 1, 'expanded'),
      ],
    },
  },
  {
    id: 'operacao-padrao',
    name: 'Operação Padrão',
    tag: '2 Slides · 3 Colunas',
    description: 'Regiões + Atendentes + Radar SLA no Slide 1; 7 Dias + Lead Time no Slide 2.',
    layout: {
      mode: 'carousel',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      density: 'balanced',
      headerStyle: 'editorial',
      showBottomTicker: true,
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando', 'kpi_velocidade_d0'],
      slide1Slots: [
        slot('panel_regioes', 4),
        slot('panel_atendentes', 4),
        slot('panel_sla_radar', 4),
      ],
      slide2Slots: [
        slot('panel_evolucao_7d', 8),
        slot('panel_leadtime', 4),
      ],
    },
  },
  {
    id: 'alta-densidade',
    name: 'Alta Densidade',
    tag: '5 Cards · Faixa KPI',
    description: 'Barra KPI compacta + 5 módulos simultâneos em grade de 12 colunas.',
    layout: {
      mode: 'carousel',
      kpiLayout: 'strip',
      kpiPosition: 'top',
      density: 'compact',
      headerStyle: 'compact',
      showBottomTicker: true,
      kpis: [
        'kpi_enviados',
        'kpi_liberados',
        'kpi_comecou_ontem',
        'kpi_aguardando',
        'kpi_sla_aberto',
        'kpi_eficiencia_7d',
      ],
      slide1Slots: [
        slot('panel_regioes', 4, 1, 'compact'),
        slot('panel_atendentes', 4, 1, 'compact'),
        slot('panel_sla_radar', 4, 1, 'compact'),
        slot('panel_evolucao_7d', 8, 1, 'compact'),
        slot('panel_feed_recente', 4, 1, 'compact'),
      ],
      slide2Slots: [
        slot('panel_comparativo_wow', 6, 1, 'compact'),
        slot('panel_subpracas_modal', 6, 1, 'compact'),
        slot('panel_funil_etapas', 6, 1, 'compact'),
        slot('panel_ifood', 6, 1, 'compact'),
      ],
    },
  },
  {
    id: 'destaque-2x',
    name: 'Destaque 2×',
    tag: '1º KPI Hero · 8×2',
    description: '1º KPI ampliado + painel principal ocupando 2 linhas com satélites na lateral.',
    layout: {
      mode: 'carousel',
      kpiLayout: 'hero-first',
      kpiPosition: 'top',
      density: 'balanced',
      headerStyle: 'editorial',
      showBottomTicker: true,
      kpis: ['kpi_liberados', 'kpi_enviados', 'kpi_comecou_ontem', 'kpi_aguardando'],
      slide1Slots: [
        slot('panel_regioes', 8, 2, 'expanded'),
        slot('panel_atendentes', 4, 1, 'compact'),
        slot('panel_fila', 4, 1, 'compact'),
      ],
      slide2Slots: [
        slot('panel_evolucao_7d', 8, 2, 'expanded'),
        slot('panel_leadtime', 4, 1, 'compact'),
        slot('panel_mensal', 4, 1, 'compact'),
      ],
    },
  },
  {
    id: 'foco-sla',
    name: 'Foco Fila & SLA',
    tag: 'Tela Única',
    description: 'Sem rotação: foco em pendências ativas, funil de etapas e movimentações recentes.',
    layout: {
      mode: 'single',
      kpiLayout: 'bento',
      kpiPosition: 'top',
      density: 'balanced',
      headerStyle: 'compact',
      showBottomTicker: true,
      kpis: ['kpi_sla_aberto', 'kpi_aguardando', 'kpi_liberados', 'kpi_velocidade_d0'],
      slide1Slots: [
        slot('panel_sla_radar', 6, 2, 'expanded'),
        slot('panel_funil_etapas', 6, 1, 'default'),
        slot('panel_feed_recente', 6, 1, 'compact'),
      ],
      slide2Slots: [],
    },
  },
  {
    id: 'analise-30d',
    name: 'Análise 30 Dias',
    tag: 'Tela Única · 4 Cards',
    description: 'Mapa de calor 8 semanas, Velocidade D+0, Comparativo WoW e Subpraças + Modal.',
    layout: {
      mode: 'single',
      kpiLayout: 'minimal',
      kpiPosition: 'top',
      density: 'balanced',
      headerStyle: 'editorial',
      showBottomTicker: true,
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_velocidade_d0', 'kpi_ritmo_mes'],
      slide1Slots: [
        slot('panel_heatmap', 8, 1, 'default'),
        slot('panel_leadtime', 4, 1, 'default'),
        slot('panel_comparativo_wow', 6, 1, 'default'),
        slot('panel_subpracas_modal', 6, 1, 'default'),
      ],
      slide2Slots: [],
    },
  },
  {
    id: 'kpis-rodape',
    name: 'KPIs no Rodapé',
    tag: 'Gráficos no Centro',
    description: 'Evolução e rankings em destaque no topo com a faixa de KPIs ancorada na base.',
    layout: {
      mode: 'carousel',
      kpiLayout: 'strip',
      kpiPosition: 'bottom',
      density: 'balanced',
      headerStyle: 'compact',
      showBottomTicker: false,
      kpis: ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando', 'kpi_eficiencia_7d'],
      slide1Slots: [
        slot('panel_evolucao_7d', 8, 1, 'default'),
        slot('panel_atendentes', 4, 1, 'default'),
        slot('panel_subpracas_modal', 6, 1, 'compact'),
        slot('panel_comparativo_wow', 6, 1, 'compact'),
      ],
      slide2Slots: [
        slot('panel_regioes', 6, 1, 'default'),
        slot('panel_sla_radar', 6, 1, 'default'),
      ],
    },
  },
];

const VALID_KPI_IDS = new Set<string>(TV_KPI_CATALOG.map((k) => k.id));
const VALID_PANEL_IDS = new Set<string>(TV_PANEL_CATALOG.map((p) => p.id));
const VALID_INTERVALS = new Set([15, 25, 40, 60]);
const VALID_SPANS = new Set<number>([3, 4, 6, 8, 9, 12]);
const VALID_VARIANTS = new Set<string>(['default', 'compact', 'expanded']);
const VALID_THEMES = new Set<string>(TV_THEME_CATALOG.map((t) => t.id));
const VALID_PATTERNS = new Set<string>(TV_BG_PATTERNS.map((p) => p.id));
const VALID_MOTIONS = new Set<string>(['slow', 'normal', 'fast']);
const VALID_BG_INTENSITIES = new Set<string>(['subtle', 'balanced', 'vivid']);
const VALID_RADII = new Set<string>(['sharp', 'rounded', 'pill']);
const VALID_BORDERS = new Set<string>(['subtle', 'normal', 'strong', 'accent']);
const VALID_FONT_SCALES = new Set<string>(['normal', 'large', 'xlarge', 'tv40']);
const VALID_KPI_SIZES = new Set<string>(['sm', 'md', 'lg']);
const VALID_KPI_STYLES = new Set<string>(['default', 'compact', 'highlight']);
const VALID_KPI_COLORS = new Set<string>(['auto', 'primary', 'secondary', 'amber', 'neutral']);
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function sanitizeKpiSlots(rawSlots: unknown, fallbackIds: TvKpiId[]): TvKpiSlot[] {
  if (!Array.isArray(rawSlots)) {
    return fallbackIds.map((id) => defaultKpiSlot(id));
  }
  const seen = new Set<string>();
  const out: TvKpiSlot[] = [];
  for (const item of rawSlots) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const id = typeof o.id === 'string' && VALID_KPI_IDS.has(o.id) ? (o.id as TvKpiId) : null;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const size = (VALID_KPI_SIZES.has(String(o.size)) ? o.size : 'sm') as TvKpiSize;
    const style = (VALID_KPI_STYLES.has(String(o.style)) ? o.style : 'default') as TvKpiStyle;
    const accent: 'brand' | 'none' = o.accent === 'none' ? 'none' : 'brand';
    const colorMode = (VALID_KPI_COLORS.has(String(o.colorMode)) ? o.colorMode : 'auto') as TvKpiColorMode;
    const showMeta = o.showMeta !== false;
    const customLabel = typeof o.customLabel === 'string' ? o.customLabel.trim().slice(0, 28) : '';
    out.push({ id, size, style, accent, colorMode, showMeta, customLabel });
    if (out.length >= 6) break;
  }
  return out;
}

const LEGACY_THEME_MAP: Record<string, { preset: TvThemePreset; primary: string; secondary: string }> = {
  'carbon-amber': { preset: 'graphite', primary: '#F59E0B', secondary: '#10B981' },
  'violet-telemetry': { preset: 'entrego-blue', primary: '#8B5CF6', secondary: '#A78BFA' },
  'crimson-ops': { preset: 'entrego-blue', primary: '#F43F5E', secondary: '#FB7185' },
};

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
    const accent: TvPanelAccent = o.accent === 'none' ? 'none' : 'brand';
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
    obj.ambientIntensity === 'off' || obj.ambientIntensity === 'highlight'
      ? obj.ambientIntensity
      : 'subtle';

  const rawTheme = typeof obj.themePreset === 'string' ? obj.themePreset : 'entrego-blue';
  const legacyMap = LEGACY_THEME_MAP[rawTheme];
  const themePreset: TvThemePreset = VALID_THEMES.has(rawTheme)
    ? (rawTheme as TvThemePreset)
    : legacyMap
      ? legacyMap.preset
      : 'entrego-blue';

  const themeMeta = TV_THEME_CATALOG.find((t) => t.id === themePreset) || TV_THEME_CATALOG[0];

  const primaryColor =
    typeof obj.primaryColor === 'string' && HEX_RE.test(obj.primaryColor)
      ? obj.primaryColor.toUpperCase()
      : legacyMap
        ? legacyMap.primary
        : themeMeta.defaultPrimary;

  const secondaryColor =
    typeof obj.secondaryColor === 'string' && HEX_RE.test(obj.secondaryColor)
      ? obj.secondaryColor.toUpperCase()
      : legacyMap
        ? legacyMap.secondary
        : themeMeta.defaultSecondary;

  const rawPattern = obj.bgPattern === 'glow' ? 'gradient' : String(obj.bgPattern || 'clean');
  const bgPattern = (VALID_PATTERNS.has(rawPattern) ? rawPattern : 'clean') as TvBgPattern;

  const bgMotion = (
    typeof obj.bgMotion === 'string' && VALID_MOTIONS.has(obj.bgMotion) ? obj.bgMotion : 'normal'
  ) as TvBgMotion;

  const bgIntensity = (
    typeof obj.bgIntensity === 'string' && VALID_BG_INTENSITIES.has(obj.bgIntensity)
      ? obj.bgIntensity
      : 'balanced'
  ) as TvBgIntensity;

  const cardRadius = (
    typeof obj.cardRadius === 'string' && VALID_RADII.has(obj.cardRadius) ? obj.cardRadius : 'rounded'
  ) as TvCardRadius;

  const borderStyle = (
    typeof obj.borderStyle === 'string' && VALID_BORDERS.has(obj.borderStyle) ? obj.borderStyle : 'normal'
  ) as TvBorderStyle;

  const rawTitle = typeof obj.tvTitle === 'string' ? obj.tvTitle.trim().slice(0, 48) : '';
  const tvTitle = rawTitle || DEFAULT_TV_CONFIG.tvTitle;

  const rawSubtitle = typeof obj.tvSubtitle === 'string' ? obj.tvSubtitle.trim().slice(0, 64) : '';
  const tvSubtitle = rawSubtitle || DEFAULT_TV_CONFIG.tvSubtitle;

  const showClockSeconds = obj.showClockSeconds !== false;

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

  const cap = getTvCapacity(fontScale);

  const rawKpiIds = Array.isArray(obj.kpis)
    ? Array.from(new Set(obj.kpis.filter((k): k is TvKpiId => typeof k === 'string' && VALID_KPI_IDS.has(k)))).slice(0, cap.maxKpis)
    : DEFAULT_TV_CONFIG.kpis.slice(0, cap.maxKpis);

  const kpiSlots = sanitizeKpiSlots(obj.kpiSlots, rawKpiIds).slice(0, cap.maxKpis);
  const kpis = kpiSlots.map((k) => k.id);

  const legacySlide1 = Array.isArray(obj.slide1Panels)
    ? Array.from(new Set(obj.slide1Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, cap.maxPanels)
    : DEFAULT_TV_CONFIG.slide1Panels.slice(0, cap.maxPanels);

  const legacySlide2 = Array.isArray(obj.slide2Panels)
    ? Array.from(new Set(obj.slide2Panels.filter((p): p is TvPanelId => typeof p === 'string' && VALID_PANEL_IDS.has(p)))).slice(0, cap.maxPanels)
    : [];

  const normalizeSlide = (slots: TvPanelSlot[]): TvPanelSlot[] => {
    const trimmed = slots.slice(0, cap.maxPanels);
    if (!trimmed.length) return [];
    const usage = computeSlideGridUsage(trimmed, cap.maxRows);
    if (usage.overflows || (cap.maxRows === 1 && usage.hasRowSpan2)) {
      return autoBalanceSlideSlots(trimmed, cap.maxRows);
    }
    return trimmed;
  };

  const slide1Slots = normalizeSlide(sanitizeSlots(obj.slide1Slots, legacySlide1));
  const slide2Slots = normalizeSlide(sanitizeSlots(obj.slide2Slots, legacySlide2));

  const finalSlide1 =
    slide1Slots.length > 0
      ? slide1Slots
      : normalizeSlide(DEFAULT_TV_CONFIG.slide1Slots);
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
    primaryColor,
    secondaryColor,
    cardTopAccent: obj.cardTopAccent !== false,
    bgPattern,
    bgMotion,
    bgIntensity,
    cardRadius,
    borderStyle,
    tvTitle,
    tvSubtitle,
    showClockSeconds,
    fontScale,
    kpiLayout,
    kpiPosition,
    surfaceStyle,
    density,
    headerStyle,
    kpis,
    kpiSlots,
    slide1Slots: finalSlide1,
    slide2Slots,
    slide1Panels: finalSlide1.map((s) => s.id),
    slide2Panels: slide2Slots.map((s) => s.id),
  };
}
