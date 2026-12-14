import { useAuthShow } from 'components/molecules/SAuthShow';
import { initialAddRecMedState } from 'components/organisms/modals/ModalAddRecMed/hooks/useAddRecMed';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { PermissionEnum } from 'project/enum/permission.enum';
import { isNaRecMed } from 'project/utils/isNa';
import { canEditSourceCard as canEditCatalogueCard } from '../SourceColumn/source-card-edit-access';
import { CatalogueCounterpartAction } from '../../../../CatalogueCounterpartAction';
import { RiskCatalogueCardList } from '../../../../RiskCatalogueCard';
import { RiskColumnAddButton } from '../RiskColumnAddButton';
import React, { FC, useMemo } from 'react';

import { Box } from '@mui/material';
import { MedSelect } from 'components/organisms/tagSelects/MedSelect';
import { MedTypeEnum } from 'project/enum/medType.enum';

import { IdsEnum } from 'core/enums/ids.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import { IRecMed } from 'core/interfaces/api/IRiskFactors';

import { RiskCatalogBulkAddButton } from '../../../../../risk-catalog-bulk-add/RiskCatalogBulkAddButton';
import { resolveNewCatalogIds } from '../../../../../risk-catalog-bulk-add/resolve-risk-catalog-multi-select.util';
import { RiskCatalogBatchCopyButton } from '../../../../../risk-catalog-dnd/RiskCatalogBatchCopyButton';
import { RiskCatalogDraggableItem } from '../../../../../risk-catalog-dnd/RiskCatalogDraggableItem';
import { RiskCatalogDropColumn } from '../../../../../risk-catalog-dnd/RiskCatalogDropColumn';
import { RiskCatalogDndDragItem } from '../../../../../risk-catalog-dnd/risk-catalog-dnd.types';
import { catalogControlDisplayName } from '../../../../../catalog-control-display-name.util';
import { filterImplementedControls } from '../../../../../utils/derived-control-scope.util';
import { openFactorLinkedControlIds } from '../../../../../utils/existing-control-correspondence.util';
import { SelectedTableItem } from '../../SelectedTableItem';
import { RiskFactorFieldAiButton } from '../../../../../risk-factors-ai/RiskFactorAiButton';
import { RiskFactorAiPendingList } from '../../../../../risk-factors-ai/RiskFactorAiPendingList';
import { AdmColumnProps } from './types';
import {
  getCharacterizationPlanItemTintSx,
  getDerivedMeasurePlanStatus,
  getDerivedMeasureTooltipPlanStatus,
} from '../../../../../utils/characterization-action-plan-visual';

