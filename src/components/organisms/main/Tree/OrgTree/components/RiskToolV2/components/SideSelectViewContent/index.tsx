import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { RiskLinkageToolbar } from '../RiskLinkageToolbar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import SwapHorizOutlined from '@mui/icons-material/SwapHorizOutlined';
import RemoveDoneOutlined from '@mui/icons-material/RemoveDoneOutlined';
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined';
import AddOutlined from '@mui/icons-material/AddOutlined';
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  riskEditorActionSx,
  riskEditorPrimaryActionSx,
  riskEditorSearchSx,
} from 'configs/theme/risk-editor-action';
import React, { FC, useCallback, useMemo, useRef, useState } from 'react';
import { useStore } from 'react-redux';

import { Box, ButtonBase, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SText from 'components/atoms/SText';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { characterizationMap } from 'core/constants/maps/characterization.map';
import SFlex from 'components/atoms/SFlex';
import { STagButton } from 'components/atoms/STagButton';
import { HierarchySelect } from 'components/organisms/tagSelects/HierarchySelect';
import {
  setGhoMultiAddIds,
  setGhoMultiDisabledAddIds,
  setGhoMultiDisabledRemoveIds,
  setGhoMultiRemoveIds,
} from 'store/reducers/hierarchy/ghoMultiSlice';
import {
  setGhoSearch,
  setGhoSearchSelect,
} from 'store/reducers/hierarchy/ghoSlice';

import { SUncheckBoxIcon } from 'assets/icons/SCheckboxIcon';
import SSwapIcon from 'assets/icons/SSwapIcon';
import { SCheckboxIcon } from 'assets/icons/SUncheckBoxIcon';

import { hierarchyList } from 'core/constants/maps/hierarchy.constant';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { IGho } from 'core/interfaces/api/IGho';
import { stringNormalize } from 'core/utils/strings/stringNormalize';
import { coerceGhoQueryList } from 'core/utils/risk-linkage-guards.util';

import {
  TreeConvertToHierarchy,
  TreeTypeEnum,
} from '../../../../enums/tree-type.enums';
import { useListHierarchy } from '../../hooks/useListHierarchy';
import { StyledGridMultiGho } from '../../RiskTool.styles';
import {
  ViewsDataEnum,
  viewsDataOptionsConstant,
} from '../../utils/view-data-type.constant';
import { IHierarchyTreeMapObject } from '../RiskToolViews/RiskToolRiskView/types';
import { SideInput } from '../SIdeInput';
import { SideSelectedGho } from '../SideToSelectedGho/SideSelectedGho';
import { SideUnselectedGho } from '../SideToSelectedGho/SideUnselectedGho';
import { SaveButton } from './SaveButton';
import { TotalTag } from './TotalTag';
import { SideSelectViewContentProps } from './types';

export const SideSelectViewContent: FC<
  { children?: any } & SideSelectViewContentProps
> = ({
  toolbarCommands = false,
  handleAddGHO,
  handleSelectGHO,
  handleEditGHO,
  ghoQuery,
  inputRef,
  viewDataType,
}) => {
  const selectedIds = useAppSelector((state) => state.ghoMulti.selectedIds);
  const search = useAppSelector((state) => state.gho.search);
  const searchSelected = useAppSelector((state) => state.gho.searchSelect);
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<string, boolean>
  >({});
  const dispatch = useAppDispatch();
  const inputSelectedRef = useRef<HTMLInputElement>(null);
  const { hierarchyListData } = useListHierarchy();
  const typeLabels = useHierarchyTypeLabels();
  const [filter, setFilter] = useState<HierarchyEnum>(HierarchyEnum.OFFICE);
  const store = useStore<any>();

  const dataList = useMemo<(IHierarchyTreeMapObject | IGho)[]>(() => {
    if (viewDataType === ViewsDataEnum.HIERARCHY) {
      return hierarchyListData().filter(
        (gho) =>
          !(
            gho.type === TreeTypeEnum.WORKSPACE ||
            gho.type === TreeTypeEnum.COMPANY ||
            gho.type === TreeTypeEnum.ESTABLISHMENT_GROUP
          ) && TreeConvertToHierarchy[gho.type] === filter,
      );
    }

    const ghoQueryData = coerceGhoQueryList(ghoQuery);

    if (viewDataType === ViewsDataEnum.CHARACTERIZATION)
      return ghoQueryData.filter(
        (gho) =>
          gho?.type &&
          [
            HomoTypeEnum.WORKSTATION,
            HomoTypeEnum.EQUIPMENT,
            HomoTypeEnum.ENVIRONMENT,
            HomoTypeEnum.ACTIVITIES,
          ].includes(gho.type),
      );

    return ghoQueryData.filter((gho) => !gho.type);
  }, [ghoQuery, hierarchyListData, viewDataType, filter]);

  const handleSelectAll = useCallback(() => {
    const search = store.getState().gho.search as string;
    const allToSelect = dataList
      .filter((gho) =>
        stringNormalize(gho.name).includes(stringNormalize(search)),
      )
      .map((gho) => gho.id);

    if (inputRef && inputRef.current) inputRef.current.value = '';
    dispatch(setGhoSearch(''));

    dispatch(setGhoMultiAddIds(allToSelect));
  }, [store, dataList, inputRef, dispatch]);

  const handleUnselectAll = useCallback(() => {
    const search = store.getState().gho.searchSelect as string;
    const selectedIds = store.getState().ghoMulti.selectedIds as string;
    const selectedDisabledIds = store.getState().ghoMulti
      .selectedDisabledIds as string[];

    const allDisabledSelect = dataList
      .filter(
        (gho) =>
          selectedDisabledIds.includes(gho.id) &&
          stringNormalize(gho.name).includes(stringNormalize(search)),
      )
      .map((gho) => gho.id);

    const allActiveSelect = dataList
      .filter(
        (gho) =>
          selectedIds.includes(gho.id) &&
          stringNormalize(gho.name).includes(stringNormalize(search)) &&
          !allDisabledSelect.includes(gho.id),
      )
      .map((gho) => gho.id);

    if (inputSelectedRef.current) inputSelectedRef.current.value = '';
    dispatch(setGhoSearchSelect(''));

    dispatch(setGhoMultiRemoveIds(allActiveSelect));
  }, [dataList, dispatch, store]);

  const handleInvertDisabled = useCallback(() => {
    const search = store.getState().gho.searchSelect as string;
    const selectedIds = store.getState().ghoMulti.selectedIds as string[];
    const selectedDisabledIds = store.getState().ghoMulti
      .selectedDisabledIds as string[];

    const allSelected = dataList
      .filter(
        (gho) =>
          selectedIds.includes(gho.id) &&
          stringNormalize(gho.name).includes(stringNormalize(search)),
      )
      .map((gho) => gho.id);

    const allDisabledSelect = dataList
      .filter(
        (gho: IHierarchyTreeMapObject | IGho) =>
          selectedDisabledIds.includes(gho.id) &&
          stringNormalize(gho.name).includes(stringNormalize(search)),
      )
      .map((gho) => gho.id);

    if (inputSelectedRef.current) inputSelectedRef.current.value = '';
    dispatch(setGhoSearchSelect(''));

    dispatch(setGhoMultiDisabledAddIds(allSelected));
    dispatch(setGhoMultiDisabledRemoveIds(allDisabledSelect));
  }, [dataList, dispatch, store]);

  const renderEntities = (selected: boolean) => {
    const Item = selected ? SideSelectedGho : SideUnselectedGho;
    if (viewDataType !== ViewsDataEnum.CHARACTERIZATION)
      return (
        <StyledGridMultiGho>
          {dataList.map((data) => (
            <Item key={data.id} data={data} viewDataType={viewDataType} />
          ))}
        </StyledGridMultiGho>
      );

    const groups = new Map<string, typeof dataList>();
    const term = stringNormalize((selected ? searchSelected : search) || '');
    dataList.forEach((data) => {
      if (
        selectedIds.includes(data.id) !== selected ||
        !stringNormalize(data.name).includes(term)
      )
        return;
      const type = data.description?.split('(//)')[1] || data.type;
      const label =
        (characterizationMap as any)[type as string]?.name || 'Ambiente';
      groups.set(label, [...(groups.get(label) || []), data]);
    });
    return [...groups]
      .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
      .map(([label, items]) => (
        <Box
          key={label}
          component="section"
          aria-label={label}
          sx={{ mt: 2, mb: 4 }}
        >
          <ButtonBase
            aria-expanded={!collapsedGroups[`${selected}:${label}`]}
            onClick={() =>
              setCollapsedGroups((current) => ({
                ...current,
                [`${selected}:${label}`]: !current[`${selected}:${label}`],
              }))
            }
            sx={{
              display: 'flex',
              gap: 2,
              py: 2,
              px: 2,
              mb: 2,
              borderRadius: '999px',
              color: 'text.secondary',
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
              },
            }}
          >
            <ExpandMoreIcon
              sx={{
                fontSize: 18,
                transform: collapsedGroups[`${selected}:${label}`]
                  ? 'rotate(-90deg)'
                  : 'none',
                transition: 'transform 150ms',
              }}
            />
            <SText
              component="span"
              fontSize={13}
              fontWeight={600}
              color="inherit"
            >
              {label}
            </SText>
          </ButtonBase>
          <Collapse in={!collapsedGroups[`${selected}:${label}`]}>
            <StyledGridMultiGho sx={{ pb: 0 }}>
              {items.map((data) => (
                <Item key={data.id} data={data} viewDataType={viewDataType} />
              ))}
            </StyledGridMultiGho>
          </Collapse>
        </Box>
      ));
  };

  return (
    <>
      {toolbarCommands ? (
        <RiskLinkageToolbar
          search={
            <Box
              sx={{ minWidth: 160, flex: { xs: '1 1 100%', md: '0 1 320px' } }}
            >
              <SideInput
                ref={inputSelectedRef}
                onSearch={(value) => dispatch(setGhoSearchSelect(value))}
                handleSelectGHO={handleSelectGHO}
                handleEditGHO={handleEditGHO}
                placeholder="Pesquisar nos itens já selecionados..."
                inputProps={{
                  'aria-label': 'Pesquisar nos itens já selecionados',
                }}
                sx={toolbarSearchFieldSx}
              />
            </Box>
          }
        >
          <TotalTag />
          <SActionButton
            appearance="command"
            startIcon={<SwapHorizOutlined />}
            title="Todos os itens desabilitados serão ativados e vice-versa"
            onClick={handleInvertDisabled}
          >
            Inverter desabilitados
          </SActionButton>
          <SActionButton
            appearance="command"
            startIcon={<RemoveDoneOutlined />}
            title="Remover todos os GHOs ativos"
            onClick={handleUnselectAll}
          >
            Remover ativos
          </SActionButton>
          <SaveButton toolbarCommand />
        </RiskLinkageToolbar>
      ) : (
        <SFlex mt={5} align="center" sx={{ flexWrap: 'wrap', gap: 4 }}>
          <Box sx={{ width: 640, maxWidth: '100%', flexShrink: 0 }}>
            <SideInput
              ref={inputSelectedRef}
              onSearch={(value) => dispatch(setGhoSearchSelect(value))}
              handleSelectGHO={handleSelectGHO}
              handleEditGHO={handleEditGHO}
              placeholder="Pesquisar nos itens já selecionados..."
              inputProps={{
                'aria-label': 'Pesquisar nos itens já selecionados',
              }}
              sx={{
                ...riskEditorSearchSx,
                '&&': { width: '100%' },
                maxWidth: '100%',
                flexShrink: 0,
              }}
            />
          </Box>
          <SFlex
            align="center"
            sx={{ ml: 'auto', mr: 5, flexWrap: 'wrap', gap: 3 }}
          >
            <TotalTag />
            <STagButton
              sx={riskEditorActionSx}
              icon={SSwapIcon}
              text="Inverter desabilitados"
              large
              mr={5}
              tooltipTitle="Todos os itens desabilitados serão ativados e vice-versa"
              onClick={handleInvertDisabled}
            />
            <STagButton
              sx={riskEditorActionSx}
              icon={SUncheckBoxIcon}
              tooltipTitle="Remover todos os GHOs ativos"
              mr={5}
              large
              text="Remover ativos"
              onClick={handleUnselectAll}
            />
            <SaveButton />
          </SFlex>
        </SFlex>
      )}
      {renderEntities(true)}
      {toolbarCommands ? (
        <>
          <RiskLinkageToolbar
            search={
              <Box
                sx={{
                  minWidth: 160,
                  flex: { xs: '1 1 100%', md: '0 1 320px' },
                }}
              >
                <SideInput
                  ref={inputRef}
                  onSearch={(value) => dispatch(setGhoSearch(value))}
                  handleSelectGHO={handleSelectGHO}
                  handleEditGHO={handleEditGHO}
                  placeholder="Pesquisar itens disponíveis para selecionar..."
                  inputProps={{
                    'aria-label': 'Pesquisar itens disponíveis para selecionar',
                  }}
                  sx={toolbarSearchFieldSx}
                />
              </Box>
            }
          >
            {handleAddGHO && (
              <SActionButton
                appearance="command"
                startIcon={<AddOutlined />}
                aria-label="Adicionar entidade"
                title="Adicionar entidade"
                onClick={handleAddGHO}
              >
                Adicionar
              </SActionButton>
            )}
            <SActionButton
              appearance="command"
              startIcon={<DoneAllOutlined />}
              title="Selecionar todos os itens disponíveis na pesquisa"
              onClick={handleSelectAll}
            >
              Selecionar todos
            </SActionButton>
          </RiskLinkageToolbar>
          <SFlex align="center" sx={{ flexWrap: 'wrap', gap: 3 }}>
            {viewDataType === ViewsDataEnum.HIERARCHY &&
              hierarchyList.map((hierarchy) => (
                <STagButton
                  sx={
                    filter === hierarchy.value
                      ? riskEditorPrimaryActionSx
                      : riskEditorActionSx
                  }
                  textProps={{
                    sx: {
                      color:
                        filter === hierarchy.value
                          ? 'primary.identityOn'
                          : 'text.primary',
                    },
                  }}
                  active={filter === hierarchy.value}
                  key={hierarchy.value}
                  tooltipTitle={`filtar por ${typeLabels[hierarchy.value]}`}
                  text={typeLabels[hierarchy.value]}
                  large
                  onClick={() => {
                    setFilter(hierarchy.value);
                  }}
                />
              ))}
          </SFlex>
        </>
      ) : (
        <SFlex align="center" sx={{ flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ width: 640, maxWidth: '100%', flexShrink: 0 }}>
            <SideInput
              ref={inputRef}
              onSearch={(value) => dispatch(setGhoSearch(value))}
              handleSelectGHO={handleSelectGHO}
              handleEditGHO={handleEditGHO}
              handleAddGHO={handleAddGHO}
              placeholder="Pesquisar itens disponíveis para selecionar..."
              inputProps={{
                'aria-label': 'Pesquisar itens disponíveis para selecionar',
              }}
              sx={{
                ...riskEditorSearchSx,
                '&&': { width: '100%' },
                maxWidth: '100%',
                flexShrink: 0,
              }}
            />
          </Box>
          {viewDataType === ViewsDataEnum.HIERARCHY &&
            hierarchyList.map((hierarchy) => (
              <STagButton
                sx={
                  filter === hierarchy.value
                    ? riskEditorPrimaryActionSx
                    : riskEditorActionSx
                }
                textProps={{
                  sx: {
                    color:
                      filter === hierarchy.value
                        ? 'primary.identityOn'
                        : 'text.primary',
                  },
                }}
                active={filter === hierarchy.value}
                key={hierarchy.value}
                tooltipTitle={`filtar por ${typeLabels[hierarchy.value]}`}
                text={typeLabels[hierarchy.value]}
                large
                onClick={() => {
                  setFilter(hierarchy.value);
                }}
              />
            ))}
          <STagButton
            icon={SCheckboxIcon}
            tooltipTitle="Selecione todos os GHOs abaixo"
            sx={{ ...riskEditorActionSx, ml: 'auto', mr: 5 }}
            large
            text="Selecione todos"
            onClick={handleSelectAll}
          />
        </SFlex>
      )}
      {renderEntities(false)}
    </>
  );
};
