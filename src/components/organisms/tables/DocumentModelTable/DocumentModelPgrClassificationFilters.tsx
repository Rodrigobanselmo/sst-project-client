import { FC } from 'react';

import { Box, Tooltip } from '@mui/material';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import {
  DocumentModelClassificationEnum,
  getDocumentModelClassificationsForType,
  getDocumentModelFilterDisabledReason,
  getDocumentModelSelectorClassificationsForType,
  toggleDocumentModelClassificationFilter,
} from 'project/enum/document-model-classification.enum';

import {
  documentModelFilterPillBaseSx,
  getDocumentModelFilterPillSx,
} from './document-model-presentation-theme';

type ChipAvailability = {
  disabled: boolean;
  reason?: string;
  count: number | null;
};

type Props = {
  documentType: DocumentTypeEnum;
  active: DocumentModelClassificationEnum[];
  getDisabledReason?: (
    value: DocumentModelClassificationEnum,
  ) => string | undefined;
  availability?: Partial<
    Record<DocumentModelClassificationEnum, ChipAvailability>
  >;
  totalCount?: number | null;
  /** Inclui filtros derivados do seletor, como Sem NR-18, que não são gravados no modelo. */
  includeDerived?: boolean;
  onChange: (value: DocumentModelClassificationEnum[]) => void;
};

export const DocumentModelPgrClassificationFilters: FC<Props> = ({
  documentType,
  active,
  onChange,
  getDisabledReason,
  availability,
  totalCount,
  includeDerived,
}) => {
  const options = (includeDerived
    ? getDocumentModelSelectorClassificationsForType
    : getDocumentModelClassificationsForType)(documentType);

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, mb: 4, ml: 2 }}>
      <FilterPill
        label="Todos"
        count={totalCount}
        isActive={active.length === 0}
        onClick={() => onChange([])}
      />
      {options.map(({ value, shortLabel }) => {
        const selected = active.includes(value);
        const state = availability?.[value];
        const disabledReason = selected
          ? undefined
          : state?.reason ||
            getDocumentModelFilterDisabledReason(active, value, documentType) ||
            getDisabledReason?.(value);
        return (
          <FilterPill
            key={value}
            label={shortLabel}
            count={state ? state.count : undefined}
            disabledReason={disabledReason}
            isActive={selected}
            onClick={() =>
              onChange(toggleDocumentModelClassificationFilter(active, value, documentType))
            }
          />
        );
      })}
    </Box>
  );
};

const FilterPill: FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabledReason?: string;
  count?: number | null;
}> = ({ label, isActive, onClick, disabledReason, count }) => (
  <Tooltip title={disabledReason || ''} disableHoverListener={!disabledReason}>
    <Box component="span" sx={{ display: 'inline-flex', maxWidth: '100%' }}>
      <Box
        component="button"
        type="button"
        onClick={onClick}
        disabled={Boolean(disabledReason)}
        aria-pressed={isActive}
        sx={{
          ...documentModelFilterPillBaseSx,
          ...getDocumentModelFilterPillSx(isActive),
          '&:disabled': {
            opacity: 1,
            cursor: 'not-allowed',
            backgroundColor: 'transparent',
            color: 'text.disabled',
            borderColor: 'divider',
          },
        }}
      >
        {label}
        {count != null && (
          <Box component="span" sx={{ ml: 4, fontWeight: 500, color: 'inherit' }}>
            {count}
          </Box>
        )}
      </Box>
    </Box>
  </Tooltip>
);
