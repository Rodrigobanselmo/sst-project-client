import { CatalogueOriginAction } from '../../../CatalogueOriginAction';
import { RiskCatalogueCard } from '../../../RiskCatalogueCard';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import React, { FC, useMemo, useState } from 'react';

import { Box, Icon, Typography } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SIconButton from 'components/atoms/SIconButton';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';

import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

import SDeleteIcon from 'assets/icons/SDeleteIcon';
import { SInfoIcon } from 'assets/icons/SInfoIcon';
import palette from 'configs/theme/palette';

import { MissingRecTypeClassifyPopover } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/components/MissingRecTypeClassifyPopover';
import { RecTypeCategoryIcon } from 'components/organisms/tagSelects/RecSelect/RecSelectRecTypeAdornment';
import { resolveRecTypeVisualState } from 'components/organisms/tagSelects/RecSelect/resolve-rec-type-visual-state.util';

import { getPlanStatusTooltipDetails } from '../../../../utils/characterization-action-plan-visual';

import { SelectedTableItemProps } from './types';

const TOOLTIP_TEXT_MAIN = 'rgba(255, 255, 255, 0.94)';
const TOOLTIP_TEXT_MUTED = 'rgba(255, 255, 255, 0.72)';

export const SelectedTableItem: FC<
  { children?: any } & SelectedTableItemProps
