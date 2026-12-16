import { FC } from 'react';

import { Box } from '@mui/material';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import {
  DocumentModelClassificationEnum,
  getDocumentModelClassificationsForType,
  getDocumentModelFilterDisabledReason,
  toggleDocumentModelClassificationFilter,
} from 'project/enum/document-model-classification.enum';

import {
  documentModelFilterPillBaseSx,
  getDocumentModelFilterPillSx,
} from './document-model-presentation-theme';

type Props = {
  documentType: DocumentTypeEnum;
  active: DocumentModelClassificationEnum[];
  getDisabledReason?: (
    value: DocumentModelClassificationEnum,
  ) => string | undefined;
  onChange: (value: DocumentModelClassificationEnum[]) => void;
};

export const DocumentModelPgrClassificationFilters: FC<Props> = ({
  documentType,
  active,
  onChange,
  getDisabledReason,
}) => {
  const options = getDocumentModelClassificationsForType(documentType);

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, mb: 4, ml: 2 }}>
      <FilterPill
        label="Todos"
        isActive={active.length === 0}
        onClick={() => onChange([])}
      />
      {options.map(({ value, shortLabel }) => (
        <FilterPill
          key={value}
          label={shortLabel}
          disabledReason={getDocumentModelFilterDisabledReason(active, value, documentType) || getDisabledReason?.(value)}
          isActive={active.includes(value)}
          onClick={() =>
            onChange(toggleDocumentModelClassificationFilter(active, value, documentType))
          }
        />
      ))}
    </Box>
  );
};

const FilterPill: FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabledReason?: string;
}> = ({ label, isActive, onClick, disabledReason }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    disabled={Boolean(disabledReason)}
    aria-pressed={isActive}
    title={disabledReason}
    sx={{
      ...documentModelFilterPillBaseSx,
      ...getDocumentModelFilterPillSx(isActive),
      '&:disabled': { opacity: 0.45, cursor: 'not-allowed' },
    }}
  >
    {label}
  </Box>
);
