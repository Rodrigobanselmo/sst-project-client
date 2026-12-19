/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Box, Divider, Icon } from '@mui/material';
import { useRouter } from 'next/router';
import { useSnackbar } from 'notistack';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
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
  isSupportedHierarchyType,
  resolveHierarchyTypeLabel,
} from 'core/constants/maps/hierarchy-type-labels';
import { resolveOriginRiskName } from 'core/constants/maps/origin-risk';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { IdsEnum } from 'core/enums/ids.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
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

  if (viewDataType == ViewsDataEnum.ENVIRONMENT) {
    defaultValue.push(HomoTypeEnum.ENVIRONMENT);
    filterOptions.push(HomoTypeEnum.ENVIRONMENT);
  }

  if (viewDataType == ViewsDataEnum.CHARACTERIZATION) {
    defaultValue.push(HomoTypeEnum.ACTIVITIES);
    filterOptions.push(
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
    const splitValues = selected.description.split('(//)');
    if (splitValues[1]) {
      return {
        name: splitValues[0],
        id: selected?.id,
        type: resolveOriginRiskName(splitValues[1], typeLabels),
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
  if (isHierarchy) return <HierarchySelect {...props} />;
  return <GhoSelect {...props} />;
};

export const RiskToolGhoHorizontal: FC<
  { children?: any } & SideSelectViewContentProps
> = ({
  handleAddGHO,
  ghoQuery,
  handleSelectGHO,
  handleEditGHO,
  handleCopyGHO,
  inputRef,
  viewType,
  viewDataType,
  loadingCopy,
  riskGroupId,
  syncTargetCompanyId,
}) => {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((state) => state.gho.selected);
  const typeLabels = useHierarchyTypeLabels();
  const [awaitLoad, setAwaitLoad] = useState(true);
  const { query } = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const syncPlanMutation = useMutSyncDerivedMeasuresFromPlan();
  const { companyId: userCompanyId } = useGetCompanyId(true);
  const { workspaceId: tabWorkspaceId } = useTabWorkspaceId();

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
      ...(syncTargetCompanyId
        ? { companyId: String(syncTargetCompanyId) }
        : {}),
    });
    await queryClient.refetchQueries([
      QueryEnum.RISK_DATA,
      userCompanyId,
      riskGroupId,
      homoIdForRefetch,
    ]);
  }, [
    enqueueSnackbar,
    homoIdForRefetch,
    planWorkspaceId,
    riskGroupId,
    syncPlanMutation,
    syncTargetCompanyId,
    userCompanyId,
  ]);

  const showSyncPlanButton =
    viewDataType === ViewsDataEnum.CHARACTERIZATION ||
    viewDataType === ViewsDataEnum.ENVIRONMENT;

  useEffect(() => {
    setTimeout(() => {
      setAwaitLoad(false);
    }, 1500);
  }, []);

  useEffect(() => {
    if (!awaitLoad && !selected) {
      const listItem = document.getElementById(
        IdsEnum.INPUT_MENU_SEARCH_GHO_HIERARCHY,
      );
      listItem?.click();
    }
  }, [awaitLoad, viewDataType, selected]);

  const handleSelect = useCallback(
    (data: IGho | IHierarchyTreeMapObject | IHierarchy) => {
      dispatch(
        setGhoSelectedId({
          childrenIds: (data as any)?.children?.map((i: any) => i?.id),
          ...data,
        } as any),
      );
      if (inputRef && inputRef.current) inputRef.current.value = '';
    },
    [inputRef, dispatch],
  );

  const { name, type } = getSelectedHierarchy({
    selected,
    viewDataType,
    typeLabels,
  });
  const isHierarchy = viewDataType == ViewsDataEnum.HIERARCHY;

  return (
    <>
      <SToolbarBar sx={{ width: '100%' }}>
        <SFlex justifyContent="space-between" flex={1}>
          {!awaitLoad && (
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
              companyId={''}
              workspaceId={listFilterWorkspaceId}
              renderButton={({ onClick, text }) => {
                return (
                  <Box
                    minWidth={285}
                    maxWidth={800}
                    width={
                      text.length ? Math.max(text.length * 15, 285) : undefined
                    }
                  >
                    <SInput
                      id={IdsEnum.INPUT_MENU_SEARCH_GHO_HIERARCHY}
                      onClick={onClick}
                      placeholder={
                        viewsDataOptionsConstant[viewDataType].placeholder
                      }
                      subVariant="search"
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
          {showSyncPlanButton && (
            <SActionButton
              sx={{ height: 30 }}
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
                  : 'Sincronizar com plano'}
              </SText>
            </SActionButton>
          )}
          <SActionButton
            onClick={() => {
              selected && handleCopyGHO(selected);
            }}
            loading={loadingCopy}
            disabled={!selected}
            sx={{ height: 30 }}
          >
            <SText sx={{ mr: 5 }}>Importar riscos</SText>
            <Icon component={SCopyIcon} sx={{ fontSize: '1.2rem' }} />
          </SActionButton>
        </SFlex>
      </SToolbarBar>
      <Divider sx={{ mt: 8, mb: 8 }} />

      {selected && (
        <SToolbarBar sx={{ width: '100%', mt: 4 }}>
          <SideInput
            onSearch={(value) => dispatch(setGhoSearchRisk(value))}
            handleSelectGHO={handleSelectGHO}
            handleEditGHO={handleEditGHO}
            placeholder="Pesquisar por risco"
          />
          <RiskToolColumns viewType={viewType} />
        </SToolbarBar>
      )}
    </>
  );
};
