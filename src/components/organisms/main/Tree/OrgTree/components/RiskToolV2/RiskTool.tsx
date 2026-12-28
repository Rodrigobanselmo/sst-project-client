import { RiskExamsProvider } from './RiskExamsContext';
import { parseRiskLinkageView } from 'core/constants/risk-linkage-navigation.constants';
import { HierarchyRiskLevelProvider } from './components/HierarchyRiskLevel';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Box, CircularProgress } from '@mui/material';
import { initialAutomateSubOfficeState } from 'components/organisms/modals/ModalAutomateSubOffice/hooks/useHandleActions';
import { useRouter } from 'next/router';
import { setGhoMultiState } from 'store/reducers/hierarchy/ghoMultiSlice';
import {
  selectGhoId,
  setGhoFilterValues,
  setGhoSearch,
  setGhoSearchSelect,
  setGhoSelectedId,
  setGhoState,
} from 'store/reducers/hierarchy/ghoSlice';
import {
  selectRisk,
  selectRiskAddExpand,
  setRiskAddState,
  setRiskAddToggleExpand,
} from 'store/reducers/hierarchy/riskAddSlice';

import { ModalEnum } from 'core/enums/modal.enums';
import { usePushRoute } from 'core/hooks/actions-push/usePushRoute';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { IGho } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';
import { useMutCreateGho } from 'core/services/hooks/mutations/checklist/gho/useMutCreateGho';
import { useMutDeleteManyRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutDeleteManyRiskData';
import { useMutCopyHomo } from 'core/services/hooks/mutations/manager/useMutCopyHomo';
import { useHierarchyTreeLoad } from '../../hooks/useHierarchyTreeLoad';
import { RiskToolHeader } from './components/RiskToolHeader';
import {
  RiskToolTopButtons,
  RiskToolActions,
} from './components/RiskToolTopButtons';
import { SideSelectViewContent } from './components/SideSelectViewContent';
import { RiskToolByRiskView } from './components/RiskToolViews/RiskToolByRiskView';
import { RiskLinkageToolbar } from './components/RiskLinkageToolbar';
import { RiskToolTopButtonsSelectRisk } from './components/RiskToolTopButtons/SelectRisk';
import { RiskToolRiskView } from './components/RiskToolViews/RiskToolRiskView';
import { RiskToolGSEView } from './components/RiskToolViews/RiskToolGSEView';
import { RiskRowsExpandProvider } from './components/RiskToolViews/RiskToolGSEView/RiskRowsExpandContext';
import { IHierarchyTreeMapObject } from './components/RiskToolViews/RiskToolRiskView/types';
import { RiskToolWideFrame } from './components/RiskToolWideFrame';
import {
  RiskToolWideViewProvider,
  useRiskToolWideViewOptional,
} from './components/RiskToolWideViewContext';
import { useOpenRiskTool } from './hooks/useOpenRiskTool';
import { useRiskToolCopyGhoImportFlow } from './hooks/useRiskToolCopyGhoImportFlow';
import { RiskCatalogDndProvider } from './risk-catalog-dnd/RiskCatalogDndProvider';
import { STBoxStack, STTableContainer } from './RiskTool.styles';
import {
  IViewsDataOption,
  ViewsDataEnum,
} from './utils/view-data-type.constant';
import { normalizeChildrenIds } from './utils/normalizeChildrenIds';
import {
  IViewsRiskOption,
  ViewTypeEnum,
} from './utils/view-risk-type.constant';

export type RiskToolV2Props = {
  riskGroupId: string;
  riskContextCompanyId?: string;
  embedded?: boolean;
  enableViewModes?: boolean;
  lockedViewData?: ViewsDataEnum;
  lockedGhoId?: string;
  lockedGhoName?: string;
  hideViewSwitcher?: boolean;
  hideGhoPicker?: boolean;
  disableEditGho?: boolean;
  showEffectiveRisks?: boolean;
  focusedRiskDataId?: string;
  initialExpandedRiskDataId?: string;
  initializeSelectionFromUrl?: boolean;
};

export const RiskToolV2 = ({
  riskGroupId,
  riskContextCompanyId,
  embedded = false,
  enableViewModes = false,
  lockedViewData,
  lockedGhoId,
  lockedGhoName,
  hideViewSwitcher = false,
  hideGhoPicker = false,
  disableEditGho = false,
  focusedRiskDataId,
  initialExpandedRiskDataId,
  initializeSelectionFromUrl = false,
  showEffectiveRisks = false,
}: RiskToolV2Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { preventDelete, preventDiscardIf } = usePreventAction();
  const {
    gho: ghoQuery,
    hierarchies: hierarchyMap,
    isLoading: isHierarchyTreeLoading,
  } = useHierarchyTreeLoad();
  const { onStackOpenModal } = useModal();
  const dispatch = useAppDispatch();
  const selectedGhoId = useAppSelector(selectGhoId);
  const selectExpanded = useAppSelector(selectRiskAddExpand);
  const addMutation = useMutCreateGho();
  const cleanMutation = useMutDeleteManyRiskData();
  const copyHomoMutation = useMutCopyHomo();
  const riskGroupIdMemo = riskGroupId;
  const { handleCopyGHO, loadingCopy: loadingCopyHomo } =
    useRiskToolCopyGhoImportFlow(riskGroupIdMemo, copyHomoMutation);
  const risk = useAppSelector(selectRisk);
  const { companyId: routerCompanyId } = useGetCompanyId();
  const companyId = riskContextCompanyId || routerCompanyId;
  const { handleAddCharacterization, handleAddEmployees } = usePushRoute();
  const [viewType, setViewType] = useState(ViewTypeEnum.SIMPLE_BY_GROUP);
  const isEdited = useAppSelector((state) => state.riskAdd.isEdited);
  const isSaving = useAppSelector((state) => state.riskAdd.isSaving);

  const router = useRouter();
  const { query, replace, pathname } = router;
  const linkageView = parseRiskLinkageView(query.linkageView);
  const routeViewType =
    linkageView === 'risk'
      ? ViewTypeEnum.SIMPLE_BY_RISK
      : linkageView === 'advanced'
        ? ViewTypeEnum.MULTIPLE
        : ViewTypeEnum.SIMPLE_BY_GROUP;
  const previousLinkageViewType = useRef(routeViewType);
  const allowLinkageNavigation = useRef(false);
  useEffect(() => {
    if (!embedded || !enableViewModes) return;
    const guard = (url: string) => {
      if (allowLinkageNavigation.current) {
        allowLinkageNavigation.current = false;
        return;
      }
      if (!isEdited && !isSaving) return;
      if (!isSaving)
        preventDiscardIf(true, () => {
          allowLinkageNavigation.current = true;
          void router.push(url, undefined, { shallow: true });
        });
      router.events.emit('routeChangeError');
      throw 'routeChange aborted.';
    };
    router.events.on('routeChangeStart', guard);
    return () => router.events.off('routeChangeStart', guard);
  }, [embedded, enableViewModes, isEdited, isSaving, router, preventDiscardIf]);
  useEffect(() => {
    if (!embedded || !enableViewModes) return;
    // Only navigation between linkage pages should discard the selected owner.
    // Other RiskTool mounts share Redux and must not erase an active selection.
    if (previousLinkageViewType.current !== routeViewType) {
      dispatch(setGhoSelectedId(null));
      dispatch(setGhoState({ data: null, hierarchies: [] }));
    }
    previousLinkageViewType.current = routeViewType;
    setViewType(routeViewType);
    dispatch(setRiskAddState({ viewType: routeViewType, isEdited: false }));
    dispatch(setGhoMultiState({ selectedDisabledIds: [], selectedIds: [] }));
    dispatch(setGhoState({ search: '', searchSelect: '', searchRisk: '' }));
    dispatch(setGhoFilterValues({ key: '', values: [] }));
  }, [embedded, enableViewModes, routeViewType, dispatch]);
  const { onOpenSelected } = useOpenRiskTool();

  // Get viewDataType from URL query params or use default
  const viewDataTypeFromUrl = useMemo(() => {
    if (lockedViewData) return lockedViewData;
    const viewDataParam = query.viewData as string;
    if (
      viewDataParam &&
      Object.values(ViewsDataEnum).includes(viewDataParam as ViewsDataEnum)
    ) {
      return viewDataParam as ViewsDataEnum;
    }
    return ViewsDataEnum.HIERARCHY; // default
  }, [query.viewData, lockedViewData]);

  const viewDataType = useAppSelector(
    (state) => state.riskAdd.viewData,
  ) as unknown as ViewsDataEnum;

  const effectiveViewDataType = lockedViewData ?? viewDataType;

  // Get selected GHO ID from URL
  const selectedGhoIdFromUrl = useMemo(() => {
    return (query.ghoId as string) || null;
  }, [query.ghoId]);

  // Track user-initiated selections to avoid URL sync overwriting them
  const userSelectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lockedViewData) return;
    dispatch(setRiskAddState({ viewData: lockedViewData as any }));
  }, [dispatch, lockedViewData]);

  // Sync Redux state with URL on mount and when URL changes
  useEffect(() => {
    if (embedded) return;
    if (lockedViewData && viewDataTypeFromUrl !== viewDataType) {
      dispatch(setRiskAddState({ viewData: viewDataTypeFromUrl as any }));
      return;
    }
    if (viewDataTypeFromUrl !== viewDataType) {
      dispatch(setRiskAddState({ viewData: viewDataTypeFromUrl as any }));
    }
  }, [viewDataTypeFromUrl, dispatch, viewDataType, lockedViewData, embedded]);

  // Sync selected GHO/Hierarchy from URL to Redux (page load, back/forward)
  useEffect(() => {
    if (embedded && !initializeSelectionFromUrl) return;
    if (lockedGhoId) return;
    if (!selectedGhoIdFromUrl) return;
    // Skip if this URL change was triggered by a user selection we just made
    if (userSelectedIdRef.current === selectedGhoIdFromUrl) {
      userSelectedIdRef.current = null;
      return;
    }
    if (selectedGhoIdFromUrl === selectedGhoId) return;
    if (!ghoQuery && !hierarchyMap) return;

    // Try to find in GHO data first (for GSE, CHARACTERIZATION views)
    const gho = ghoQuery?.find((g) => g.id === selectedGhoIdFromUrl);
    if (gho) {
      const hierarchies =
        gho.hierarchyOnHomogeneous?.map((h) => h.hierarchyId) || [];
      dispatch(setGhoState({ data: gho, hierarchies }));
      dispatch(
        setGhoSelectedId({
          ...gho,
          childrenIds: normalizeChildrenIds((gho as any)?.children),
        } as any),
      );
      return;
    }

    // If not found in GHO, try to find in Hierarchy data
    const hierarchy = hierarchyMap?.[selectedGhoIdFromUrl];
    if (hierarchy) {
      dispatch(
        setGhoState({ data: hierarchy as any, hierarchies: [hierarchy.id] }),
      );
      dispatch(
        setGhoSelectedId({
          ...hierarchy,
          childrenIds: normalizeChildrenIds(hierarchy.children) || [],
        } as any),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedGhoIdFromUrl,
    ghoQuery,
    hierarchyMap,
    dispatch,
    initializeSelectionFromUrl,
  ]);

  // Initialize URL with viewData parameter if not present
  useEffect(() => {
    if (embedded || lockedViewData) return;
    if (!query.viewData) {
      const newQuery = { ...query, viewData: viewDataTypeFromUrl };
      replace({ pathname, query: newQuery }, undefined, { shallow: true });
    }
  }, []);

  // Clear search and selected GHO when view type changes
  useEffect(() => {
    dispatch(setGhoSearch(''));
    dispatch(setGhoSearchSelect(''));
  }, [dispatch, viewDataType]);

  useEffect(() => {
    dispatch(
      setRiskAddState({
        isEdited: false,
        viewType:
          embedded && enableViewModes
            ? routeViewType
            : ViewTypeEnum.SIMPLE_BY_GROUP,
      }),
    );
    dispatch(setGhoState({ search: '', searchSelect: '', searchRisk: '' }));
    dispatch(
      setGhoFilterValues({
        key: '',
        values: [],
      }),
    );
  }, [dispatch]);

  const handleAddGHO = async (e: any) => {
    e.stopPropagation();
    if (disableEditGho || hideGhoPicker) return;
    const isGSE = viewDataType == ViewsDataEnum.GSE;
    const isHierarchy = viewDataType == ViewsDataEnum.HIERARCHY;
    const isCharacterization = viewDataType == ViewsDataEnum.CHARACTERIZATION;

    if (isGSE) onStackOpenModal(ModalEnum.GHO_ADD);
    if (isCharacterization) handleAddCharacterization();
    if (isHierarchy) handleAddEmployees();
  };

  const handleEditGHO = (data: IGho | IHierarchyTreeMapObject) => {
    if (disableEditGho) return;
    onStackOpenModal(ModalEnum.GHO_ADD, {
      id: data.id,
      name: data.name,
      description: 'description' in data ? data?.description : '',
      // status: data.status,
    });
  };

  const handleDelete = useCallback(
    (id: string, data?: IGho | IHierarchyTreeMapObject) => {
      if (riskGroupIdMemo && risk)
        preventDelete(
          async () => {
            cleanMutation.mutate({
              // riskFactorGroupDataId: riskGroupIdMemo as string,
              // homogeneousGroupIds: [id],
              // riskIds: [risk.id],
              ids: [id],
            });
          },
          <span>
            <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{data?.name}</p>
            Você tem certeza que deseja remover todos os dados relativo ao fator
            de risco/perigo:{' '}
            <span
              style={{
                fontSize: '0.95rem',
                textDecoration: 'underline',
                fontWeight: 500,
              }}
            >
              {risk.name}
            </span>
          </span>,
        );
    },
    [cleanMutation, preventDelete, riskGroupIdMemo, risk],
  );

  const handleSelectGHO = useCallback(
    (gho: IGho | null, hierarchies: string[]) => {
      if (lockedGhoId) {
        return;
      }
      if (!gho) {
        if (!selectExpanded) dispatch(setRiskAddToggleExpand());
        // Remove ghoId from URL when deselecting
        userSelectedIdRef.current = null;
        if (!embedded) {
          const newQuery = { ...query };
          delete newQuery.ghoId;
          replace({ pathname, query: newQuery }, undefined, { shallow: true });
        }
        return dispatch(setGhoState({ hierarchies: [], data: null }));
      }

      const isSelected = selectedGhoId === gho.id;

      // If already selected, do nothing (keep selection)
      if (isSelected) {
        return;
      }

      const data = {
        hierarchies: hierarchies,
        data: gho,
      };

      // Update Redux first to avoid race condition with URL sync
      if (selectExpanded) dispatch(setRiskAddToggleExpand());
      dispatch(setGhoState(data));

      // Mark this as a user-initiated selection so URL sync skips it
      userSelectedIdRef.current = gho.id;
      // Embedded characterization editor: do not mutate parent page URL
      // (ghoId/viewData churn can blank the inline editor shell).
      if (!embedded) {
        const newQuery = { ...query, ghoId: gho.id };
        replace({ pathname, query: newQuery }, undefined, { shallow: true });
      }
    },
    [
      dispatch,
      selectExpanded,
      selectedGhoId,
      query,
      pathname,
      replace,
      lockedGhoId,
      embedded,
    ],
  );

  const handleChangeView = (option: IViewsRiskOption) => {
    if (!enableViewModes || option.value === viewType || isSaving) return;
    const changeView = () => {
      setViewType(option.value);
      dispatch(setRiskAddState({ viewType: option.value, isEdited: false }));
      dispatch(setGhoMultiState({ selectedDisabledIds: [], selectedIds: [] }));
      dispatch(setGhoState({ search: '', searchSelect: '', searchRisk: '' }));
      dispatch(setGhoFilterValues({ key: '', values: [] }));
    };
    if (!preventDiscardIf(isEdited, changeView)) changeView();
  };

  const handleChangeViewData = (
    option: Omit<IViewsDataOption, 'name' | 'placeholder'>,
  ) => {
    if (hideViewSwitcher || lockedViewData) return;
    if (option.value === ViewsDataEnum.EMPLOYEE) {
      return onStackOpenModal(ModalEnum.AUTOMATE_SUB_OFFICE, {
        callback: (hierarchy) => {
          onOpenSelected({
            ghoId: hierarchy?.id || '',
            ghoName: hierarchy?.name || '',
          });
        },
      } as typeof initialAutomateSubOfficeState);
    }

    // Update URL with new viewData parameter and remove stale ghoId
    userSelectedIdRef.current = null;
    if (!embedded) {
      const newQuery: Record<string, any> = {
        ...query,
        viewData: option.value,
      };
      delete newQuery.ghoId;
      replace({ pathname, query: newQuery }, undefined, { shallow: true });
    }

    dispatch(setGhoMultiState({ selectedDisabledIds: [], selectedIds: [] }));

    dispatch(setGhoSelectedId(null));
    dispatch(
      setRiskAddState({ viewData: option.value as any, isEdited: false }),
    );
    dispatch(setGhoState({ search: '', searchSelect: '', searchRisk: '' }));
    dispatch(
      setGhoFilterValues({
        key: '',
        values: [],
      }),
    );
  };

  const directEntityPicker =
    embedded &&
    enableViewModes &&
    viewType === ViewTypeEnum.SIMPLE_BY_GROUP &&
    !hideViewSwitcher &&
    !hideGhoPicker;
  const chooseEntity = (
    type: ViewsDataEnum,
    entity: IGho | IHierarchy,
    applied?: () => void,
  ) => {
    if (isSaving) return;
    const apply = () => {
      userSelectedIdRef.current = entity.id;
      dispatch(setRiskAddState({ viewData: type as any, isEdited: false }));
      dispatch(setGhoMultiState({ selectedDisabledIds: [], selectedIds: [] }));
      dispatch(setGhoState({ search: '', searchSelect: '', searchRisk: '' }));
      dispatch(setGhoFilterValues({ key: '', values: [] }));
      dispatch(
        setGhoSelectedId({
          ...entity,
          childrenIds: normalizeChildrenIds((entity as any).children),
        } as any),
      );
      dispatch(
        setGhoState({
          data: entity as IGho,
          hierarchies:
            type === ViewsDataEnum.HIERARCHY
              ? [entity.id]
              : (entity as IGho).hierarchyOnHomogeneous?.map(
                  (item) => item.hierarchyId,
                ) || [],
        }),
      );
      if (selectExpanded) dispatch(setRiskAddToggleExpand());
      applied?.();
    };
    if (!preventDiscardIf(isEdited, apply)) apply();
  };
  const addEntity = (type: ViewsDataEnum) => {
    if (disableEditGho || isSaving) return;
    const add = () => {
      if (type === ViewsDataEnum.GSE) onStackOpenModal(ModalEnum.GHO_ADD);
      if (type === ViewsDataEnum.CHARACTERIZATION) handleAddCharacterization();
      if (type === ViewsDataEnum.HIERARCHY) handleAddEmployees();
    };
    if (!preventDiscardIf(isEdited, add)) add();
  };

  return isHierarchyTreeLoading ? (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        minHeight: 280,
        width: '100%',
      }}
    >
      <CircularProgress size={32} />
      <Box
        component="span"
        sx={{ fontSize: 13, color: 'text.secondary', textAlign: 'center' }}
      >
        Carregando vínculos e hierarquia…
      </Box>
    </Box>
  ) : (
    <Box
      sx={
        embedded
          ? {
              height: 'auto',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'visible',
            }
          : undefined
      }
    >
      <HierarchyRiskLevelProvider>
        <RiskExamsProvider><RiskCatalogDndProvider>
          <RiskToolWideViewProvider>
            <RiskToolWideFrame
              selectExpanded={!!selectExpanded}
              fillParent={embedded}
            >
              {!directEntityPicker &&
                !(
                  embedded &&
                  enableViewModes &&
                  viewType === ViewTypeEnum.SIMPLE_BY_RISK
                ) && (
                  <RiskToolTopButtons
                    toolbarCommands={
                      embedded &&
                      enableViewModes &&
                      viewType === ViewTypeEnum.MULTIPLE
                    }
                    enableViewModes={enableViewModes}
                    hideViewModeNavigation={embedded && enableViewModes}
                    onChangeView={handleChangeView}
                    onChangeViewData={handleChangeViewData}
                    viewType={viewType}
                    viewDataType={effectiveViewDataType}
                    handleSelectGHO={handleSelectGHO}
                    riskInit={true}
                    riskGroupId={riskGroupIdMemo}
                    companyId={companyId}
                    hideViewSwitcher={hideViewSwitcher}
                    hideCloseButton={embedded}
                  />
                )}
              <STTableContainer
                sx={{
                  flex: 1,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  ...(embedded
                    ? { overflow: 'visible', flex: '0 0 auto' }
                    : {}),
                }}
              >
                <RiskRowsExpandProvider
                  initialExpandedRowId={
                    focusedRiskDataId || initialExpandedRiskDataId
                  }
                >
                  {!(
                    embedded &&
                    enableViewModes &&
                    viewType === ViewTypeEnum.SIMPLE_BY_RISK
                  ) && (
                    <RiskToolHeader
                      toolbarCommands={
                        embedded &&
                        enableViewModes &&
                        viewType === ViewTypeEnum.MULTIPLE
                      }
                      entityPickerProps={
                        directEntityPicker && companyId
                          ? {
                              companyId,
                              active: effectiveViewDataType,
                              onChoose: chooseEntity,
                              onAdd: addEntity,
                            }
                          : undefined
                      }
                      scrollWithTable={embedded}
                      actions={
                        <RiskToolActions
                          hideRiskSelector={
                            viewType === ViewTypeEnum.MULTIPLE ||
                            (embedded &&
                              enableViewModes &&
                              viewType === ViewTypeEnum.SIMPLE_BY_RISK)
                          }
                          companyId={companyId}
                          riskGroupId={riskGroupIdMemo}
                          viewType={viewType}
                          viewDataType={effectiveViewDataType}
                          enableViewModes={enableViewModes}
                        />
                      }
                      handleCopyGHO={handleCopyGHO}
                      handleSelectGHO={handleSelectGHO}
                      handleEditGHO={handleEditGHO}
                      handleAddGHO={handleAddGHO as any}
                      isAddLoading={addMutation.isLoading}
                      riskInit={true}
                      inputRef={inputRef}
                      viewDataType={effectiveViewDataType}
                      viewType={viewType}
                      ghoQuery={ghoQuery}
                      loadingCopy={loadingCopyHomo}
                      riskGroupId={riskGroupIdMemo}
                      companyId={companyId}
                      hideGhoPicker={
                        hideGhoPicker ||
                        directEntityPicker ||
                        (embedded &&
                          enableViewModes &&
                          viewType === ViewTypeEnum.SIMPLE_BY_RISK)
                      }
                      lockedGhoName={lockedGhoName}
                      disableEditGho={disableEditGho}
                    />
                  )}
                  <RiskToolStackBody
                    viewType={viewType}
                    selectExpanded={!!selectExpanded}
                    riskGroupId={riskGroupIdMemo}
                    showEffectiveRisks={showEffectiveRisks}
                    groupByRiskType={[
                      ViewsDataEnum.CHARACTERIZATION,
                      ViewsDataEnum.GSE,
                    ].includes(effectiveViewDataType)}
                    focusedRiskDataId={focusedRiskDataId}
                    fillParent={embedded}
                  >
                    {viewType === ViewTypeEnum.SIMPLE_BY_RISK &&
                      embedded &&
                      enableViewModes &&
                      (risk?.id ? (
                        <RiskToolByRiskView
                          key={risk.id}
                          risk={risk}
                          riskGroupId={riskGroupIdMemo}
                          viewData="ALL"
                          toolbarActions={
                            <RiskToolTopButtonsSelectRisk
                              toolbarCommand
                              companyId={companyId}
                              riskGroupId={riskGroupIdMemo}
                              viewType={viewType}
                              enableViewModes={enableViewModes}
                            />
                          }
                        />
                      ) : (
                        <Box sx={{ color: 'text.secondary' }}>
                          <RiskLinkageToolbar>
                            <RiskToolTopButtonsSelectRisk
                              toolbarCommand
                              companyId={companyId}
                              riskGroupId={riskGroupIdMemo}
                              viewType={viewType}
                              enableViewModes={enableViewModes}
                            />
                          </RiskLinkageToolbar>
                          <Box sx={{ py: 8 }}>
                            Selecione um fator de risco para visualizar todos os
                            seus vínculos.
                          </Box>
                        </Box>
                      ))}
                    {viewType === ViewTypeEnum.SIMPLE_BY_RISK &&
                      !(embedded && enableViewModes) && (
                        <RiskToolRiskView
                          handleEditGHO={handleEditGHO}
                          handleSelectGHO={handleSelectGHO}
                          handleDeleteGHO={handleDelete}
                          selectedGhoId={selectedGhoId}
                          isDeleteLoading={cleanMutation.isLoading}
                          isRiskOpen
                          viewDataType={effectiveViewDataType}
                          riskGroupId={riskGroupIdMemo}
                        />
                      )}
                    {viewType === ViewTypeEnum.MULTIPLE && (
                      <SideSelectViewContent
                        toolbarCommands={embedded && enableViewModes}
                        viewDataType={effectiveViewDataType}
                        handleSelectGHO={handleSelectGHO}
                        handleEditGHO={handleEditGHO}
                        handleAddGHO={handleAddGHO as any}
                        inputRef={inputRef}
                        ghoQuery={ghoQuery}
                      />
                    )}
                  </RiskToolStackBody>
                </RiskRowsExpandProvider>
              </STTableContainer>
            </RiskToolWideFrame>
          </RiskToolWideViewProvider>
        </RiskCatalogDndProvider></RiskExamsProvider>
      </HierarchyRiskLevelProvider>
    </Box>
  );
};

