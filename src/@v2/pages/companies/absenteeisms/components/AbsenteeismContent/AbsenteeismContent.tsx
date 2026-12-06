import { useRouter } from 'next/router';

import { useAuthShow } from 'components/molecules/SAuthShow';
import { ModalAddAbsenteeism } from 'components/organisms/modals/ModalAddAbsenteeism/ModalAddAbsenteeism';
import {
  ModalEditEmployee,
  StackModalEditEmployee,
} from 'components/organisms/modals/ModalEditEmployee/ModalEditEmployee';
import { AbsenteeismsTable } from 'components/organisms/tables/AbsenteeismTable';
import { PermissionEnum } from 'project/enum/permission.enum';
import { AbsenteeismDashboard } from '../AbsenteeismDashboard/AbsenteeismDashboard';

export const AbsenteeismContent = ({ companyId }: { companyId: string }) => {
  const router = useRouter();
  const { isAuthSuccess, isMasterAdmin } = useAuthShow();

  const hasMetricsPermission = isAuthSuccess({
    permissions: [PermissionEnum.ABSENTEEISM_METRICS],
  });

  return (
    <>
      {/* -//! remove need to change to new format, refactor users table */}
      <ModalAddAbsenteeism />
      <ModalEditEmployee />
      <StackModalEditEmployee />
      {/* -//! remove */}

      {router.query.absenteeismsTab === 'metricas' &&
      (hasMetricsPermission || isMasterAdmin) ? (
        <AbsenteeismDashboard companyId={companyId} />
      ) : (
        <AbsenteeismsTable />
      )}
    </>
  );
};
