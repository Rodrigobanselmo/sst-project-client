import { STableColumnsProps } from '../../../addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton.types';
import { ActionPlanColumnsEnum } from '../enums/action-plan-columns.enum';

type ActionPlanTypeMapValue = {
  label: string;
  alwaysVisible?: boolean;
  startHidden?: boolean;
};

export const ActionPlanColumnMap: Record<
  ActionPlanColumnsEnum,
  ActionPlanTypeMapValue
> = {
  [ActionPlanColumnsEnum.CHECK_BOX]: { label: '', alwaysVisible: true },
  [ActionPlanColumnsEnum.ID]: { label: 'ID', alwaysVisible: true },
  [ActionPlanColumnsEnum.ORIGIN]: { label: 'Origem', startHidden: true },
  [ActionPlanColumnsEnum.RISK]: { label: 'Risco' },
  [ActionPlanColumnsEnum.GENERATE_SOURCE]: {
    label: 'Fonte de Geração',
    startHidden: true,
  },
  [ActionPlanColumnsEnum.LEVEL]: { label: 'Risco ocupacional' },
  [ActionPlanColumnsEnum.EXPOSED_WORKERS]: { label: 'Expostos' },
  [ActionPlanColumnsEnum.RECOMMENDATION]: { label: 'Recomendação' },
  [ActionPlanColumnsEnum.OPERATIONAL_GROUP]: { label: 'Agrup.' },
  [ActionPlanColumnsEnum.STATUS]: { label: 'Status' },
  [ActionPlanColumnsEnum.RESPONSIBLE]: { label: 'Responsável' },
  [ActionPlanColumnsEnum.EFFECTIVENESS]: {
    label: 'Eficácia',
    startHidden: true,
  },
  [ActionPlanColumnsEnum.CREATED_AT]: { label: 'Criado', startHidden: true },
  [ActionPlanColumnsEnum.UPDATED_AT]: {
    label: 'Atualizado',
    startHidden: true,
  },
  [ActionPlanColumnsEnum.VALID_DATE]: { label: 'Prazo' },
  [ActionPlanColumnsEnum.COMMENT]: { label: 'Notas' },
};

// Usa a mesma sequência da tabela, incluindo a posição das colunas ocultas.
export const getActionPlanColumns = (order: readonly ActionPlanColumnsEnum[]) =>
  order
    .filter((value) => !ActionPlanColumnMap[value].alwaysVisible)
    .map<STableColumnsProps>((value) => ({
      value,
      label: ActionPlanColumnMap[value].label,
      startHidden: ActionPlanColumnMap[value].startHidden,
    }));
