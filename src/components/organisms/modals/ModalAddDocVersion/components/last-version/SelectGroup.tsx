import { useEffect, useImperativeHandle, useState } from 'react';

import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';

import {
  getFilter,
  getSelectedHierarchy,
  GhoOrHierarchySelect,
} from 'components/organisms/main/Tree/OrgTree/components/RiskTool/components/RiskToolHeader/RiskToolGhoHorizontal';
import {
  ViewsDataEnum,
  viewsDataOptionsConstant,
} from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-data-type.constant';

import { Box, Icon } from '@mui/material';
import { SEndButton } from 'components/atoms/SIconButton/SEndButton';
import { SInput } from 'components/atoms/SInput';
import STooltip from 'components/atoms/STooltip';

import { IdsEnum } from 'core/enums/ids.enums';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { IGho } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';
import SIconButton from 'components/atoms/SIconButton';
import SCloseIcon from 'assets/icons/SCloseIcon';

import { DocumentFilterItem } from './document-filter.types';

type SelectGroupProps = {
  compRef?: React.MutableRefObject<{
    selecteds: DocumentFilterItem[];
    viewDataType: ViewsDataEnum;
  } | null>;
  companyId: string;
  workspaceId: string;
  selecteds?: DocumentFilterItem[];
  onSelectedsChange?: (selecteds: DocumentFilterItem[]) => void;
  viewDataType?: ViewsDataEnum;
  onViewDataTypeChange?: (viewDataType: ViewsDataEnum) => void;
};

