import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useCallback, FC, useState } from 'react';

import { Box } from '@mui/material';
import SCheckBox from 'components/atoms/SCheckBox';
import STooltip from 'components/atoms/STooltip';

export const TableCheckSelectAll: FC<
  { children?: any } & {
    onToggleAll: () => void;
    isSelected: boolean;
    round?: boolean;
  }
> = ({ onToggleAll, isSelected, round }) => {
  return (
    <Box my={-5}>
      <STooltip title="Selecionar todos" placement="right">
        <SCheckBox
          label=""
          onChange={() => {
            onToggleAll();
          }}
          checked={isSelected}
          {...(round ? { icon: <RadioButtonUncheckedIcon />, checkedIcon: <CheckCircleIcon /> } : {})}
        />
      </STooltip>
    </Box>
  );
};

export const TableCheckSelect: FC<
  { children?: any } & {
    onToggleSelected: () => void;
    isSelected: boolean;
    round?: boolean;
  }
> = ({ onToggleSelected, isSelected, round }) => {
  return (
    <SCheckBox
      label=""
      onChange={(e) => {
        e.stopPropagation();
        onToggleSelected();
      }}
      checked={isSelected}
          {...(round ? { icon: <RadioButtonUncheckedIcon />, checkedIcon: <CheckCircleIcon /> } : {})}
    />
  );
};

export const useTableSelect = () => {
  const [selectedData, setSelectedData] = useState<any[]>([]);

  const onToggleSelected = useCallback((id: any) => {
    setSelectedData((data) => {
      const found = data.find((select) => select == id);
      if (found) return data.filter((select) => !(select == id));

      return [...data, id];
    });
  }, []);

  const onToggleAll = useCallback((ids: any[]) => {
    setSelectedData((data) => {
      const found = data.find((select) => ids.includes(select));
      if (found) return data.filter((select) => !ids.includes(select));

      return [...data, ...ids];
    });
  }, []);

  const onIsSelected = useCallback(
    (rowId: any) => {
      if (!Array.isArray(rowId))
        return !!selectedData.find((id) => id === rowId);

      return rowId.every((rowId) => selectedData.find((id) => id === rowId));
    },
    [selectedData],
  );

  return {
    onToggleSelected,
    onIsSelected,
    onToggleAll,
    selectedData,
    setSelectedData,
  };
};

export type IUseTableSelect = ReturnType<typeof useTableSelect>;
