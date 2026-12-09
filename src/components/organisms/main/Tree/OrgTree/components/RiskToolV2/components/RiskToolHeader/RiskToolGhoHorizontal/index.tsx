import { useRiskTableStickyTop } from '@v2/pages/companies/risks/useRiskTableStickyTop';

import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Box, Icon } from '@mui/material';
import { useRouter } from 'next/router';
import { useSnackbar } from 'notistack';
import { SButton } from 'components/atoms/SButton';
import SFlex from 'components/atoms/SFlex';
import { SEndButton } from 'components/atoms/SIconButton/SEndButton';
import { SInput } from 'components/atoms/SInput';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';
import { GhoSelect } from 'components/organisms/tagSelects/GhoSelect';
import { IGHOTypeSelectProps } from 'components/organisms/tagSelects/GhoSelect/types';
import { HierarchySelect } from 'components/organisms/tagSelects/HierarchySelect';
import { IHierarchyTypeSelectProps } from 'components/organisms/tagSelects/HierarchySelect/types';
import {
  setGhoSearchRisk,
  setGhoSelectedId,
} from 'store/reducers/hierarchy/ghoSlice';

import { SCopyIcon } from 'assets/icons/SCopyIcon';
import {
  riskEditorSearchSx,
  riskEditorActionSx as tableUtilityPillSx,
} from 'configs/theme/risk-editor-action';

import {
  isSupportedHierarchyType,
  resolveHierarchyTypeLabel,
} from 'core/constants/maps/hierarchy-type-labels';
import { originRiskMap } from 'core/constants/maps/origin-risk';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { IdsEnum } from 'core/enums/ids.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import {
  useMutApplyCurrentRiskMatrix,
  useMutApplyCurrentRiskMatrixToGse,
} from 'core/services/hooks/mutations/checklist/riskData/useMutApplyCurrentRiskMatrix';
import { useMutSyncDerivedMeasuresFromPlan } from 'core/services/hooks/mutations/checklist/riskData/useMutSyncDerivedMeasuresFromPlan';
import { queryClient } from 'core/services/queryClient';
import { useHorizontalScroll } from 'core/hooks/useHorizontalScroll';
import { IGho } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';

import { ITypeSelectProps } from '../../../../Selects/TypeSelect/types';
import { useListHierarchy } from '../../../hooks/useListHierarchy';
import {
  ViewsDataEnum,
  viewsDataOptionsConstant,
} from '../../../utils/view-data-type.constant';
import { IHierarchyTreeMapObject } from '../../RiskToolViews/RiskToolRiskView/types';
import { SideInput } from '../../SIdeInput';
import { RiskToolColumns } from '../RiskToolColumns';
import { normalizeChildrenIds } from '../../../utils/normalizeChildrenIds';
import { useRiskRowsExpandOptional } from '../../RiskToolViews/RiskToolGSEView/RiskRowsExpandContext';
import { useRiskToolWideViewOptional } from '../../RiskToolWideViewContext';
import { SideSelectViewContentProps } from './types';

export const getFilter = ({
  viewDataType,
}: {
  viewDataType: ViewsDataEnum;
}) => {
  const isHierarchy = viewDataType == ViewsDataEnum.HIERARCHY;

  if (isHierarchy) return undefined;

  const filterOptions = [] as any;
  const defaultValue = [] as any;

  // CHARACTERIZATION now includes both ENVIRONMENT and WORKSTATION filters
  if (viewDataType == ViewsDataEnum.CHARACTERIZATION) {
    defaultValue.push(HomoTypeEnum.ENVIRONMENT);
    filterOptions.push(
      HomoTypeEnum.ENVIRONMENT,
      HomoTypeEnum.ACTIVITIES,
      HomoTypeEnum.EQUIPMENT,
      HomoTypeEnum.WORKSTATION,
    );
  }

  if (viewDataType == ViewsDataEnum.GSE) filterOptions.push(HomoTypeEnum.GSE);

  return { filterOptions, defaultFilter: defaultValue[0] };
};

