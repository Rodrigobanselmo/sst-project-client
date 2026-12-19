import { useUi04Toolbar } from 'core/hooks/useUi04Toolbar';
import { SSearchActionBar } from 'components/atoms/SSearchActionBar';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import AddIcon from '@mui/icons-material/Add';
import React, { FC } from 'react';

import SearchIcon from '@mui/icons-material/Search';
import { Box, SxProps, Theme, Tooltip } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SInput } from 'components/atoms/SInput';
import { STableAddButton as V2STableAddButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableAddButton/STableAddButton';
import { brandIdentityToolbarSquareSx } from 'configs/theme/brand-identity-fill';

import SReloadIcon from 'assets/icons/SReloadIcon';

import { STableButton } from '../STableButton';
import { STableExport } from '../STableExport';
import { STableFilterIcon } from '../STableFilter/STableFilterIcon/STableFilterIcon';
import { STableSearchProps } from './types';

export const STableAddButton: FC<{ children?: any } & STableSearchProps> = ({
  onAddClick,
  addText,
  addDisabled,
  identitySquareActions,
  roundedActions,
  commandActions,
}) => {
  if (!onAddClick) return null;

  const text =
    typeof addText === 'string' ? addText.trim() || 'Adicionar' : 'Adicionar';

  return (
    <Box sx={{ ml: 2 }}>
      {roundedActions || commandActions ? (
        <SActionButton
          appearance={commandActions ? 'command' : 'glass'}
          startIcon={<AddIcon />}
          onClick={onAddClick}
          disabled={addDisabled}
        >
          {text}
        </SActionButton>
      ) : (
        <V2STableAddButton
          onClick={onAddClick}
          text={text}
          identityFill={identitySquareActions}
          disabled={addDisabled}
        />
      )}
    </Box>
  );
};

const STableSearch: FC<{ children?: any } & STableSearchProps> = ({
  onAddClick,
  onExportClick,
  onImportClick,
  onReloadClick,
  loadingReload,
  children,
  addText,
  addDisabled,
  addDisabledReason,
  boxProps,
  toolbarBeforeFilter,
  toolbarAfterAdd,
  toolbarAfterReload,
  pinToolbarWithFilter,
  controlsAfterSearch,
  toolbarSx,
  identitySquareActions,
  roundedActions,
  commandActions,
  filterButtonSx,
  showFilterPanelActions,
  filterProps,
  mb = 10,
  glass = false,
  sx,
  ...props
}) => {
  const opticalGlass = useUi04Toolbar(glass);
  const filterControl = filterProps ? (
    <STableFilterIcon
      {...filterProps}
      command={commandActions}
      showApplyClearActions={showFilterPanelActions}
      boxProps={pinToolbarWithFilter ? { ml: 0 } : { ml: 'auto' }}
      buttonSx={
        {
          ...(pinToolbarWithFilter ? { ml: 0 } : {}),
          ...(filterButtonSx &&
          typeof filterButtonSx === 'object' &&
          !Array.isArray(filterButtonSx)
            ? filterButtonSx
            : {}),
        } as SxProps<Theme>
      }
    />
  ) : null;

  const rightCluster =
    pinToolbarWithFilter && (toolbarBeforeFilter || filterControl) ? (
      <SFlex
        ml={commandActions ? 2 : 'auto'}
        align="center"
        gap={1}
        sx={{ flexShrink: 0, flexWrap: 'wrap' }}
      >
        {toolbarBeforeFilter}
        {filterControl}
      </SFlex>
    ) : null;

  const hasActions = !!(
    onAddClick ||
    onReloadClick ||
    onExportClick ||
    onImportClick ||
    toolbarAfterAdd ||
    toolbarAfterReload ||
    toolbarBeforeFilter ||
    filterControl ||
    children
  );

  const bar = (
    <SSearchActionBar
      mb={opticalGlass ? 0 : mb}
      sx={
        opticalGlass
          ? [
              { width: '100%' },
              ...(Array.isArray(toolbarSx)
                ? toolbarSx
                : toolbarSx
                  ? [toolbarSx]
                  : []),
            ]
          : toolbarSx
      }
      search={
        <Box {...boxProps}>
          <SInput
            startAdornment={<SearchIcon sx={{ fontSize: '22px', mt: 0 }} />}
            size="small"
            variant="outlined"
            placeholder={'Pesquisar...'}
            subVariant="search"
            autoFocus
            fullWidth
            {...props}
            sx={
              opticalGlass
                ? {
                    ...(sx && typeof sx === 'object' && !Array.isArray(sx)
                      ? sx
                      : {}),
                    ...toolbarSearchFieldSx,
                  }
                : sx
            }
          />
        </Box>
      }
    >
      {hasActions && (
        <>
          {controlsAfterSearch && (
            <>
              {filterControl}
              {toolbarBeforeFilter}
            </>
          )}
          {onAddClick && (
            <Tooltip
              title={addDisabled ? addDisabledReason || '' : ''}
              disableHoverListener={!addDisabled}
            >
              <span>
                <STableAddButton
                  onAddClick={addDisabled ? () => undefined : onAddClick}
                  addText={addText}
                  addDisabled={addDisabled}
                  identitySquareActions={identitySquareActions}
                  roundedActions={roundedActions}
                  commandActions={commandActions}
                />
              </span>
            </Tooltip>
          )}
          {toolbarAfterAdd}
          {commandActions && !controlsAfterSearch && rightCluster}
          {onReloadClick &&
            (commandActions ? (
              <SActionButton
                appearance="command"
                startIcon={<SReloadIcon />}
                onClick={onReloadClick}
                loading={loadingReload}
              >
                Atualizar
              </SActionButton>
            ) : (
              <STableButton
                tooltip="Atualizar"
                onClick={onReloadClick}
                loading={loadingReload}
                icon={SReloadIcon}
                variant={identitySquareActions ? 'outlined' : undefined}
                color={identitySquareActions ? 'transparent' : 'grey.500'}
                iconColor={identitySquareActions ? 'grey.600' : undefined}
                sx={
                  identitySquareActions
                    ? brandIdentityToolbarSquareSx
                    : undefined
                }
              />
            ))}
          {(onExportClick || onImportClick) && (
            <STableExport
              command={commandActions}
              onExportClick={onExportClick}
              onInportClick={onImportClick}
              variant={identitySquareActions ? 'outlined' : undefined}
              iconColor={identitySquareActions ? 'grey.600' : undefined}
              sx={
                identitySquareActions ? brandIdentityToolbarSquareSx : undefined
              }
            />
          )}
          {toolbarAfterReload}
          {!controlsAfterSearch && !pinToolbarWithFilter && toolbarBeforeFilter}
          {!commandActions && !controlsAfterSearch && rightCluster}
          {!controlsAfterSearch && !pinToolbarWithFilter && filterControl}

          {children}
        </>
      )}
    </SSearchActionBar>
  );

  if (!opticalGlass) return bar;

  return (
    <SToolbarBar mb={mb} sx={toolbarSx}>
      {bar}
    </SToolbarBar>
  );
};

export default STableSearch;
