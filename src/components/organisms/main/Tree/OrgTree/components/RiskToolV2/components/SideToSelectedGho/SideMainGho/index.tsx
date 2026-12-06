import React, { FC } from 'react';

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { Checkbox } from '@mui/material';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';
import { resolveHierarchyNodeTypeLabel } from 'components/organisms/main/Tree/OrgTree/utils/resolve-hierarchy-node-type-label';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';

import { characterizationMap } from 'core/constants/maps/characterization.map';
import { environmentMap } from 'core/constants/maps/environment.map';

import { ViewsDataEnum } from '../../../utils/view-data-type.constant';
import { STBoxContainer, STBoxItem } from './styles';
import { SideItemsProps } from './types';

export const SideMainGho: FC<{ children?: any } & SideItemsProps> = ({
  data,
  handleSelect,
  isSelected,
  handleEndSelect,
  isEndSelect,
  viewDataType,
}) => {
  const handleClickBox = () => {
    const id = !isEndSelect ? data.id : data.id + '-end';
    document.getElementById(id)?.click();
  };

  const typeLabels = useHierarchyTypeLabels();
  const isHierarchy = 'childrenIds' in data;

  const getTopText = () => {
    if (viewDataType == ViewsDataEnum.GSE) return;
    if (isHierarchy)
      return resolveHierarchyNodeTypeLabel(data.type, typeLabels);

    if (data.description) {
      const splitValues = data.description.split('(//)');
      if (splitValues[1]) {
        if (viewDataType == ViewsDataEnum.CHARACTERIZATION)
          return (characterizationMap as any)[splitValues[1]]?.name;
      }
    }

    return;
  };

  const getName = () => {
    if (isHierarchy) return data.name;

    if (data.description) {
      const splitValues = data.description.split('(//)');
      if (splitValues[1]) {
        return splitValues[0];
      }
    }

    return data.name;
  };

  const topText = getTopText();
  const name = getName();

  return (
    <STooltip
      withWrapper
      minLength={15}
      title={(isHierarchy ? data.parentsName + ' > ' : '') + name}
    >
      <STBoxContainer
        overflow="hidden"
        disabled={isEndSelect ? 1 : 0}
        onClick={handleClickBox}
      >
        {topText &&
          viewDataType !== ViewsDataEnum.CHARACTERIZATION &&
          viewDataType !== ViewsDataEnum.HIERARCHY && (
            <SText
              sx={{
                backgroundColor: 'action.selected',
                color: 'text.primary',
                display: 'inline-flex',
                width: 'fit-content',
                px: 4,
                borderRadius: '999px',
                pl: 4,
              }}
              fontSize={12}
            >
              {topText}
            </SText>
          )}

        <STBoxItem overflow="hidden" disabled={isEndSelect ? 1 : 0}>
          {!isEndSelect && (
            <Checkbox
              id={data.id}
              icon={<RadioButtonUncheckedIcon />}
              checkedIcon={<CheckCircleOutlineIcon />}
              inputProps={{ 'aria-label': `Selecionar ${name}` }}
              checked={isSelected}
              onClick={handleSelect}
              size="small"
              sx={{
                'svg[data-testid="CheckBoxOutlineBlankIcon"]': {
                  color: 'grey.400',
                },
              }}
            />
          )}

          <SText sx={{ width: '100%', minWidth: 0, flex: 1 }} lineNumber={2}>
            {name}
          </SText>
          {handleEndSelect && (
            <STooltip
              withWrapper
              title={'Desabilitar a inclusão de dados ao salvar'}
            >
              <Checkbox
                id={data.id + '-end'}
                checked={isEndSelect}
                onClick={handleEndSelect}
                color="default"
                size="small"
                icon={<RadioButtonUncheckedIcon />}
                checkedIcon={<RemoveCircleOutlineIcon />}
                inputProps={{ 'aria-label': `Desabilitar inclusão de ${name}` }}
                sx={{
                  svg: {
                    color: isEndSelect ? 'grey.400' : 'grey.400',
                  },
                }}
              />
            </STooltip>
          )}
        </STBoxItem>
      </STBoxContainer>
    </STooltip>
  );
};
