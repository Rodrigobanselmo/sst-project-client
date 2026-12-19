import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { FC, useState } from 'react';

import {
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material';

import { AcgihBeiIndicatorConfidenceEnum } from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.types';
import {
  AcgihBeiComparisonDecisionEnum,
  AcgihBeiComparisonStatusEnum,
  AcgihBeiSuggestedActionEnum,
} from '@v2/services/medicine/acgih-bei-comparison/service/acgih-bei-comparison.types';

import { acgihBeiConfidenceLabels } from '../../acgih-bei-indicators/acgih-bei-indicator-labels';
import {
  applyDecisionFilterDraft,
  applyQuickFilterDraft,
  COMPARISON_FILTER_ALL,
  ComparisonFilterState,
  DECISION_FILTER_OPTIONS,
  DecisionFilterDraft,
  emptyComparisonFilterState,
  QUICK_STATUS_OPTIONS,
  QuickFilterDraft,
  QuickStatusKey,
  readDecisionFilterDraft,
  readQuickFilterDraft,
} from '../acgih-bei-comparison-filters';
import {
  comparisonDecisionLabels,
  comparisonStatusLabels,
  suggestedActionLabels,
} from '../acgih-bei-comparison-labels';
import { comparisonDialogSx } from '../acgih-bei-comparison-presentation.styles';

type Draft = {
  comparisonStatus: ComparisonFilterState['comparisonStatus'];
  suggestedAction: ComparisonFilterState['suggestedAction'];
  confidence: ComparisonFilterState['confidence'];
  reviewDecision: ComparisonFilterState['reviewDecision'];
  quick: QuickFilterDraft;
  decision: DecisionFilterDraft;
};

type Props = {
  open: boolean;
  value: ComparisonFilterState;
  onClose: () => void;
  onApply: (next: ComparisonFilterState) => void;
};

const readDraft = (state: ComparisonFilterState): Draft => ({
  comparisonStatus: state.comparisonStatus,
  suggestedAction: state.suggestedAction,
  confidence: state.confidence,
  reviewDecision: state.reviewDecision,
  quick: readQuickFilterDraft(state),
  decision: readDecisionFilterDraft(state),
});

const applyDraft = (
  state: ComparisonFilterState,
  draft: Draft,
): ComparisonFilterState => {
  const withSelects: ComparisonFilterState = {
    ...state,
    comparisonStatus: draft.comparisonStatus,
    operationalStatus:
      draft.comparisonStatus === state.comparisonStatus
        ? state.operationalStatus
        : COMPARISON_FILTER_ALL,
    suggestedAction: draft.suggestedAction,
    confidence: draft.confidence,
    reviewDecision: draft.reviewDecision,
    hasReview:
      draft.reviewDecision === state.reviewDecision
        ? state.hasReview
        : COMPARISON_FILTER_ALL,
  };
  const previousQuick = readQuickFilterDraft(state);
  const previousDecision = readDecisionFilterDraft(state);
  const quickChanged =
    JSON.stringify(draft.quick) !== JSON.stringify(previousQuick);
  const decisionChanged =
    JSON.stringify(draft.decision) !== JSON.stringify(previousDecision);
  const withQuick = quickChanged
    ? applyQuickFilterDraft(withSelects, draft.quick)
    : withSelects;
  return decisionChanged
    ? applyDecisionFilterDraft(withQuick, draft.decision)
    : withQuick;
};

/** Combined B09 filters: select dimensions plus the existing quick and decision recortes. */
export const AcgihBeiFiltersDialog: FC<Props> = ({
  open,
  value,
  onClose,
  onApply,
}) => {
  const [draft, setDraft] = useState<Draft>(readDraft(value));

  return (
    <Dialog
      sx={comparisonDialogSx}
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Filtros</DialogTitle>
      <DialogContent>
        <Typography
          variant="body2"
          color="text.primary"
          fontWeight={400}
          mb={6}
        >
          Classificação, ação sugerida, confiança e decisão técnica
        </Typography>
        <TextField
          select
          fullWidth
          size="small"
          label="Classificação"
          value={draft.comparisonStatus}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              comparisonStatus: event.target.value as Draft['comparisonStatus'],
            }))
          }
          sx={{ mb: 4 }}
        >
          <MenuItem value={COMPARISON_FILTER_ALL}>Todas</MenuItem>
          {Object.values(AcgihBeiComparisonStatusEnum).map((option) => (
            <MenuItem key={option} value={option}>
              {comparisonStatusLabels[option]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          fullWidth
          size="small"
          label="Ação sugerida"
          value={draft.suggestedAction}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              suggestedAction: event.target.value as Draft['suggestedAction'],
            }))
          }
          sx={{ mb: 4 }}
        >
          <MenuItem value={COMPARISON_FILTER_ALL}>Todas</MenuItem>
          {Object.values(AcgihBeiSuggestedActionEnum).map((option) => (
            <MenuItem key={option} value={option}>
              {suggestedActionLabels[option]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          fullWidth
          size="small"
          label="Confiança"
          value={draft.confidence}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              confidence: event.target.value as Draft['confidence'],
            }))
          }
          sx={{ mb: 4 }}
        >
          <MenuItem value={COMPARISON_FILTER_ALL}>Todas</MenuItem>
          {Object.values(AcgihBeiIndicatorConfidenceEnum).map((option) => (
            <MenuItem key={option} value={option}>
              {acgihBeiConfidenceLabels[option]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          fullWidth
          size="small"
          label="Decisão técnica"
          value={draft.reviewDecision}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              reviewDecision: event.target.value as Draft['reviewDecision'],
            }))
          }
          sx={{ mb: 6 }}
        >
          <MenuItem value={COMPARISON_FILTER_ALL}>Todas</MenuItem>
          {Object.values(AcgihBeiComparisonDecisionEnum).map((option) => (
            <MenuItem key={option} value={option}>
              {comparisonDecisionLabels[option]}
            </MenuItem>
          ))}
        </TextField>

        <Typography
          variant="body2"
          color="text.primary"
          fontWeight={400}
          mb={2}
        >
          Filtros rápidos
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={4}>
          Baixa confiança e elegíveis para fonte complementar podem ser
          combinados. Os recortes de classificação permanecem mutuamente
          exclusivos, como nos filtros anteriores.
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={draft.quick.lowConfidence}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  quick: {
                    ...current.quick,
                    lowConfidence: event.target.checked,
                  },
                }))
              }
            />
          }
          label="Baixa confiança"
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={draft.quick.eligible}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  quick: {
                    ...current.quick,
                    eligible: event.target.checked,
                  },
                }))
              }
            />
          }
          label="Elegíveis p/ fonte complementar"
        />
        <FormControl sx={{ mt: 4, mb: 6, width: '100%' }}>
          <FormLabel>Classificação operacional</FormLabel>
          <RadioGroup
            value={draft.quick.status ?? ''}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                quick: {
                  ...current.quick,
                  status: (event.target.value || null) as QuickStatusKey | null,
                },
              }))
            }
          >
            {QUICK_STATUS_OPTIONS.map((option) => (
              <FormControlLabel
                key={option.key}
                value={option.key}
                control={<Radio />}
                label={option.label}
                title={option.tooltip}
              />
            ))}
          </RadioGroup>
        </FormControl>

        <Typography
          variant="body2"
          color="text.primary"
          fontWeight={400}
          mb={2}
        >
          Decisão técnica
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={4}>
          As opções de decisão técnica permanecem mutuamente exclusivas e
          sincronizadas com o seletor Decisão técnica.
        </Typography>
        <FormControl sx={{ width: '100%' }}>
          <RadioGroup
            value={draft.decision.key ?? ''}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                decision: {
                  key: (event.target.value ||
                    null) as DecisionFilterDraft['key'],
                },
              }))
            }
          >
            {DECISION_FILTER_OPTIONS.map((option) => (
              <FormControlLabel
                key={option.key}
                value={option.key}
                control={<Radio />}
                label={option.label}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </DialogContent>
      <SModalButtons
        mt={0}
        p={6}
        buttons={[
          { text: 'Cancelar', onClick: onClose },
          {
            text: 'Limpar seleção',
            onClick: () => setDraft(readDraft(emptyComparisonFilterState())),
          },
          {
            text: 'Aplicar filtros',
            onClick: () => onApply(applyDraft(value, draft)),
          },
        ]}
      />
    </Dialog>
  );
};