export const getSelectedHierarchy = ({
  viewDataType,
  selected,
  typeLabels,
}: {
  viewDataType: ViewsDataEnum;
  selected: IGho | IHierarchy | IHierarchyTreeMapObject | null;
  typeLabels?: Partial<Record<HierarchyEnum, string>> | null;
}) => {
  if (selected && 'description' in selected && selected.description) {
    const splitValues = String(selected.description).split('(//)');
    if (splitValues[1]) {
      return {
        name: splitValues[0],
        id: selected?.id,
        type: originRiskMap[splitValues[1] as any]?.name || '',
      };
    }
  }

  if (viewDataType == ViewsDataEnum.HIERARCHY) {
    const selectedType = (selected as any)?.type;
    return {
      name: selected?.name,
      id: selected?.id,
      type: isSupportedHierarchyType(selectedType)
        ? resolveHierarchyTypeLabel(selectedType, typeLabels)
        : '',
    };
  }

  return { name: selected?.name, id: selected?.id };
};

export const GhoOrHierarchySelect = ({
  isHierarchy,
  ...props
}: IGHOTypeSelectProps &
  IHierarchyTypeSelectProps & {
    isHierarchy?: boolean;
    multiple?: boolean;
  }) => {
  if (isHierarchy)
    return <HierarchySelect defaultFilter={HierarchyEnum.SECTOR} {...props} />;
  return <GhoSelect {...props} />;
};

export const RiskToolGhoHorizontal: FC<
  { children?: any } & SideSelectViewContentProps
