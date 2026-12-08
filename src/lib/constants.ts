export const TIMEZONE = 'America/Sao_Paulo';

export const PIPELINE_STATUS_ID =
  process.env.DATACRAZY_PIPELINE_STATUS_ID || '7fee98d6-7ee1-4bf3-a974-9ba9c73a661f';

export const REGIOES = [
  { rotulo: 'ABC. 2.0', valor: 'ABC' },
  { rotulo: 'TABOÃO DA SERRA 2.0', valor: 'Taboão da Serra' },
  { rotulo: 'GUARULHOS 2.0', valor: 'Guarulhos' },
  { rotulo: 'SOROCABA 2.0', valor: 'Sorocaba' },
  { rotulo: 'SALVADOR 2.0', valor: 'Salvador' },
  { rotulo: 'SÃO PAULO 2.0', valor: 'São Paulo' },
  { rotulo: 'Manaus 2.0', valor: 'Manaus' },
] as const;

export const SEM_REGIAO = 'Sem região';
export const SEM_ATENDENTE = 'Sem atendente';

export const ATENDENTES = [
  { nome: 'Beatriz', trecho: 'beatriz', cor: '#F4B183' },
  { nome: 'Henrique', trecho: 'henrique', cor: '#9DC3E6' },
  { nome: 'Mariane', trecho: 'mariane', cor: '#C9B3E0' },
  { nome: 'Melissa', trecho: 'melissa', cor: '#FFE699' },
  { nome: 'Dafhny', trecho: 'dafhny', cor: '#E07B67' },
] as const;

export const OUTROS_ATENDENTE = { nome: 'Outros', cor: '#94A3B8' } as const;

// Inclui "onbording" (grafia real encontrada na pipeline Status do DataCrazy) e "onboarding"
export const ETAPAS_FILA = [
  'a enviar',
  'aberto',
  'retorno',
  'aguardando liberacao onboarding',
  'aguardando liberacao onbording',
  'aguardando liberacao',
  'voltou',
  'cancelado',
] as const;

export const STATUS_FECHADOS = ['won', 'lost'] as const;

export const CATEGORIAS_IFOOD = [
  'Não tenho conta no IFood',
  'Nuvem',
  'Sou OL',
  'Fila de espera',
  'Conversas',
  'Outros',
] as const;

export const CORES_IFOOD: Record<string, string> = {
  'Não tenho conta no IFood': '#0A66FF',
  Nuvem: '#3B82F6',
  'Sou OL': '#10B981',
  'Fila de espera': '#F59E0B',
  Conversas: '#71717A',
  Outros: '#52525B',
};

export const CAMPOS_DATACRAZY = {
  liberadoDia: 'LIBERADO DIA',
  rodouDia: 'RODOU DIA',
  dtEnviar: 'DT A ENVIAR',
  dt1: 'DT 1',
  regiao: 'Regiões',
  subpraca: 'Subpraça',
  rodando: 'Rodando',
  ifood: 'Situação IFood',
  modal: 'MODAL',
} as const;
