import {
  RiskCatalogueCard,
  RiskCatalogueCardList,
} from '../components/RiskCatalogueCard';
import React from 'react';

import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { Box, Tooltip, useTheme } from '@mui/material';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import SText from 'components/atoms/SText';

import { IUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { RecTypeEnum } from 'project/enum/recType.enum';

import {
  RiskFactorAiColumn,
  RiskFactorAiPendingAction,
} from './risk-factor-ai-pending.util';
import { useRiskFactorsAiOptional } from './RiskFactorsAiProvider';
import { RiskFactorAiRowRiskData } from './useRiskFactorAiSuggestionActions';

const ACTION_LABEL: Record<
  Exclude<RiskFactorAiPendingAction, 'approve-probability'>,
  string
> = {
  add: 'Adicionar',
  'confirm-existence': 'Confirmar que existe',
  'accept-recommendation': 'Aceitar recomendação',
};

function actionLabel(action: RiskFactorAiPendingAction, value: string): string {
  if (action === 'approve-probability') return `Aprovar P${value}`;
  return ACTION_LABEL[action];
}

const REC_TYPE_LABEL: Partial<Record<RecTypeEnum, string>> = {
  [RecTypeEnum.ENG]: 'Engenharia',
  [RecTypeEnum.ADM]: 'Administrativa',
};

export function RiskFactorAiPendingList({
  column,
  riskId,
  riskData,
  handleSelect,
  readOnly = false,
}: {
  column: RiskFactorAiColumn;
  riskId?: string;
  riskData?: RiskFactorAiRowRiskData | null;
  handleSelect: (values: Partial<IUpsertRiskData>) => Promise<void> | void;
  readOnly?: boolean;
}) {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const suggestionColor = dark ? '#90caf9' : theme.palette.info.main;
  const ai = useRiskFactorsAiOptional();
  const actions = ai?.suggestions;
  if (!actions || !riskData) return null;

  const items = actions.pendingFor({ riskId, column, riskData });
  if (!items.length) return null;

  return (
    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <RiskCatalogueCardList label="sugestões">
        {items.map((item) => {
          const applying = actions.applyingKey === item.key;
          const busy = !!actions.applyingKey;
          return (
            <RiskCatalogueCard
              key={item.key}
              pending
              collapsedLines={column === 'source' ? 6 : 3}
              text={
                item.action === 'approve-probability'
                  ? `Probabilidade sugerida pela IA: ${item.value}`
                  : item.value
              }
              header={
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    mb: 0.25,
                  }}
                >
                  <AutoAwesomeOutlinedIcon
                    sx={{ fontSize: 12, color: suggestionColor }}
                  />
                  <Tooltip title={item.rationale || ''}>
                    <span>
                      <SText fontSize={10} color={suggestionColor}>
                        Sugestão da IA · pendente
                        {item.recType && REC_TYPE_LABEL[item.recType]
                          ? ` · ${REC_TYPE_LABEL[item.recType]}`
                          : ''}
                      </SText>
                    </span>
                  </Tooltip>
                </Box>
              }
              actions={
                !readOnly ? (
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 0.5,
                      mt: 0.75,
                      flexWrap: 'wrap',
                      alignItems: 'flex-start',
                      '& > *': { minWidth: 0, maxWidth: '100%' },
                    }}
                  >
                    <SButton
                      text={actionLabel(item.action, item.value)}
                      variant="outlined"
                      color="info"
                      schema={
                        dark
                          ? {
                              color: suggestionColor,
                              borderColor: suggestionColor,
                            }
                          : undefined
                      }
                      size="s"
                      loading={applying}
                      disabled={busy}
                      onClick={(event) => {
                        event.stopPropagation();
                        void actions.accept({
                          suggestion: item,
                          riskData,
                          handleSelect,
                        });
                      }}
                      textProps={{
                        sx: {
                          whiteSpace: 'normal',
                          overflowWrap: 'anywhere',
                          lineHeight: 1.3,
                        },
                      }}
                      buttonProps={{
                        sx: {
                          minWidth: 'auto',
                          maxWidth: '100%',
                          height: 'auto',
                          minHeight: '24px',
                          py: '4px',
                          px: '8px',
                        },
                      }}
                    />
                    <SButton
                      text="Descartar"
                      variant="text"
                      color="normal"
                      schema={
                        dark ? { color: theme.palette.text.primary } : undefined
                      }
                      size="s"
                      disabled={applying}
                      onClick={(event) => {
                        event.stopPropagation();
                        actions.dismiss({ suggestion: item, riskData });
                      }}
                      textProps={{
                        sx: {
                          whiteSpace: 'normal',
                          overflowWrap: 'anywhere',
                          lineHeight: 1.3,
                        },
                      }}
                      buttonProps={{
                        sx: {
                          minWidth: 'auto',
                          maxWidth: '100%',
                          height: 'auto',
                          minHeight: '24px',
                          py: '4px',
                          px: '8px',
                        },
                      }}
                    />
                  </Box>
                ) : undefined
              }
            />
          );
        })}
      </RiskCatalogueCardList>
    </Box>
  );
}