function RiskToolStackBody({
  groupByRiskType = false,
  viewType,
  selectExpanded,
  riskGroupId,
  showEffectiveRisks,
  focusedRiskDataId,
  fillParent = false,
  children,
}: {
  groupByRiskType?: boolean;
  viewType: ViewTypeEnum;
  selectExpanded: boolean;
  riskGroupId: string;
  showEffectiveRisks: boolean;
  focusedRiskDataId?: string;
  fillParent?: boolean;
  children?: React.ReactNode;
}) {
  const wideView = !!useRiskToolWideViewOptional()?.wideView;

  return (
    <STBoxStack
      expanded={selectExpanded ? 1 : 0}
      risk_init={1}
      viewType={viewType}
      wide={wideView ? 1 : 0}
      sx={
        fillParent && !wideView
          ? {
              flex: '0 0 auto',
              minHeight: 0,
              height: 'auto',
              maxHeight: 'none',
              overflow: 'visible',
            }
          : undefined
      }
    >
      {children}
      {viewType === ViewTypeEnum.SIMPLE_BY_GROUP && (
        <RiskToolGSEView
          groupByRiskType={groupByRiskType && !focusedRiskDataId}
          riskGroupId={riskGroupId}
          showEffectiveRisks={showEffectiveRisks}
          focusedRiskDataId={focusedRiskDataId}
        />
      )}
    </STBoxStack>
  );
}
