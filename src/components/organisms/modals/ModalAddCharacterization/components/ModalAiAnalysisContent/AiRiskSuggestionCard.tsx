import { AiRiskDisclosure } from './AiRiskDisclosure';
import {
  aiRiskAccordionSummarySx,
  aiRiskHierarchyLineColor,
} from './ai-risk-accordion.styles';
import React from 'react';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
} from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AssessmentIcon from '@mui/icons-material/Assessment';
import RecommendIcon from '@mui/icons-material/Recommend';
import SourceIcon from '@mui/icons-material/Source';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import type { DetailedRisk } from '@v2/services/security/characterization/characterization/ai-analyze-characterization/service/ai-analyze-characterization.types';

import { getAiRiskProbabilityColor } from './get-ai-risk-probability-color.util';
import type { AiRiskSuggestionEdits } from './useAiRiskSuggestionEdits';
import { AiRiskRemovableTag } from './AiRiskSuggestionPrimitives';

export type AiRiskSuggestionCardProps = {
  risk: DetailedRisk;
  isAdded: boolean;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onDismiss: () => void;
  onAdd: () => void;
  edits: AiRiskSuggestionEdits;
  loading?: boolean;
  disabled?: boolean;
  addLabel?: string;
  dismissLabel?: string;
};

export function AiRiskSuggestionCard({
  risk,
  isAdded,
  expanded,
  onExpandedChange,
  onDismiss,
  onAdd,
  edits,
  loading = false,
  disabled = false,
  addLabel = 'Adicionar Risco',
  dismissLabel = 'Remover da lista',
}: AiRiskSuggestionCardProps) {
  return (
    <Accordion
      expanded={expanded}
      onChange={(_, isExpanded) => onExpandedChange(isExpanded)}
      sx={{
        border: 0,
        borderColor: isAdded ? 'success.main' : 'divider',
        borderRadius: 0,
        mb: 2,
        '&:before': { display: 'none' },
        boxShadow: 'none',
        backgroundColor: 'transparent',
      }}
    >
      <AccordionSummary
        expandIcon={<ChevronRightIcon />}
        sx={{
          ...aiRiskAccordionSummarySx,
          borderBottom: '2px solid',
          borderColor: aiRiskHierarchyLineColor,
          backgroundColor: 'transparent',
          '&.Mui-expanded': {
            minHeight: 48,
          },
          '& .MuiAccordionSummary-content': {
            margin: '12px 0',
          },
        }}
      >
        <SFlex
          direction="row"
          alignItems="center"
          gap={2}
          sx={{ width: '100%', minWidth: 0, flexWrap: 'wrap' }}
        >
          <SFlex
            direction="row"
            alignItems="flex-start"
            gap={2}
            sx={{ flex: 1, minWidth: 0, flexBasis: { xs: '100%', sm: 0 } }}
          >
            {isAdded && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  backgroundColor: 'success.main',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 'bold',
                }}
              >
                ✓
              </Box>
            )}
            <SText variant="subtitle2" sx={{ fontWeight: 700 }}>
              {risk.name}
            </SText>
          </SFlex>
          <SActionButton
            size="small"
            disabled={disabled || loading}
            onClick={(event) => {
              event.stopPropagation();
              onDismiss();
            }}
            {...{
              sx: {
                minWidth: 'auto',
                px: 2,
                py: 0.5,
                mr: 1,
                color: 'error.main',
                fontSize: '0.75rem',
              },
            }}
          >
            {dismissLabel}
          </SActionButton>
          <SActionButton
            size="small"
            disabled={isAdded || disabled}
            loading={loading}
            onClick={(event) => {
              event.stopPropagation();
              onAdd();
            }}
            {...{
              sx: {
                minWidth: 'auto',
                px: 2,
                py: 0.5,
                mr: 5,
                fontSize: '0.75rem',
              },
            }}
          >
            {isAdded ? '✓ Adicionado' : addLabel}
          </SActionButton>
        </SFlex>
      </AccordionSummary>
      <AccordionDetails sx={{ px: { xs: 0, sm: 8 } }}>
        <SFlex direction="column" gap={0}>
          <AiRiskDisclosure title="Explicação" defaultExpanded={false}>
            <SText variant="body2" color="text.secondary">
              {risk.explanation}
            </SText>
            <SText
              variant="body2"
              color="text.secondary"
              sx={{
                fontStyle: 'italic',
                fontSize: '0.8rem',
                mt: 1,
                opacity: 0.8,
              }}
            >
              *A IA tem {Math.round(risk.confidence * 100)}% de confiança nesta
              análise.
            </SText>
          </AiRiskDisclosure>

          <AiRiskDisclosure
            title="Probabilidade"
            defaultExpanded={false}
            collapsedSummary={
              [1, 2, 3, 4, 5].includes(risk.probability) ? (
                <Box
                  component="span"
                  aria-label={`Probabilidade selecionada: ${risk.probability}`}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 24,
                    height: 24,
                    flexShrink: 0,
                    borderRadius: '50%',
                    backgroundColor: getAiRiskProbabilityColor(
                      risk.probability,
                    ),
                    color: 'common.white',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {risk.probability}
                </Box>
              ) : null
            }
            icon={<AssessmentIcon sx={{ fontSize: 18 }} />}
          >
            <SFlex direction="row" alignItems="center" gap={2} sx={{ mt: 1 }}>
              <SFlex direction="row" gap={0.5}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <Box
                    key={level}
                    onClick={() => edits.editProbability(risk.id, level)}
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      backgroundColor:
                        risk.probability == level
                          ? getAiRiskProbabilityColor(level)
                          : 'divider',
                      border: '2px solid',
                      borderColor:
                        risk.probability == level
                          ? getAiRiskProbabilityColor(level)
                          : 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: risk.probability == level ? 'white' : 'grey.500',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'scale(1.1)',
                        boxShadow: 2,
                      },
                    }}
                  >
                    {level}
                  </Box>
                ))}
              </SFlex>
            </SFlex>
          </AiRiskDisclosure>

          {risk.generateSource && (
            <AiRiskDisclosure
              title="Fonte Geradora"
              icon={<SourceIcon sx={{ fontSize: 15 }} />}
            >
              <AiRiskRemovableTag
                label={risk.generateSource}
                onRemove={() => edits.removeGenerateSource(risk.id)}
                onEdit={(newValue) =>
                  edits.editGenerateSource(risk.id, newValue)
                }
              />
            </AiRiskDisclosure>
          )}

          {(risk.existingEngineeringMeasures.length > 0 ||
            risk.existingAdministrativeMeasures.length > 0) && (
            <AiRiskDisclosure
              title="Controles Existentes"
              icon={<AdminPanelSettingsIcon sx={{ fontSize: 15 }} />}
            >
              {risk.existingEngineeringMeasures.length > 0 && (
                <AiRiskDisclosure title="Medidas de Engenharia">
                  <SFlex direction="column" gap={2}>
                    {risk.existingEngineeringMeasures.map((measure, idx) => (
                      <AiRiskRemovableTag
                        key={idx}
                        label={measure}
                        onRemove={() =>
                          edits.removeExistingEngineeringMeasure(risk.id, idx)
                        }
                        onEdit={(newValue) =>
                          edits.editExistingEngineeringMeasure(
                            risk.id,
                            idx,
                            newValue,
                          )
                        }
                      />
                    ))}
                  </SFlex>
                </AiRiskDisclosure>
              )}
              {risk.existingAdministrativeMeasures.length > 0 && (
                <AiRiskDisclosure title="Medidas Administrativas">
                  <SFlex direction="column" gap={2}>
                    {risk.existingAdministrativeMeasures.map((measure, idx) => (
                      <AiRiskRemovableTag
                        key={idx}
                        label={measure}
                        onRemove={() =>
                          edits.removeExistingAdministrativeMeasure(
                            risk.id,
                            idx,
                          )
                        }
                        onEdit={(newValue) =>
                          edits.editExistingAdministrativeMeasure(
                            risk.id,
                            idx,
                            newValue,
                          )
                        }
                      />
                    ))}
                  </SFlex>
                </AiRiskDisclosure>
              )}
            </AiRiskDisclosure>
          )}

          {(risk.recommendedEngineeringMeasures.length > 0 ||
            risk.recommendedAdministrativeMeasures.length > 0) && (
            <AiRiskDisclosure
              title="Medidas Recomendadas"
              icon={<RecommendIcon sx={{ fontSize: 15 }} />}
            >
              {risk.recommendedEngineeringMeasures.length > 0 && (
                <AiRiskDisclosure title="Medidas de Engenharia">
                  <SFlex direction="column" gap={2}>
                    {risk.recommendedEngineeringMeasures.map((measure, idx) => (
                      <AiRiskRemovableTag
                        key={idx}
                        label={measure}
                        onRemove={() =>
                          edits.removeRecommendedEngineeringMeasure(
                            risk.id,
                            idx,
                          )
                        }
                        onEdit={(newValue) =>
                          edits.editRecommendedEngineeringMeasure(
                            risk.id,
                            idx,
                            newValue,
                          )
                        }
                      />
                    ))}
                  </SFlex>
                </AiRiskDisclosure>
              )}
              {risk.recommendedAdministrativeMeasures.length > 0 && (
                <AiRiskDisclosure title="Medidas Administrativas">
                  <SFlex direction="column" gap={2}>
                    {risk.recommendedAdministrativeMeasures.map(
                      (measure, idx) => (
                        <AiRiskRemovableTag
                          key={idx}
                          label={measure}
                          onRemove={() =>
                            edits.removeRecommendedAdministrativeMeasure(
                              risk.id,
                              idx,
                            )
                          }
                          onEdit={(newValue) =>
                            edits.editRecommendedAdministrativeMeasure(
                              risk.id,
                              idx,
                              newValue,
                            )
                          }
                        />
                      ),
                    )}
                  </SFlex>
                </AiRiskDisclosure>
              )}
            </AiRiskDisclosure>
          )}
        </SFlex>
      </AccordionDetails>
    </Accordion>
  );
}
