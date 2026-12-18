import { characterizationGroups } from '../../../../org-panels.model';
import { useGseVisualAssistance } from '../../../GseVisualAssistance/GseVisualAssistance.context';
import React, { FC, useEffect, useMemo } from 'react';

import SFlex from 'components/atoms/SFlex';
import { STagButton } from 'components/atoms/STagButton';
import { useRouter } from 'next/router';
import { selectGhoId } from 'store/reducers/hierarchy/ghoSlice';

import {
  originRiskMap,
  resolveOriginRiskName,
} from 'core/constants/maps/origin-risk';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useQueryGHOAll } from 'core/services/hooks/queries/useQueryGHOAll';
import {
  isOrgMultiWorkspaceMode,
  ORG_MULTI_WORKSPACE_DISABLED_HINT,
} from 'core/utils/org-workspace-query';

import { GhoRow } from '../GhoRow';
import { RiskToolRiskViewProps } from './types';

export const GhoToolView: FC<{ children?: any } & RiskToolRiskViewProps> = ({
  environmentOnly = false,
  environmentWorkspaceId,
  environmentCompanyId = '',
  handleDeleteGHO,
  handleEditGHO,
  handleSelectGHO,
  isDeleteLoading,
  filter,
  handleFilter,
}) => {
  const { data: ghoQuery } = useQueryGHOAll();
  const hierarchyTypeLabels = useHierarchyTypeLabels();
  const assistance = useGseVisualAssistance();
  const manualSelected = useAppSelector(selectGhoId);
  const selectedGhoId = assistance?.active
    ? assistance.selectedGroupId
    : manualSelected;
  const { pathname, query } = useRouter();

  const isOrgHierarquiaContext =
    pathname.includes('/empresas/') && pathname.includes('/hierarquia');
  const tabWorkspaceId = isOrgHierarquiaContext
    ? (query.tabWorkspaceId as string | undefined)
    : undefined;

  const disableNonGseTabs =
    !environmentOnly && isOrgHierarquiaContext && !tabWorkspaceId;

  useEffect(() => {
    if (
      !environmentOnly &&
      isOrgHierarquiaContext &&
      !tabWorkspaceId &&
      filter != null &&
      filter !== HomoTypeEnum.GSE
    ) {
      handleFilter(HomoTypeEnum.GSE);
    }
  }, [
    filter,
    handleFilter,
    isOrgHierarquiaContext,
    tabWorkspaceId,
    environmentOnly,
  ]);

  const ghoOrderedData = useMemo(() => {
    if (assistance?.active) return assistance.rows;
    if (!ghoQuery) return [];
    const source = environmentOnly
      ? characterizationGroups(
          ghoQuery,
          environmentCompanyId,
          environmentWorkspaceId,
        )
      : ghoQuery;
    const ghoFilter = source.map((gho) => {
      if (!gho.type) return gho;
      const name = gho.description.split('(//)')[0];
      const type = gho.description.split('(//)')[1];

      if (gho.type === HomoTypeEnum.ENVIRONMENT && type && originRiskMap[type])
        return {
          ...gho,
          name: `${name} (${resolveOriginRiskName(type, hierarchyTypeLabels)})`,
        };

      return {
        ...gho,
        name,
      };
    });

    if (!environmentOnly && isOrgHierarquiaContext && tabWorkspaceId) {
      return ghoFilter.filter(
        (gho) =>
          gho.workspaceIds?.includes(tabWorkspaceId) ||
          !!gho.workspaces?.some((w) => w.id === tabWorkspaceId),
      );
    }

    return ghoFilter;
  }, [
    ghoQuery,
    isOrgHierarquiaContext,
    tabWorkspaceId,
    assistance,
    environmentOnly,
    environmentCompanyId,
    environmentWorkspaceId,
    hierarchyTypeLabels,
  ]);

  const ghoFilters = useMemo(() => {
    if (assistance?.active) return [HomoTypeEnum.GSE];
    if (!ghoQuery) return [];

    const ghoFilters = Object.values(HomoTypeEnum)
      .map(
        (type) =>
          originRiskMap[type] &&
          !!ghoQuery.find((gho) => gho.type === type) &&
          type,
      )
      .filter((i) => !!i) as HomoTypeEnum[];

    return [HomoTypeEnum.GSE, ...ghoFilters];
  }, [ghoQuery, assistance]);

  return (
    <>
      {!assistance?.active && !environmentOnly && !isOrgHierarquiaContext && (
        <SFlex flexWrap="wrap" align="center" gap={4} mb={5} width="280px">
          {ghoFilters.map((type) => {
            const isGseTab = type === HomoTypeEnum.GSE;
            const tabDisabled = disableNonGseTabs && !isGseTab;
            return (
              <STagButton
                onClick={() => {
                  if (tabDisabled) return;
                  handleFilter(type || null);
                }}
                key={String(type)}
                active={filter === type || (!filter && !type)}
                text={resolveOriginRiskName(type, hierarchyTypeLabels)}
                disabled={tabDisabled}
                tooltipTitle={
                  tabDisabled
                    ? isOrgMultiWorkspaceMode(query)
                      ? ORG_MULTI_WORKSPACE_DISABLED_HINT
                      : 'Selecione um estabelecimento no cabeçalho para listar e vincular elementos caracterizados a este organograma.'
                    : undefined
                }
              />
            );
          })}
        </SFlex>
      )}
      {ghoOrderedData.map((gho, index) => {
        if (
          !assistance?.active &&
          (gho.type || HomoTypeEnum.GSE) !== filter &&
          !selectedGhoId
        )
          return null;

        return (
          <GhoRow
            key={gho.id}
            gho={gho}
            handleEditGHO={
              environmentOnly || !gho.type ? handleEditGHO : undefined
            }
            handleSelectGHO={handleSelectGHO}
            handleDeleteGHO={handleDeleteGHO}
            selectedGhoId={selectedGhoId}
            isDeleteLoading={isDeleteLoading}
            isFirst={index === 0}
          />
        );
      })}
    </>
  );
};

//  <Slide
//     direction="left"
//     in={isGhoOpen || isRiskOpen}
//     mountOnEnter
//     unmountOnExit
//   ></Slide>
