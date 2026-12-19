import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { HierarchyRiskLevelFilter } from '../HierarchyRiskLevel';
import { ViewsDataEnum } from '../../utils/view-data-type.constant';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { FC, useRef } from 'react';

import { useRiskTableStickyTop } from '@v2/pages/companies/risks/useRiskTableStickyTop';
import { Box } from '@mui/material';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import SFlex from 'components/atoms/SFlex';
import { setGhoSearch } from 'store/reducers/hierarchy/ghoSlice';

import { IdsEnum } from 'core/enums/ids.enums';
import { useAppDispatch } from 'core/hooks/useAppDispatch';

import { viewsDataOptionsConstant } from '../../utils/view-data-type.constant';
import { ViewTypeEnum } from '../../utils/view-risk-type.constant';
import { SideInput } from '../SIdeInput';
import { SideRowTableMulti } from '../SideRowTable/Multiple';
import { RiskToolTopButtonsSelectRisk } from '../RiskToolTopButtons/SelectRisk';
import { RiskToolColumns } from './RiskToolColumns';
import { RiskToolGhoHorizontal } from './RiskToolGhoHorizontal';
import { SideHeaderProps as RiskToolProps } from './types';

export const RiskToolHeader: FC<{ children?: any } & RiskToolProps> = ({
  entityPickerProps,
  toolbarCommands = false,
  scrollWithTable = false,
  actions,
  handleSelectGHO,
  handleEditGHO,
  handleAddGHO,
  handleCopyGHO,
  isAddLoading,
  riskInit,
  inputRef,
  viewType,
  ghoQuery,
  viewDataType,
  loadingCopy,
  companyId,
  riskGroupId,
  hideGhoPicker = false,
  lockedGhoName,
  disableEditGho = false,
}) => {
  const dispatch = useAppDispatch();
  const columnsRef = useRef<HTMLDivElement>(null);
  const stickyTop = useRiskTableStickyTop(columnsRef, String(viewType));
  return (
    <SFlex
      direction="column"
      align="stretch"
      gap={4}
      mb={8}
      sx={scrollWithTable ? { display: 'contents' } : undefined}
    >
      {viewType === ViewTypeEnum.SIMPLE_BY_RISK && !hideGhoPicker && (
        <SToolbarBar sx={{ width: '100%' }}>
          <SideInput
            id={IdsEnum.RISK_TOOL_GHO_INPUT_SEARCH}
            ref={inputRef}
            handleSelectGHO={handleSelectGHO}
            onSearch={(value) => dispatch(setGhoSearch(value))}
            handleEditGHO={handleEditGHO}
            handleAddGHO={handleAddGHO}
            isAddLoading={isAddLoading}
            placeholder={viewsDataOptionsConstant[viewDataType].placeholder}
          />
          {viewDataType === ViewsDataEnum.HIERARCHY && (
            <HierarchyRiskLevelFilter />
          )}
        </SToolbarBar>
      )}
      {viewType !== ViewTypeEnum.SIMPLE_BY_GROUP && (
        <RiskEditorSection
          borderlessCollapsed
          title="Ferramentas dos fatores de risco"
          description="Inclusão de riscos e análise com IA"
          toolbarInline
          toolbar={
            viewType === ViewTypeEnum.MULTIPLE && !toolbarCommands ? (
              <SFlex justify="flex-end" sx={{ width: '100%' }}>
                <RiskToolTopButtonsSelectRisk
                  companyId={companyId}
                  riskGroupId={riskGroupId}
                  viewType={viewType}
                />
              </SFlex>
            ) : undefined
          }
        >
          {actions}
        </RiskEditorSection>
      )}
      <Box
        width="100%"
        sx={scrollWithTable ? { display: 'contents' } : undefined}
      >
        {riskInit && viewType !== ViewTypeEnum.SIMPLE_BY_GROUP && (
          <Box
            ref={columnsRef}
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
        {viewType === ViewTypeEnum.MULTIPLE && (
          <SideRowTableMulti
            riskGroupId={riskGroupId}
            viewDataType={viewDataType}
          />
        )}
        {viewType === ViewTypeEnum.SIMPLE_BY_GROUP && (
          <RiskToolGhoHorizontal
            entityPickerProps={entityPickerProps}
            scrollWithTable={scrollWithTable}
            actions={actions}
            handleSelectGHO={handleSelectGHO}
            handleCopyGHO={handleCopyGHO}
            handleEditGHO={handleEditGHO}
            handleAddGHO={handleAddGHO}
            viewDataType={viewDataType}
            inputRef={inputRef}
            ghoQuery={ghoQuery}
            viewType={viewType}
            loadingCopy={!!loadingCopy}
            companyId={companyId}
            riskGroupId={riskGroupId}
            hideGhoPicker={hideGhoPicker}
            lockedGhoName={lockedGhoName}
            disableEditGho={disableEditGho}
          />
        )}
      </Box>
    </SFlex>
  );
};
