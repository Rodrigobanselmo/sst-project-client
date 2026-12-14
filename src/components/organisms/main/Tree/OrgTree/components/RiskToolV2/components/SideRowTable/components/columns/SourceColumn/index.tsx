import { useAuthShow } from 'components/molecules/SAuthShow';
import { initialAddGenerateSourceState } from 'components/organisms/modals/ModalAddGenerateSource/hooks/useAddGenerateSource';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { PermissionEnum } from 'project/enum/permission.enum';
import { canEditSourceCard } from './source-card-edit-access';
import { RiskCatalogueCardList } from '../../../../RiskCatalogueCard';
import { RiskColumnAddButton } from '../RiskColumnAddButton';
import React, { FC, useMemo } from 'react';

import { Box } from '@mui/material';
import { GenerateSourceSelect } from 'components/organisms/tagSelects/GenerateSourceSelect';

import { IdsEnum } from 'core/enums/ids.enums';

import { RiskCatalogBulkAddButton } from '../../../../../risk-catalog-bulk-add/RiskCatalogBulkAddButton';
import { resolveNewCatalogIds } from '../../../../../risk-catalog-bulk-add/resolve-risk-catalog-multi-select.util';
import { RiskCatalogBatchCopyButton } from '../../../../../risk-catalog-dnd/RiskCatalogBatchCopyButton';
import { RiskCatalogDraggableItem } from '../../../../../risk-catalog-dnd/RiskCatalogDraggableItem';
import { RiskCatalogDropColumn } from '../../../../../risk-catalog-dnd/RiskCatalogDropColumn';
import { RiskCatalogDndDragItem } from '../../../../../risk-catalog-dnd/risk-catalog-dnd.types';
import { SelectedTableItem } from '../../SelectedTableItem';
import { RiskFactorFieldAiButton } from '../../../../../risk-factors-ai/RiskFactorAiButton';
import { RiskFactorAiPendingList } from '../../../../../risk-factors-ai/RiskFactorAiPendingList';
import { SourceColumnProps } from './types';

export const SourceColumn: FC<{ children?: any } & SourceColumnProps> = ({
  handleSelect,
  handleRemove,
  data,
  risk,
  readOnly,
}) => {
  const { onStackOpenModal } = useModal();
  const { isAuthSuccess, isMasterAdmin } = useAuthShow();
  const { companyId, userCompanyId } = useGetCompanyId();
  const canUpdateSource = isAuthSuccess({
    permissions: [PermissionEnum.GS],
    cruds: 'u',
  });
  const batchItems = useMemo((): RiskCatalogDndDragItem[] => {
    return (data?.generateSources ?? [])
      .filter((gs) => !!gs && typeof gs.id === 'string' && !!gs.id && !!gs.name)
      .map((gs) => ({
        kind: 'generateSource' as const,
        sourceRiskId: risk?.id || '',
        name: gs.name || '',
        catalogId: gs.id,
      }));
  }, [data?.generateSources, risk?.id]);

  return (
    <RiskCatalogDropColumn
      kind="generateSource"
      risk={risk}
      riskData={data}
      handleSelect={handleSelect}
    >
      <Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <GenerateSourceSelect
            menuProps={{ catalogueLayout: true }}
            disabled={!risk?.id}
            onlyFromActualRisks
            text={'adicionar'}
            renderButton={({ onClick }) => (
              <RiskColumnAddButton
                onClick={onClick}
                disabled={!risk?.id}
                label="Adicionar fonte geradora"
              />
            )}
            tooltipTitle=""
            multiple
            confirmSelectionOnClose={false}
            lockSelected
            selectedGS={(data?.generateSources ?? [])
              .map((gs) => gs?.id)
              .filter((id): id is string => typeof id === 'string' && !!id)}
            riskIds={[risk?.id || '']}
            risk={risk ? risk : undefined}
            onCreate={(generateSource) => {
              if (generateSource && generateSource.id)
                handleSelect(
                  {
                    generateSources: [generateSource.id],
                  },
                  generateSource,
                );

              document.getElementById(IdsEnum.INPUT_MENU_SEARCH)?.click();
            }}
            handleSelect={(options) => {
              const ids = resolveNewCatalogIds(
                options,
                (data?.generateSources ?? []).map((gs) => gs?.id),
              );
              if (!ids.length) return;
              handleSelect({ generateSources: ids });
            }}
          />
          <RiskFactorFieldAiButton
            riskId={risk?.id}
            riskName={risk?.name}
            field="generateSource"
          />
          <RiskCatalogBulkAddButton
            kind="generateSource"
            risk={risk}
            riskData={data}
            handleSelect={handleSelect}
          />
          <RiskCatalogBatchCopyButton
            kind="generateSource"
            risk={risk}
            items={batchItems}
          />
        </Box>
        <RiskCatalogueCardList separated label="fontes">
          {data &&
            (data.generateSources ?? [])
              .filter((gs) => !!gs && typeof gs.id === 'string' && !!gs.id)
              .map((gs) => (
                <RiskCatalogDraggableItem
                  key={gs.id}
                  item={{
                    kind: 'generateSource',
                    sourceRiskId: risk?.id || '',
                    name: gs.name || '',
                    catalogId: gs.id,
                  }}
                  disabled={!risk?.id || !gs.name}
                >
                  <SelectedTableItem
                    card
                    frameless
                    collapsedLines={6}
                    catalogueOrigin={{ item: gs, kind: 'source', readOnly }}
                    name={gs.name || 'Fonte geradora'}
                    handleEdit={
                      risk?.id &&
                      canEditSourceCard({
                        readOnly,
                        isMaster: isMasterAdmin,
                        canUpdate: canUpdateSource,
                        system: gs.system,
                        sourceCompanyId: gs.companyId,
                        companyId,
                        userCompanyId,
                      })
                        ? () => {
                            onStackOpenModal<
                              Partial<typeof initialAddGenerateSourceState>
                            >(ModalEnum.GENERATE_SOURCE_ADD, {
                              edit: true,
                              id: gs.id,
                              name: gs.name,
                              status: gs.status,
                              companyId: gs.companyId,
                              risk: { ...risk!, id: gs.riskId || risk!.id },
                              riskIds: [gs.riskId || risk!.id],
                            });
                          }
                        : undefined
                    }
                    handleRemove={() =>
                      handleRemove({
                        generateSources: [gs.id],
                      })
                    }
                  />
                </RiskCatalogDraggableItem>
              ))}
        </RiskCatalogueCardList>
        <RiskFactorAiPendingList
          column="source"
          riskId={risk?.id}
          riskData={data}
          handleSelect={handleSelect}
          readOnly={readOnly}
        />
      </Box>
    </RiskCatalogDropColumn>
  );
};