> = ({
  scrollWithTable = false,
  actions,
  handleAddGHO,
  ghoQuery,
  handleSelectGHO,
  handleEditGHO,
  handleCopyGHO,
  inputRef,
  viewType,
  viewDataType,
  loadingCopy,
  companyId,
  riskGroupId,
  hideGhoPicker = false,
  disableEditGho = false,
}) => {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((state) => state.gho.selected);
  const typeLabels = useHierarchyTypeLabels();
  const { query } = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const syncPlanMutation = useMutSyncDerivedMeasuresFromPlan();
  const applyMatrixMutation = useMutApplyCurrentRiskMatrix();
  const applyMatrixToGseMutation = useMutApplyCurrentRiskMatrixToGse();
  const { companyId: userCompanyId } = useGetCompanyId(true);
  const { workspaceId: tabWorkspaceId } = useTabWorkspaceId();
  const expandCtx = useRiskRowsExpandOptional();
  const columnsRef = useRef<HTMLDivElement>(null);
  const stickyTop = useRiskTableStickyTop(
    columnsRef,
    `${selected?.id}:${!!expandCtx?.allCollapsed}`,
  );
  const wideCtx = useRiskToolWideViewOptional();

  /**
   * When a establishment is selected in the company flow, filter GHO/hierarchy
   * lists to that workspace. If absent, keep company-wide listing (legacy).
   */
  const listFilterWorkspaceId = tabWorkspaceId || undefined;

  const planWorkspaceId = useMemo(() => {
    if (tabWorkspaceId) return tabWorkspaceId;
    const fromQuery = query.workspaceId as string | undefined;
    if (fromQuery) return fromQuery;
    if (!selected?.id) return undefined;
    const parts = String(selected.id).split('//');
    return parts.length >= 2 ? parts[1] : undefined;
  }, [tabWorkspaceId, query.workspaceId, selected?.id]);

  const homoIdForRefetch = useMemo(
    () => String(selected?.id || '').split('//')[0],
    [selected?.id],
  );

  const handleSyncWithPlan = useCallback(async () => {
    if (!planWorkspaceId) {
      enqueueSnackbar(
        'Selecione um estabelecimento (workspace) para sincronizar.',
        { variant: 'warning' },
      );
      return;
    }
    await syncPlanMutation.mutateAsync({
      riskFactorGroupDataId: String(riskGroupId),
      workspaceId: planWorkspaceId,
      ...(companyId ? { companyId: String(companyId) } : {}),
    });
    await queryClient.refetchQueries([
      QueryEnum.RISK_DATA,
      userCompanyId,
      riskGroupId,
      homoIdForRefetch,
      planWorkspaceId,
    ]);
  }, [
    planWorkspaceId,
    riskGroupId,
    companyId,
    userCompanyId,
    homoIdForRefetch,
    syncPlanMutation,
    enqueueSnackbar,
  ]);

  const handleApplyCurrentRiskMatrix = useCallback(async () => {
    if (!selected?.id || !riskGroupId) {
      enqueueSnackbar('Selecione a origem para aplicar a matriz de risco.', {
        variant: 'warning',
      });
      return;
    }

    const isGse = viewDataType === ViewsDataEnum.GSE;
    const isCharacterization = viewDataType === ViewsDataEnum.CHARACTERIZATION;

    if (!isGse && !isCharacterization) {
      enqueueSnackbar(
        'Aplicar matriz de risco não está disponível neste contexto.',
        { variant: 'warning' },
      );
      return;
    }

    if (isGse && !planWorkspaceId) {
      enqueueSnackbar(
        'Selecione um estabelecimento (workspace) para aplicar a matriz neste GSE.',
        { variant: 'warning' },
      );
      return;
    }

    const contextLabel = isGse ? 'este GSE' : 'esta caracterização';
    const confirmed = window.confirm(
      'Aplicar a matriz de risco publicada vinculada a este estabelecimento?\n\n' +
        `Os riscos qualitativos próprios de ${contextLabel} serão reavaliados com a metodologia vigente (S × P). ` +
        (isGse
          ? 'Riscos herdados de outras origens (ex.: Caracterização) não serão alterados. '
          : '') +
        'Riscos quantitativos não serão alterados. Esta ação é explícita e registrada na auditoria.',
    );
    if (!confirmed) return;

    if (isGse) {
      await applyMatrixToGseMutation.mutateAsync({
        riskFactorGroupDataId: String(riskGroupId),
        homogeneousGroupId: homoIdForRefetch,
        workspaceId: String(planWorkspaceId),
        ...(companyId ? { companyId: String(companyId) } : {}),
      });
    } else {
      await applyMatrixMutation.mutateAsync({
        riskFactorGroupDataId: String(riskGroupId),
        homogeneousGroupId: homoIdForRefetch,
        ...(companyId ? { companyId: String(companyId) } : {}),
      });
    }

    await queryClient.refetchQueries([
      QueryEnum.RISK_DATA,
      userCompanyId,
      riskGroupId,
      homoIdForRefetch,
      planWorkspaceId,
    ]);
  }, [
    selected?.id,
    riskGroupId,
    homoIdForRefetch,
    companyId,
    userCompanyId,
    viewDataType,
    planWorkspaceId,
    applyMatrixMutation,
    applyMatrixToGseMutation,
    enqueueSnackbar,
  ]);

  /** Disponível em todos os modos do RiskTool V2 (Vínculo, Elementos, GSE…). */
  const showSyncPlanButton = true;
  /**
   * Ação explícita 1C:
   * - Characterization (Elementos / Editar Caracterização)
   * - GSE (Editar GSE / Vínculo por GSE)
   * Hierarquia e Funcionário: bloqueados (ver diagnóstico).
   */
  const showApplyMatrixButton =
    (viewDataType === ViewsDataEnum.CHARACTERIZATION ||
      viewDataType === ViewsDataEnum.GSE) &&
    Boolean(selected);

  useEffect(() => {
    if (hideGhoPicker) return;
    if (!selected) {
      const listItem = document.getElementById(
        IdsEnum.INPUT_MENU_SEARCH_GHO_HIERARCHY,
      );
      listItem?.click();
    }
  }, [viewDataType, selected, hideGhoPicker]);

  const handleSelect = useCallback(
    (data: IGho | IHierarchyTreeMapObject | IHierarchy) => {
      const childrenIds = normalizeChildrenIds((data as any)?.children);

      dispatch(
        setGhoSelectedId({
          ...data,
          childrenIds,
        } as any),
      );

      if (handleSelectGHO) {
        if (viewDataType === ViewsDataEnum.HIERARCHY) {
          handleSelectGHO(data as any, [(data as IHierarchy).id]);
        } else {
          const hierarchies =
            (data as IGho).hierarchyOnHomogeneous?.map((h) => h.hierarchyId) ||
            [];
          handleSelectGHO(data as IGho, hierarchies);
        }
      }

      if (inputRef && inputRef.current) inputRef.current.value = '';
    },
    [inputRef, dispatch, handleSelectGHO, viewDataType],
  );

  const { name, type } = getSelectedHierarchy({
    selected,
    viewDataType,
    typeLabels,
  });
  const isHierarchy = viewDataType == ViewsDataEnum.HIERARCHY;

  const [toolsExpanded, setToolsExpanded] = useState(false);
  const riskActions = React.isValidElement(actions)
    ? React.cloneElement(
        actions as React.ReactElement<{
          importAction?: React.ReactNode;
        }>,
        {
          importAction: (
            <SButton
              onClick={() => {
                selected && handleCopyGHO(selected);
              }}
              loading={loadingCopy}
              disabled={!selected}
              variant="outlined"
              sx={{
                ...tableUtilityPillSx,
                minWidth: 'auto',
                height: 30,
              }}
            >
              <SText sx={{ mr: 5 }}>Importar riscos</SText>
              <Icon component={SCopyIcon} sx={{ fontSize: '1.2rem' }} />
            </SButton>
          ),
        },
      )
    : actions;

  return (
    <>
      <SFlex>
        <SFlex
          justifyContent="space-between"
          flex={1}
          align="center"
          flexWrap="wrap"
          gap={2}
        >
          {!hideGhoPicker && (
            <GhoOrHierarchySelect
              isHierarchy={isHierarchy}
              tooltipText={(textField) => textField}
              text={name || ''}
              large
              icon={null}
              maxWidth={'auto'}
              handleSelect={(hierarchy: IHierarchy | IGho) => {
                handleSelect(hierarchy);
              }}
              allFilters
              companyId={companyId || ''}
              workspaceId={listFilterWorkspaceId}
              renderButton={({ onClick, text }) => {
                return (
                  <Box
                    minWidth={285}
                    maxWidth={800}
                    width={
                      text?.length ? Math.max(text.length * 15, 285) : undefined
                    }
                  >
                    <SInput
                      id={IdsEnum.INPUT_MENU_SEARCH_GHO_HIERARCHY}
                      onClick={onClick}
                      placeholder={
                        viewsDataOptionsConstant[viewDataType]?.placeholder ||
                        'pesquisar...'
                      }
                      variant="outlined"
                      subVariant="standard"
                      sx={riskEditorSearchSx}
                      fullWidth
                      value={text}
                      startAdornment={type || ''}
                      size="small"
                      endAdornment={
                        <>
                          {handleAddGHO && (
                            <STooltip withWrapper title={'Adicionar'}>
                              <SEndButton
                                bg={'tag.add'}
                                onClick={(e) => (handleAddGHO as any)(e)} //handleAddGHO()
                              />
                            </STooltip>
                          )}
                        </>
                      }
                    />
                  </Box>
                );
              }}
              active={false}
              bg={'background.paper'}
              {...(getFilter({ viewDataType }) as any)}
            />
          )}
        </SFlex>
      </SFlex>
      <RiskEditorSection
        borderlessCollapsed
          title="Ferramentas dos fatores de risco"
        description="Pesquisa, inclusão de riscos, análises com IA e opções de visualização"
        expanded={toolsExpanded}
        onExpandedChange={setToolsExpanded}
        toolbarInline={!toolsExpanded}
        toolbar={!toolsExpanded ? riskActions : undefined}
      >
        <SFlex align="center" flexWrap="wrap" gap={4}>
          {selected && (
            <Box
              sx={{
                minWidth: 220,
                maxWidth: 400,
                flex: '1 1 220px',
              }}
            >
              <SideInput
                onSearch={(value) => dispatch(setGhoSearchRisk(value))}
                handleSelectGHO={handleSelectGHO}
                handleEditGHO={disableEditGho ? () => undefined : handleEditGHO}
                placeholder="Pesquisar por risco"
                {...{
                  subVariant: 'standard' as const,
                  startAdornment: (
                    <SearchRoundedIcon
                      sx={{ fontSize: 19, color: 'text.secondary' }}
                    />
                  ),
                  inputProps: { 'aria-label': 'Pesquisar por risco' },
                  sx: {
                    '&&': { width: '100%' },
                    '&&&& .MuiOutlinedInput-root': {
                      borderRadius: '999px',
                      height: 38,
                      backgroundColor: 'background.paper',
                      boxShadow: 'none',
                      WebkitBoxShadow: 'none',
                      fontSize: 13,
                    },
                    '&&&& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'divider',
                    },
                    '&&&& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline':
                      {
                        borderColor: 'text.secondary',
                      },
                    '&&&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
                      {
                        borderColor: 'primary.main',
                      },
                  },
                }}
              />
            </Box>
          )}
        </SFlex>
        <SFlex align="center" flexWrap="wrap" gap={4} sx={{ mt: 6 }}>
          {showSyncPlanButton && (
            <SButton
              variant="outlined"
              sx={{ ...tableUtilityPillSx, minWidth: 'auto', height: 30 }}
              disabled={
                syncPlanMutation.isLoading ||
                !planWorkspaceId ||
                !riskGroupId ||
                !selected
              }
              onClick={() => void handleSyncWithPlan()}
            >
              <SText sx={{ mr: 5 }}>
                {syncPlanMutation.isLoading
                  ? 'Sincronizando…'
                  : 'Sincronizar com o plano'}
              </SText>
            </SButton>
          )}
          {showApplyMatrixButton && (
            <SButton
              variant="outlined"
              sx={{ ...tableUtilityPillSx, minWidth: 'auto', height: 30 }}
              disabled={
                applyMatrixMutation.isLoading ||
                applyMatrixToGseMutation.isLoading ||
                !riskGroupId ||
                !homoIdForRefetch ||
                (viewDataType === ViewsDataEnum.GSE && !planWorkspaceId)
              }
              onClick={() => void handleApplyCurrentRiskMatrix()}
            >
              <SText sx={{ mr: 5 }}>
                {applyMatrixMutation.isLoading ||
                applyMatrixToGseMutation.isLoading
                  ? 'Aplicando matriz…'
                  : 'Aplicar matriz de risco'}
              </SText>
            </SButton>
          )}
          {selected && expandCtx?.hasRows && (
            <SButton
              variant="outlined"
              sx={{ ...tableUtilityPillSx, height: 30 }}
              onClick={() =>
                expandCtx.allExpanded
                  ? expandCtx.collapseAll()
                  : expandCtx.expandAll()
              }
            >
              <SText sx={{ mr: 5 }}>
                {expandCtx.allExpanded ? 'Recolher todos' : 'Expandir todos'}
              </SText>
            </SButton>
          )}
          {wideCtx && (
            <STooltip
              title={
                wideCtx.wideView
                  ? 'Sair da visualização ampla'
                  : 'Visualização ampla'
              }
            >
              <SButton
                variant="outlined"
                sx={{
                  ...tableUtilityPillSx,
                  minWidth: 'auto',
                  height: 30,
                  ...(wideCtx.wideView
                    ? {
                        '&&': {
                          backgroundColor: 'primary.identityBackground',
                          color: 'primary.identityOn',
                          borderColor: 'primary.border',
                        },
                        '&:hover': {
                          backgroundColor: 'primary.identityBackgroundHover',
                          color: 'primary.identityOn',
                          borderColor: 'primary.border',
                        },
                        '&&:hover': {
                          backgroundColor: 'primary.identityBackgroundHover',
                          color: 'primary.identityOn',
                          borderColor: 'primary.border',
                        },
                      }
                    : {}),
                }}
                onClick={() => wideCtx.toggleWideView()}
              >
                <SText
                  color={wideCtx.wideView ? 'common.black' : 'inherit'}
                  sx={{ mr: 5 }}
                >
                  {wideCtx.wideView
                    ? 'Sair da visualização ampla'
                    : 'Visualização ampla'}
                </SText>
              </SButton>
            </STooltip>
          )}

          {toolsExpanded && riskActions}
        </SFlex>
      </RiskEditorSection>

      {selected && !expandCtx?.allCollapsed && (
        <Box
          ref={columnsRef}
          mb={0}
          mt={4}
          sx={
            scrollWithTable
              ? {
                  position: 'sticky',
                  top: stickyTop,
                  zIndex: 10,
                  bgcolor: 'background.default',
                  flexShrink: 0,
                }
              : undefined
          }
        >
          <RiskToolColumns viewType={viewType} />
        </Box>
      )}
    </>
  );
};
