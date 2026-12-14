export enum ExposureTypeEnum {
  HP = 'HP',
  O = 'O',
  HI = 'HI',
}

export const ExposureTypeMap: Record<
  ExposureTypeEnum,
  { name: string; colorSchema: 'error' | 'success' | 'warning' }
> = {
  [ExposureTypeEnum.HP]: { colorSchema: 'error', name: 'Habitual/Permanente' },
  [ExposureTypeEnum.O]: { colorSchema: 'success', name: 'Ocasional' },
  [ExposureTypeEnum.HI]: {
    colorSchema: 'warning',
    name: 'Habitual/Intermitente',
  },
};

export const ExposureTypeArray = [
  {
    value: ExposureTypeEnum.HP,
    label: ExposureTypeMap[ExposureTypeEnum.HP].name,
  },
  {
    value: ExposureTypeEnum.O,
    label: ExposureTypeMap[ExposureTypeEnum.O].name,
  },
  {
    value: ExposureTypeEnum.HI,
    label: ExposureTypeMap[ExposureTypeEnum.HI].name,
  },
];

/** Definitions specific to NR-16, Annex 4; do not transfer to social-security criteria. */
export const ElectricalExposureDefinition: Record<ExposureTypeEnum, string> = {
  HP: 'Integra a rotina de trabalho de forma permanente.',
  HI: 'Integra a rotina de trabalho, com interrupções na exposição.',
  O: 'Eventual/fortuita ou fora da rotina de trabalho (NR-16, Anexo 4, item 3).',
};