> = ({
  name,
  card,
  frameless,
  typePresentation = 'header',
  collapsedLines,
  catalogueOrigin,
  tooltip,
  handleRemove,
  isExpired,
  handleEdit,
  handleInfo,
  infoTooltip,
  itemTintSx,
  planStatus,
  planTooltipStatus,
  planDeleteBlockedHint,
  showPlanDerivedTransformedNote,
  showMissingTypeWarning,
  missingTypeTooltip,
  onQuickClassifyRecType,
  quickClassifyLoading,
  recType,
  trailingAction,
}) => {
  const [classifyPopoverOpen, setClassifyPopoverOpen] = useState(false);
  const recTypeVisual =
    recType !== undefined ? resolveRecTypeVisualState(recType) : null;
  const stackActionsOnEnd = recTypeVisual !== null || trailingAction != null;

  const { tooltipTitle, tooltipSurfaceSx } = useMemo(() => {
    const tooltipSurfaceSxBase = {
      maxWidth: 360,
      px: 1.25,
      py: 1,
      bgcolor: palette.gray[800],
      color: TOOLTIP_TEXT_MAIN,
      border: `1px solid ${palette.gray[700]}`,
      boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      '& .MuiTypography-root': {
        fontFamily: 'inherit',
      },
    };

    const primary = tooltip || name;
    const statusForTooltip = planTooltipStatus ?? planStatus;
    const statusExtras = getPlanStatusTooltipDetails(statusForTooltip);
    if (!statusExtras) {
      if (planDeleteBlockedHint) {
        return {
          tooltipTitle: (
            <Box sx={{ maxWidth: 300, py: 0.35, color: TOOLTIP_TEXT_MAIN }}>
              <Typography
                variant="body2"
                sx={{
                  whiteSpace: 'pre-wrap',
                  mb: 1,
                  lineHeight: 1.45,
                  fontWeight: 500,
                  color: TOOLTIP_TEXT_MAIN,
                }}
              >
                {primary}
              </Typography>
              <Typography
                variant="caption"
                component="div"
                sx={{ color: TOOLTIP_TEXT_MUTED, lineHeight: 1.45 }}
              >
                {planDeleteBlockedHint}
              </Typography>
            </Box>
          ),
          tooltipSurfaceSx: tooltipSurfaceSxBase,
        };
      }
      return { tooltipTitle: primary, tooltipSurfaceSx: undefined };
    }
    return {
      tooltipTitle: (
        <Box
          sx={{
            maxWidth: 300,
            py: 0.35,
            color: TOOLTIP_TEXT_MAIN,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              whiteSpace: 'pre-wrap',
              mb: 1.25,
              lineHeight: 1.45,
              fontWeight: 500,
              color: TOOLTIP_TEXT_MAIN,
            }}
          >
            {primary}
          </Typography>
          <Typography
            component="div"
            variant="caption"
            sx={{
              color: TOOLTIP_TEXT_MUTED,
              mb: 0.65,
              display: 'block',
              letterSpacing: 0.02,
            }}
          >
            Status no plano de ação
          </Typography>
          <Box
            component="span"
            sx={{
              display: 'inline-block',
              px: 1.1,
              py: 0.4,
              borderRadius: 1,
              fontWeight: 700,
              fontSize: '0.75rem',
              lineHeight: 1.35,
              letterSpacing: 0.02,
              color: statusExtras.chipTextColor,
              backgroundColor: statusExtras.chipBackgroundColor,
            }}
          >
            {statusExtras.statusLabel}
          </Box>
          {(
            showPlanDerivedTransformedNote !== undefined
              ? !!statusExtras.showTransformedNote &&
                showPlanDerivedTransformedNote
              : statusExtras.showTransformedNote
          ) ? (
            <Typography
              variant="caption"
              component="div"
              sx={{
                mt: 1.1,
                color: TOOLTIP_TEXT_MUTED,
                lineHeight: 1.45,
              }}
            >
              Recomendação transformada em medida de controle existente.
            </Typography>
          ) : null}
          {planDeleteBlockedHint ? (
            <Typography
              variant="caption"
              component="div"
              sx={{
                mt: 1.1,
                color: TOOLTIP_TEXT_MUTED,
                lineHeight: 1.45,
              }}
            >
              {planDeleteBlockedHint}
            </Typography>
          ) : null}
        </Box>
      ),
      tooltipSurfaceSx: tooltipSurfaceSxBase,
    };
  }, [
    name,
    planDeleteBlockedHint,
    planStatus,
    planTooltipStatus,
    showPlanDerivedTransformedNote,
    tooltip,
  ]);

  if (card)
    return (
      <RiskCatalogueCard
        frameless={frameless}
        compactActions
        collapsedLines={collapsedLines}
        text={name}
        header={
          (typePresentation === 'header' &&
            recTypeVisual?.kind === 'classified') ||
          (typePresentation !== 'footer-icon' &&
            (planTooltipStatus ?? planStatus)) ||
          showMissingTypeWarning ||
          planDeleteBlockedHint ? (
            <>
              {typePresentation === 'header' &&
                recTypeVisual?.kind === 'classified' && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      color: 'text.secondary',
                      fontSize: 10,
                    }}
                  >
                    <RecTypeCategoryIcon
                      recType={recTypeVisual.recType}
                      fontSize={14}
                    />
                    {recTypeVisual.tooltip}
                  </Box>
                )}
              {typePresentation !== 'footer-icon' &&
                (planTooltipStatus ?? planStatus) && (
                  <STooltip title={tooltipTitle}>
                    <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>
                      Plano:{' '}
                      {
                        getPlanStatusTooltipDetails(
                          planTooltipStatus ?? planStatus,
                        )?.statusLabel
                      }
                    </Typography>
                  </STooltip>
                )}
              {showMissingTypeWarning && (
                <Typography sx={{ fontSize: 10, color: 'warning.main' }}>
                  Classificação pendente
                </Typography>
              )}
              {planDeleteBlockedHint && (
                <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>
                  {planDeleteBlockedHint}
                </Typography>
              )}
            </>
          ) : undefined
        }
        actions={
          <>
            {showMissingTypeWarning && onQuickClassifyRecType && (
              <MissingRecTypeClassifyPopover
                onClassify={onQuickClassifyRecType}
                loading={quickClassifyLoading}
                tooltipFallback={missingTypeTooltip}
                onOpenChange={setClassifyPopoverOpen}
              />
            )}
            {handleEdit && (
              <STooltip title="Editar cadastro">
                <SIconButton aria-label="Editar cadastro" onClick={handleEdit}>
                  <EditOutlinedIcon sx={{ fontSize: 16 }} />
                </SIconButton>
              </STooltip>
            )}
            {handleRemove && (
              <STooltip title="Remover vínculo">
                <SIconButton
                  aria-label="Remover vínculo"
                  onClick={handleRemove}
                >
                  <Icon component={SDeleteIcon} sx={{ fontSize: 16 }} />
                </SIconButton>
              </STooltip>
            )}
            {(trailingAction ||
              catalogueOrigin ||
              (typePresentation === 'footer-icon' &&
                (planTooltipStatus ?? planStatus)) ||
              (typePresentation === 'footer-icon' &&
                recTypeVisual?.kind === 'classified')) && (
              <Box
                sx={{
                  ml: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                {typePresentation === 'footer-icon' &&
                  (planTooltipStatus ?? planStatus) && (
                    <STooltip title={tooltipTitle}>
                      <Typography
                        component="span"
                        sx={{ fontSize: 10, color: 'text.secondary' }}
                      >
                        {
                          getPlanStatusTooltipDetails(
                            planTooltipStatus ?? planStatus,
                          )?.statusLabel
                        }
                      </Typography>
                    </STooltip>
                  )}
                {typePresentation === 'footer-icon' &&
                  recTypeVisual?.kind === 'classified' && (
                    <STooltip title={recTypeVisual.tooltip}>
                      <Box
                        component="span"
                        role="img"
                        aria-label={recTypeVisual.tooltip}
                        tabIndex={0}
                        sx={{ display: 'inline-flex', alignItems: 'center' }}
                      >
                        <RecTypeCategoryIcon
                          recType={recTypeVisual.recType}
                          fontSize={14}
                        />
                      </Box>
                    </STooltip>
                  )}
                {trailingAction}
                {catalogueOrigin && (
                  <CatalogueOriginAction {...catalogueOrigin} />
                )}
              </Box>
            )}
          </>
        }
      />
    );

  return (
    <STooltip
      title={tooltipTitle}
      open={classifyPopoverOpen ? false : undefined}
      disableHoverListener={classifyPopoverOpen}
      disableFocusListener={classifyPopoverOpen}
      disableTouchListener={classifyPopoverOpen}
      componentsProps={
        tooltipSurfaceSx
          ? {
              tooltip: {
                sx: tooltipSurfaceSx,
              },
            }
          : undefined
      }
    >
      <SFlex
        sx={{
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: 'gray.400',
          backgroundColor: 'background.paper',
          borderRadius: 1,
          ...(handleEdit ? { cursor: 'pointer' } : {}),
          ...(!handleRemove && !stackActionsOnEnd ? { pl: 5 } : {}),
          ...itemTintSx,
          ...(isExpired ? { borderColor: 'error.main' } : {}),
          ...(showMissingTypeWarning ? { borderColor: 'warning.main' } : {}),
        }}
        mt={4}
        align="center"
        onClick={() => handleEdit?.()}
      >
        {handleRemove && !stackActionsOnEnd && (
          <SIconButton
            sx={{ maxWidth: 10, maxHeight: 10 }}
            onClick={(e) => {
              e.stopPropagation();
              handleRemove();
            }}
          >
            <Icon component={SDeleteIcon} sx={{ fontSize: 14 }} />
          </SIconButton>
        )}
        {handleInfo && (
          <STooltip title={infoTooltip || 'Ver detalhe do CA'}>
            <SIconButton
              sx={{ maxWidth: 10, maxHeight: 10 }}
              onClick={(e) => {
                e.stopPropagation();
                handleInfo();
              }}
            >
              <Icon component={SInfoIcon} sx={{ fontSize: 14 }} />
            </SIconButton>
          </STooltip>
        )}
        {showMissingTypeWarning && onQuickClassifyRecType && (
          <MissingRecTypeClassifyPopover
            onClassify={onQuickClassifyRecType}
            loading={quickClassifyLoading}
            tooltipFallback={missingTypeTooltip}
            onOpenChange={setClassifyPopoverOpen}
          />
        )}
        {showMissingTypeWarning && !onQuickClassifyRecType && (
          <STooltip
            title={
              missingTypeTooltip ||
              'Classifique esta recomendação como Administrativa, Engenharia ou EPI para que ela seja considerada no cálculo da probabilidade residual.'
            }
          >
            <Icon
              component={WarningAmberRoundedIcon}
              sx={{
                fontSize: 15,
                color: 'warning.main',
                flexShrink: 0,
                mr: 0.25,
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </STooltip>
        )}
        <SText
          lineNumber={2}
          variant="body2"
          sx={{
            ...(stackActionsOnEnd ? { flex: 1, minWidth: 0 } : {}),
            ...(isExpired ? { color: 'error.main' } : {}),
          }}
        >
          {name}
        </SText>
        {stackActionsOnEnd && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              gap: 0.25,
              ml: 0.25,
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {recTypeVisual?.kind === 'classified' && (
              <Box title={recTypeVisual.tooltip} sx={{ lineHeight: 0 }}>
                <RecTypeCategoryIcon
                  recType={recTypeVisual.recType}
                  fontSize={14}
                />
              </Box>
            )}
            {trailingAction}
            {handleRemove && (
              <SIconButton
                sx={{ maxWidth: 10, maxHeight: 10, p: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
              >
                <Icon component={SDeleteIcon} sx={{ fontSize: 12 }} />
              </SIconButton>
            )}
          </Box>
        )}
      </SFlex>
    </STooltip>
  );
};