export const AdmColumn: FC<{ children?: any } & AdmColumnProps> = ({
  handleSelect,
  handleRemove,
  data,
  risk,
  planWorkspaceId,
  readOnly,
}) => {
  const { companyId, userCompanyId } = useGetCompanyId();
  const { onStackOpenModal } = useModal();
  const { isAuthSuccess, isMasterAdmin } = useAuthShow();
  const canUpdate = isAuthSuccess({
    permissions: [PermissionEnum.REC_MED],
    cruds: 'u',
  });
  const batchItems = useMemo((): RiskCatalogDndDragItem[] => {
    return (data?.adms ?? [])
      .filter(
        (adm): adm is IRecMed =>
          !!adm &&
          typeof adm.id === 'string' &&
          !!adm.id &&
          !!catalogControlDisplayName(adm, 'measure'),
      )
      .map((adm) => ({
        kind: 'adm' as const,
        sourceRiskId: risk?.id || '',
        name: catalogControlDisplayName(adm, 'measure'),
        catalogId: adm.id,
        medType: adm.medType || MedTypeEnum.ADM,
      }));
  }, [data?.adms, risk?.id]);

  return (
    <RiskCatalogDropColumn
      kind="adm"
      risk={risk}
      riskData={data as IRiskData}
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
          <MedSelect
            menuProps={{ catalogueLayout: true }}
            disabled={!risk?.id}
            onlyFromActualRisks
            text={'adicionar'}
            renderButton={({ onClick }) => (
              <RiskColumnAddButton
                onClick={onClick}
                disabled={!risk?.id}
                label="Adicionar medida administrativa"
              />
            )}
            tooltipTitle=""
            multiple
            confirmSelectionOnClose={false}
            lockSelected
            selectedMed={(data?.adms ?? [])
              .map((adm) => adm?.id)
              .filter((id): id is string => typeof id === 'string' && !!id)}
            existingControlLinkedIds={openFactorLinkedControlIds(data?.recs)}
            factorRecs={data?.recs}
            factorDataRecs={data?.dataRecs}
            factorDerivedMeasures={data?.riskFactorDataRecDerivedMeasures}
            planWorkspaceId={planWorkspaceId}
            riskIds={[risk?.id || '']}
            risk={risk ? risk : undefined}
            type={MedTypeEnum.ADM}
            onlyInput="adm"
            onCreate={(adm) => {
              if (adm && adm.id && adm.medType === MedTypeEnum.ADM)
                handleSelect(
                  {
                    adms: [adm.id],
                  },
                  adm,
                );

              document.getElementById(IdsEnum.INPUT_MENU_SEARCH)?.click();
            }}
            handleSelect={(options) => {
              const ids = resolveNewCatalogIds(
                options,
                (data?.adms ?? []).map((adm) => adm?.id),
              );
              if (!ids.length) return;
              handleSelect({ adms: ids });
            }}
          />
          <RiskFactorFieldAiButton
            riskId={risk?.id}
            riskName={risk?.name}
            field="existingAdministrativeMeasures"
          />
          <RiskCatalogBulkAddButton
            kind="adm"
            risk={risk}
            riskData={data as IRiskData}
            handleSelect={handleSelect}
          />
          <RiskCatalogBatchCopyButton
            kind="adm"
            risk={risk}
            items={batchItems}
          />
        </Box>
        <RiskCatalogueCardList separated label="controles">
          {data &&
            filterImplementedControls({
              controls: data.adms ?? [],
              getId: (adm) => adm?.id,
              derivedLinks: data.riskFactorDataRecDerivedMeasures,
              workspaceId: planWorkspaceId,
            })
              .filter(
                (adm): adm is IRecMed =>
                  !!adm && typeof adm.id === 'string' && !!adm.id,
              )
              .map((adm) => {
                const measureName = catalogControlDisplayName(adm, 'measure');
                const planStatus = getDerivedMeasurePlanStatus(
                  data as IRiskData,
                  adm.id,
                  planWorkspaceId,
                );
                const planTooltipStatus = getDerivedMeasureTooltipPlanStatus(
                  data as IRiskData,
                  adm.id,
                  planWorkspaceId,
                );
                return (
                  <RiskCatalogDraggableItem
                    key={adm.id}
                    item={{
                      kind: 'adm',
                      sourceRiskId: risk?.id || '',
                      name: measureName,
                      catalogId: adm.id,
                      medType: adm.medType || MedTypeEnum.ADM,
                    }}
                    disabled={!risk?.id || !measureName}
                  >
                    <SelectedTableItem
                      card
                      frameless
                      typePresentation="hidden"
                      catalogueOrigin={{ item: adm, kind: 'control', readOnly }}
                      name={measureName}
                      recType={
                        adm.medType === MedTypeEnum.ADM ||
                        adm.medType === MedTypeEnum.ENG
                          ? adm.medType
                          : undefined
                      }
                      planStatus={planStatus}
                      planTooltipStatus={planTooltipStatus}
                      itemTintSx={getCharacterizationPlanItemTintSx(
                        planTooltipStatus ?? planStatus,
                      )}
                      handleEdit={
                        risk?.id &&
                        !isNaRecMed(measureName) &&
                        canEditCatalogueCard({
                          readOnly,
                          isMaster: isMasterAdmin,
                          canUpdate,
                          system: adm.system,
                          sourceCompanyId: adm.companyId,
                          companyId,
                          userCompanyId,
                        })
                          ? () =>
                              onStackOpenModal<
                                Partial<typeof initialAddRecMedState>
                              >(ModalEnum.ENG_MED_ADD, {
                                edit: true,
                                id: adm.id,
                                companyId: adm.companyId,
                                medName: adm.medName || '',
                                recName: adm.recName || '',
                                status: adm.status,
                                medType: adm.medType || MedTypeEnum.ADM,
                                recType: adm.recType || null,
                                risk: { ...risk, id: adm.riskId || risk.id },
                                riskIds: [adm.riskId || risk.id],
                                riskSubTypeId: adm.riskSubTypeId ?? null,
                                riskScopes: adm.riskScopes ?? [],
                                onlyInput: 'adm',
                              })
                          : undefined
                      }
                      handleRemove={() =>
                        handleRemove({
                          adms: [adm.id],
                        })
                      }
                      trailingAction={
                        <CatalogueCounterpartAction
                          id={adm.id}
                          role="control"
                          readOnly={readOnly}
                        />
                      }
                    />
                  </RiskCatalogDraggableItem>
                );
              })}
        </RiskCatalogueCardList>
        <RiskFactorAiPendingList
          column="adm"
          riskId={risk?.id}
          riskData={data}
          handleSelect={handleSelect}
          readOnly={readOnly}
        />
      </Box>
    </RiskCatalogDropColumn>
  );
};
