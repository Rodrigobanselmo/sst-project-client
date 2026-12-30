import type { IEpi } from 'core/interfaces/api/IEpi';
/** Updates only existing EPI links; measurements, activities and conclusions are never submitted. */
export function linkedEpiEditPayload(
  row: any,
  epis: IEpi[],
  epiId: number,
  updated: Partial<IEpi>,
  companyId: string | undefined,
  workspaceId: string | undefined,
) {
  if (
    !row?.id ||
    !row?.riskFactorGroupDataId ||
    !companyId ||
    !workspaceId ||
    row.canEditOnThisEntity === false ||
    !epis.some((e) => e.id === epiId) ||
    updated.epiRiskData?.epiId !== epiId ||
    epis.some((e) => e.epiRiskData?.epiId !== e.id) ||
    new Set(epis.map((e) => e.id)).size !== epis.length
  )
    throw new Error(
      'O vínculo do EPI mudou ou não está disponível para edição. Reabra a avaliação.',
    );
  return {
    id: row.id,
    companyId,
    workspaceId,
    riskFactorGroupDataId: row.riskFactorGroupDataId,
    riskId: row.riskId,
    homogeneousGroupId: row.homogeneousGroupId,
    hierarchyId: row.hierarchyId,
    epis: epis.map((e) =>
      e.id === epiId
        ? { ...e.epiRiskData, ...updated.epiRiskData }
        : e.epiRiskData,
    ),
    keepEmpty: true,
  };
}