export const SelectGroup = ({
  compRef,
  companyId,
  workspaceId,
  selecteds: selectedsProp,
  onSelectedsChange,
  viewDataType: viewDataTypeProp,
  onViewDataTypeChange,
}: SelectGroupProps) => {
  const typeLabels = useHierarchyTypeLabels();
  const isControlled = onSelectedsChange !== undefined;

  const [internalSelecteds, setInternalSelecteds] = useState<
    DocumentFilterItem[]
  >([]);
  const [internalViewDataType, setInternalViewDataType] =
    useState<ViewsDataEnum>(ViewsDataEnum.HIERARCHY);

  const selecteds = isControlled ? (selectedsProp ?? []) : internalSelecteds;
  const viewDataType = isControlled
    ? (viewDataTypeProp ?? ViewsDataEnum.HIERARCHY)
    : internalViewDataType;

  const setSelecteds = (next: DocumentFilterItem[]) => {
    if (isControlled) {
      onSelectedsChange?.(next);
      return;
    }
    setInternalSelecteds(next);
  };

  const setViewDataType = (next: ViewsDataEnum) => {
    if (isControlled) {
      onViewDataTypeChange?.(next);
      return;
    }
    setInternalViewDataType(next);
  };

  const isHierarchy = viewDataType == ViewsDataEnum.HIERARCHY;

  useImperativeHandle(compRef, () => ({
    selecteds,
    viewDataType,
  }));

  useEffect(() => {
    if (!isControlled && compRef) {
      compRef.current = { selecteds, viewDataType };
    }
  }, [compRef, isControlled, selecteds, viewDataType]);

  return (
    <>
      <SToolbarBar
        mt={10}
        sx={{ width: '100%' }}
        searchSx={{
          flex: '1 1 240px',
          minWidth: { xs: '100%', sm: 220 },
          maxWidth: { xs: '100%', md: 320 },
        }}
        search={
          <GhoOrHierarchySelect
            multiple
            isHierarchy={isHierarchy}
            tooltipText={(textField) => textField}
            text={''}
            large
            icon={null}
            maxWidth={'auto'}
            handleSelect={(hierarchy: IHierarchy | IGho, x) => {
              setSelecteds(
                (() => {
                  if (Array.isArray(hierarchy)) {
                    return [...selecteds, ...hierarchy].filter(
                      (item, index, self) =>
                        index === self.findIndex((t) => t.id === item.id),
                    );
                  }

                  if (selecteds.find((item) => item.id === hierarchy.id)) {
                    return selecteds;
                  }

                  return [...selecteds, hierarchy];
                })(),
              );
            }}
            allFilters
            companyId={companyId}
            workspaceId={workspaceId}
            renderButton={({ onClick, text }) => {
              return (
                <Box width="100%">
                  <SInput
                    id={IdsEnum.INPUT_MENU_SEARCH_GHO_HIERARCHY}
                    onClick={onClick}
                    placeholder={
                      viewsDataOptionsConstant[viewDataType].placeholder
                    }
                    variant="outlined"
                    subVariant="search"
                    fullWidth
                    value={text}
                    size="small"
                    sx={toolbarSearchFieldSx}
                  />
                </Box>
              );
            }}
            active={false}
            bg={'background.paper'}
            {...(getFilter({ viewDataType }) as any)}
          />
        }
      >
        <SText fontSize={15} color="text.light">
          Filtrar por:
        </SText>
        <SFlex
          component="div"
          role="group"
          aria-label="Filtrar por"
          align="center"
          gap={8}
          flexWrap="nowrap"
        >
          {[
            ViewsDataEnum.GSE,
            ViewsDataEnum.HIERARCHY,
            ViewsDataEnum.ENVIRONMENT,
            ViewsDataEnum.CHARACTERIZATION,
          ].map((key) => {
            const selected = viewDataType === key;
            return (
              <Box
                component="button"
                type="button"
                key={key}
                aria-pressed={selected}
                onClick={() => setViewDataType(key)}
                sx={{
                  border: 0,
                  background: 'none',
                  boxShadow: 'none',
                  p: 0,
                  m: 0,
                  cursor: 'pointer',
                  font: 'inherit',
                  fontSize: 14,
                  lineHeight: 1.4,
                  color: (theme) =>
                    selected
                      ? theme.palette.mode === 'dark'
                        ? theme.palette.primary.main
                        : theme.palette.primary.identityOn
                      : theme.palette.text.secondary,
                  '&:hover': {
                    background: 'none',
                    color: (theme) =>
                      selected
                        ? theme.palette.mode === 'dark'
                          ? theme.palette.primary.main
                          : theme.palette.primary.identityOn
                        : theme.palette.text.primary,
                  },
                  '&:focus-visible': {
                    outline: '1px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: '3px',
                  },
                }}
              >
                {viewsDataOptionsConstant[key].short}
              </Box>
            );
          })}
        </SFlex>
      </SToolbarBar>
      <SFlex
        mt={10}
        sx={{
          gap: 10,
          display: 'grid',
          gridTemplateColumns:
            'minmax(100px, 1fr) minmax(100px, 1fr) minmax(100px, 1fr) minmax(100px, 1fr)',
        }}
      >
        {selecteds.map((selected) => {
          const { name, type } = getSelectedHierarchy({
            selected,
            viewDataType,
            typeLabels,
          });

          return (
            <Box
              key={selected.id}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: 'background.paper',
                borderRadius: 2,
                padding: 8,
                py: 4,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  right: 12,
                  top: 2,
                  width: 20,
                  height: 20,
                }}
              >
                <SIconButton
                  size="small"
                  onClick={() => {
                    setSelecteds(
                      selecteds.filter((item) => item.id !== selected.id),
                    );
                  }}
                >
                  <Icon component={SCloseIcon} sx={{ fontSize: '1.2rem' }} />
                </SIconButton>
              </Box>
              <SText
                sx={{
                  color: 'text.secondary',
                  padding: '0px',
                  margin: '0px',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {type}
              </SText>
              <SText
                sx={{
                  color: 'text.primary',
                  padding: '0px',
                  margin: '0px',
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                {name}
              </SText>
            </Box>
          );
        })}
      </SFlex>
    </>
  );
};
