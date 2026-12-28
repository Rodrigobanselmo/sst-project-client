export enum RowColumnsTypeEnum {
  GS = 'GS',
  EPI = 'EPI',
  EPC = 'EPC',
  MED = 'MED',
  PROB = 'PROB',
  RO = 'RO',
  EXAM = 'EXAM',
  REC = 'REC',
  PROB_AFTER = 'PROB_AFTER',
  RO_AFTER = 'RO_AFTER',
}

export interface IColumnOption {
  label: string;
  tooltip: string;
  filterKey?: string;
  filterValues?: string[];
  grid: string;
}
interface IColumnOptionsMap extends Record<RowColumnsTypeEnum, IColumnOption> {}

export const headerRowColumnsMap: IColumnOptionsMap = {
  [RowColumnsTypeEnum.GS]: {
    label: '​Fonte Geradora',
    tooltip: 'Fonte Geradora',
    filterKey: 'generateSources',
    filterValues: ['desc', 'asc', 'none'],
    grid: 'minmax(100px, 1fr)',
  },
  [RowColumnsTypeEnum.EPI]: {
    label: '​EPI',
    tooltip: 'Equipamento de proteção individual',
    filterKey: 'epis',
    filterValues: ['desc', 'asc', 'none'],
    // Six CA digits plus the remove/info actions and internal spacing.
    // The four narrative columns share all remaining width equally.
    grid: '144px',
  },
  [RowColumnsTypeEnum.EPC]: {
    label: 'EPC / ENG',
    tooltip: 'Equipamento de Proteção Coletiva / Medidas de engenharia',
    filterKey: 'engs',
    filterValues: ['desc', 'asc', 'none'],
    grid: 'minmax(100px, 1fr)',
  },
  [RowColumnsTypeEnum.MED]: {
    label: 'Medidas Administrativas',
    tooltip: 'Medidas administrativas e organizacionais',
    filterKey: 'adms',
    filterValues: ['desc', 'asc', 'none'],
    grid: 'minmax(100px, 1fr)',
  },
  [RowColumnsTypeEnum.PROB]: {
    label: '​Probabilidade',
    tooltip: 'Grau de exposição estimado (probabilidade)',
    filterKey: 'probability',
    filterValues: ['desc', 'asc', 'none'],
    // Preserve the 120px indicators and reserve 24px for the inline AI button.
    grid: '144px',
  },
  [RowColumnsTypeEnum.RO]: {
    label: 'RO',
    filterKey: 'occupationalRisk',
    filterValues: ['desc', 'asc', 'none'],
    tooltip: 'Nível do risco ocupacional',
    grid: '56px',
  },
  [RowColumnsTypeEnum.EXAM]: {
    label: 'Exames',
    tooltip: 'Exames',
    filterKey: 'exams',
    filterValues: ['desc', 'asc', 'none'],
    grid: 'minmax(120px, 1fr)',
  },
  [RowColumnsTypeEnum.REC]: {
    label: 'Recomendações',
    tooltip: 'Recomendações',
    filterKey: 'recs',
    filterValues: ['desc', 'asc', 'none'],
    grid: 'minmax(100px, 1fr)',
  },
  [RowColumnsTypeEnum.PROB_AFTER]: {
    label: 'Probabilidade',
    filterKey: 'probabilityAfter',
    filterValues: ['desc', 'asc', 'none'],
    grid: '120px',
    tooltip:
      'Grau de exposição estimado após aplicação das recomendações (probabilidade)',
  },
  [RowColumnsTypeEnum.RO_AFTER]: {
    label: 'RR',
    filterKey: 'residualRisk',
    filterValues: ['desc', 'asc', 'none'],
    grid: '56px',
    tooltip: 'Nível do risco residual',
  },
};
