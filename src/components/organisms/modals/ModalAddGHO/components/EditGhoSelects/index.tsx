/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { FC, useEffect, useMemo, useRef } from 'react';

import { Box, useTheme } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { SSearchSelectMultiple } from '@v2/components/forms/fields/SSearchSelect/SSearchSelectMultiple';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { StatusEnum } from 'project/enum/status.enum';

import { IGho } from 'core/interfaces/api/IGho';
import { IWorkspace } from 'core/interfaces/api/ICompany';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';
import { sortString } from 'core/utils/sorts/string.sort';

import { initialAddGhoState } from '../../hooks/useAddGho';

interface IEditGhoSelects {
  ghoQuery: IGho;
  ghoData: typeof initialAddGhoState;
  setGhoData: React.Dispatch<any>;
  workspaceError?: string;
  onWorkspaceEdited?: () => void;
}

export const EditGhoSelects: FC<{ children?: any } & IEditGhoSelects> = ({
  setGhoData,
  ghoData,
  ghoQuery,
  workspaceError,
  onWorkspaceEdited,
}) => {
  const { data: company, isLoading } = useQueryCompany();
  const theme = useTheme();
  const hasChangedWorkspaceSelectionRef = useRef(false);
  const lightChipColor =
    theme.palette.primary.border ||
    theme.palette.primary.extraDark ||
    theme.palette.primary.dark;

  useEffect(() => {
    hasChangedWorkspaceSelectionRef.current = false;
  }, [ghoData.id]);

  const workspaces = useMemo(() => {
    return (company?.workspace || [])
      .map((workspace) => ({
        ...workspace,
      }))
      .sort((a, b) => sortString(a, b, 'name'));
  }, [company]);

  const workspacesIds = hasChangedWorkspaceSelectionRef.current
    ? [...(ghoData.workspaceIds || [])]
    : ghoQuery.workspaces?.length
      ? removeDuplicate([
          ...ghoQuery.workspaces.map((w) => w.id),
          ...(ghoData.workspaceIds || []),
        ])
      : [...(ghoData.workspaceIds || [])];

  const selectedWorkspaces = useMemo(() => {
    return workspaces.filter((w) => workspacesIds.includes(w.id));
  }, [workspaces, workspacesIds]);

  const handleWorkspaceChange = (selected: IWorkspace[]) => {
    hasChangedWorkspaceSelectionRef.current = true;
    onWorkspaceEdited?.();
    const ids = selected.map((w) => w.id);
    setGhoData((d: any) => ({
      ...d,
      workspaceIds: ids,
      workspaceIdsTouched: true,
    }));
  };

  return (
    <SFlex direction="column" gap={8} mt={10} align="flex-start">
      <Box
        minWidth={0}
        width="100%"
        sx={{
          '&&&& .MuiOutlinedInput-root': {
            borderRadius: 0,
            backgroundColor: 'transparent',
            boxShadow: 'none',
            px: 0,
            '&:hover, &.Mui-focused': { backgroundColor: 'transparent' },
          },
          '&&&& .MuiOutlinedInput-notchedOutline': { border: 0 },
        }}
      >
        <SText fontSize={14} fontWeight={600} sx={{ mb: 2 }}>
          Estabelecimentos
        </SText>
        <SSearchSelectMultiple
          value={selectedWorkspaces}
          options={workspaces}
          loading={isLoading}
          label=""
          inputProps={{
            textFieldProps: {
              inputProps: { 'aria-label': 'Estabelecimentos' },
            },
          }}
          chipBorderRadius="999px"
          placeholder="Selecionar estabelecimentos..."
          errorMessage={workspaceError}
          getOptionLabel={(option) => option.name}
          getOptionValue={(option) => option.id}
          onChange={(option) => handleWorkspaceChange(option)}
          {...(theme.palette.mode === 'light' && {
            chipColor: lightChipColor,
          })}
        />
      </Box>
      <StatusSelect
        sx={{ borderRadius: '999px' }}
        selected={ghoData.status}
        statusOptions={[StatusEnum.ACTIVE, StatusEnum.INACTIVE]}
        handleSelectMenu={(option: any) => {
          if (option?.value) setGhoData({ ...ghoData, status: option.value });
        }}
      />
    </SFlex>
  );
};
