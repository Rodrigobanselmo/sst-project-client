import { riskTypeGlassForKeySx } from 'components/atoms/STagRisk/risk-type-glass.styles';

import React, { useEffect, useMemo } from 'react';

import { Box, CircularProgress } from '@mui/material';
import SText from 'components/atoms/SText';
import { RiskLinkageAiProvider } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/RiskLinkageAiProvider';
import { RiskToolV2 } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/RiskTool';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/view-data-type.constant';
import { getCurrentRiskGroupId } from 'components/organisms/modals/ModalAddCharacterization/utils/get-current-risk-group-id.util';
import { useRouter } from 'next/router';
import {
  setGhoSelectedId,
  setGhoState,
} from 'store/reducers/hierarchy/ghoSlice';
import { setRiskAddState } from 'store/reducers/hierarchy/riskAddSlice';

import { parseRiskLinkageView } from 'core/constants/risk-linkage-navigation.constants';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useQueryRiskGroupData } from 'core/services/hooks/queries/useQueryRiskGroupData';

const LINKAGE_DESCRIPTIONS = {
  entity:
    'Selecione uma entidade para consultar e gerenciar seus fatores de risco.',
  risk: 'Selecione um fator de risco para consultar seus vínculos em todas as origens.',
  advanced: 'Gerencie vínculos entre fatores de risco e múltiplas entidades.',
};

const VIEWS_DATA_VALUES = new Set<string>(Object.values(ViewsDataEnum));

/**
 * Characterization sub-tab: transversal RiskTool for linking risks by entity
 * (GSE / Environments / Hierarchy) without opening an Ambiente or GSE editor.
 */
export const RiskToolByEntityTabContent = () => {
  const dispatch = useAppDispatch();
  const { query } = useRouter();
  const { companyId } = useGetCompanyId();
  const { data: riskGroupData, isLoading: isLoadingRiskGroup } =
    useQueryRiskGroupData(companyId || undefined);

  const riskGroupId = useMemo(
    () =>
      typeof query.riskGroupId === 'string' &&
      riskGroupData?.some((group) => group.id === query.riskGroupId)
        ? query.riskGroupId
        : getCurrentRiskGroupId(riskGroupData),
    [riskGroupData, query.riskGroupId],
  );

  useEffect(() => {
    // Default de entrada: GSE (conceito clássico de vínculo por exposição).
    // Se a URL já trouxer viewData explícito e válido, preservar.
    const viewDataParam = query.viewData;
    const fromUrl =
      typeof viewDataParam === 'string' && VIEWS_DATA_VALUES.has(viewDataParam)
        ? (viewDataParam as ViewsDataEnum)
        : null;

    dispatch(
      setRiskAddState({
        viewData: (fromUrl ?? ViewsDataEnum.GSE) as any,
        isEdited: false,
      }),
    );

    return () => {
      // Isolate Redux selection so contextual Ambientes/GSE embeds start clean.
      dispatch(setGhoSelectedId(null));
      dispatch(
        setGhoState({
          data: null,
          hierarchies: [],
          search: '',
          searchSelect: '',
          searchRisk: '',
        }),
      );
    };
  }, [dispatch, query.viewData]);

  if (isLoadingRiskGroup) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 280,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!riskGroupId) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 280,
          px: 2,
        }}
      >
        <SText variant="body1" textAlign="center">
          Nenhum grupo de risco encontrado.
        </SText>
      </Box>
    );
  }

  return (
    <Box
      sx={(theme) => ({
        ...Object.fromEntries(
          Object.keys(theme.palette.risk).map((key) => [
            `& [data-risk-type-color="risk.${key}"]`,
            {
              ...riskTypeGlassForKeySx(theme, `risk.${key}`),
              borderRadius: '999px',
              fontWeight: 600,
            },
          ]),
        ),
        display: 'flex',
        flexDirection: 'column',
        height: 'auto',
        minHeight: 420,
        overflow: 'visible',
      })}
    >
      <Box sx={{ px: 1, pt: 1, pb: 1.5, flexShrink: 0 }}>
        <SText color="text.secondary" fontSize={13}>
          {LINKAGE_DESCRIPTIONS[parseRiskLinkageView(query.linkageView)]}
        </SText>
      </Box>
      <Box sx={{ minHeight: 0, overflow: 'visible' }}>
        <RiskLinkageAiProvider
          companyId={companyId || ''}
          riskGroupId={riskGroupId}
        >
          <RiskToolV2
            riskGroupId={riskGroupId}
            riskContextCompanyId={companyId || undefined}
            embedded
            enableViewModes
            initializeSelectionFromUrl
            initialExpandedRiskDataId={
              typeof query.riskDataId === 'string'
                ? query.riskDataId
                : undefined
            }
          />
        </RiskLinkageAiProvider>
      </Box>
    </Box>
  );
};
