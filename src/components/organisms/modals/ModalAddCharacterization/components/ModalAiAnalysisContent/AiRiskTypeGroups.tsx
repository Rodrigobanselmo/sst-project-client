import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import UnfoldLessIcon from '@mui/icons-material/UnfoldLess';
import { useState, type ReactNode } from 'react';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { alpha, darken, lighten } from '@mui/material/styles';
import {
  Box,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
} from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { riskGroupCategory } from './risk-group-category.util';
import { aiRiskAccordionSummarySx } from './ai-risk-accordion.styles';

const riskTypeLabels = {
  BIO: 'Riscos biológicos',
  ACI: 'Riscos de acidentes',
  ERG: 'Riscos ergonômicos',
  PSIC: 'Riscos psicossociais',
  FIS: 'Riscos físicos',
  QUI: 'Riscos químicos',
  OUTROS: 'Outros riscos',
} as const;
export const aiRiskTypeGroupKey = (type: string) =>
  `risk-type:${riskGroupCategory(type)}`;
export function AiRiskTypeGroups<T extends { type?: string }>({
  risks,
  getRiskKey,
  onCategoryExpandedChange,
  expandedKeys,
  onExpandedChange,
  renderRisk,
  indentContent = true,
  categoryPills = false,
  groupKeyPrefix = '',
  getCategory = (risk: T) => riskGroupCategory(risk.type || 'OUTROS'),
}: {
  getRiskKey?: (risk: T) => string;
  onCategoryExpandedChange?: (keys: string[], expanded: boolean) => void;
  indentContent?: boolean;
  categoryPills?: boolean;
  groupKeyPrefix?: string;
  getCategory?: (risk: T) => string;
  risks: T[];
  expandedKeys: Set<string>;
  onExpandedChange: (key: string, expanded: boolean) => void;
  renderRisk: (risk: T) => ReactNode;
}) {
  return (
    <>
      {Object.entries(riskTypeLabels).map(([type, label]) => {
        const items = risks.filter((risk) => getCategory(risk) === type);
        if (!items.length) return null;
        const key = `${groupKeyPrefix}${aiRiskTypeGroupKey(type)}`;
        return (
          <Box key={key} sx={{ position: 'relative', my: '8px' }}>
            <Accordion
              expanded={expandedKeys.has(key)}
              onChange={(_, expanded) => onExpandedChange(key, expanded)}
              disableGutters
              elevation={0}
              sx={{
                '&&': {
                  border: 0,
                  padding: indentContent ? undefined : 0,
                  borderRadius: 0,
                  backgroundColor: 'transparent',
                  backgroundImage: 'none',
                  boxShadow: 'none',
                  margin: 0,
                },
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<ChevronRightIcon />}
                sx={{
                  ...aiRiskAccordionSummarySx,
                  px: 0,
                  pr: onCategoryExpandedChange ? '124px' : 0,
                  borderBottom: 0,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    minWidth: 0,
                  }}
                >
                  <Typography
                    component="span"
                    sx={(theme) => {
                      const color =
                        theme.palette.risk[
                          type.toLowerCase() as keyof typeof theme.palette.risk
                        ];
                      const dark = theme.palette.mode === 'dark';
                      return {
                        fontWeight: categoryPills ? 600 : 700,
                        fontSize: categoryPills ? '11px' : '0.9375rem',
                        ...(categoryPills
                          ? {
                              display: 'inline-grid',
                              alignItems: 'center',
                              textAlign: 'center',
                              height: '22px',
                              boxSizing: 'border-box',
                              lineHeight: 1,
                              borderRadius: '999px',
                              px: '12px',
                              py: 0,
                              border: `1px solid ${alpha(color, dark ? 0.32 : 0.24)}`,
                              backgroundColor: alpha(color, dark ? 0.14 : 0.09),
                              backgroundImage: `linear-gradient(180deg, ${alpha(theme.palette.common.white, dark ? 0.08 : 0.48)}, ${alpha(theme.palette.common.white, dark ? 0.01 : 0.12)})`,
                              backdropFilter: 'blur(12px) saturate(115%)',
                              WebkitBackdropFilter: 'blur(12px) saturate(115%)',
                              boxShadow: `inset 0 1px 0 ${alpha(theme.palette.common.white, dark ? 0.09 : 0.5)}`,
                              color: dark
                                ? lighten(color, 0.65)
                                : darken(color, 0.4),
                              whiteSpace: 'nowrap',
                            }
                          : { color: 'text.primary' }),
                      };
                    }}
                  >
                    {categoryPills &&
                      Object.values(riskTypeLabels).map((name) => (
                        <Box
                          key={name}
                          component="span"
                          aria-hidden="true"
                          sx={{ gridArea: '1 / 1', visibility: 'hidden' }}
                        >
                          {name}
                        </Box>
                      ))}
                    <Box
                      component="span"
                      sx={{ gridArea: categoryPills ? '1 / 1' : undefined }}
                    >
                      {label}
                    </Box>
                  </Typography>
                  <Typography
                    component="span"
                    sx={{
                      color: 'text.secondary',
                      fontSize: '0.9375rem',
                      fontWeight: 400,
                    }}
                  >
                    · {items.length}
                  </Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails
                sx={{
                  pt: 0,
                  pb: 4,
                  pr: 0,
                  pl: indentContent ? { xs: '16px', sm: '32px' } : 0,
                }}
              >
                {items.map(renderRisk)}
              </AccordionDetails>
            </Accordion>
            {getRiskKey && onCategoryExpandedChange && (
              <RiskCategoryExpandToggle
                label={label}
                expanded={items.map((item) =>
                  expandedKeys.has(getRiskKey(item)),
                )}
                onChange={(expand) =>
                  onCategoryExpandedChange(
                    expand
                      ? [key, ...items.map(getRiskKey)]
                      : items.map(getRiskKey),
                    expand,
                  )
                }
              />
            )}
          </Box>
        );
      })}
    </>
  );
}

/** A partial selection retains the action selected at the last complete state. */
function RiskCategoryExpandToggle({
  label,
  expanded,
  onChange,
}: {
  label: string;
  expanded: boolean[];
  onChange: (expanded: boolean) => void;
}) {
  const [expand, setExpand] = useState(true);
  const next = expanded.every(Boolean)
    ? false
    : expanded.every((value) => !value)
      ? true
      : expand;
  if (next !== expand) setExpand(next);
  return (
    <SActionButton
      appearance="command"
      startIcon={next ? <UnfoldMoreIcon /> : <UnfoldLessIcon />}
      aria-expanded={!next}
      size="small"
      aria-label={`${next ? 'Expandir todos' : 'Contrair todos'} — ${label}`}
      onClick={() => onChange(next)}
      sx={{
        position: 'absolute',
        top: '5px',
        right: 0,
        zIndex: 1,
        minHeight: '26px',
        py: 0,
        fontSize: '11px',
      }}
    >
      {next ? 'Expandir todos' : 'Contrair todos'}
    </SActionButton>
  );
}
