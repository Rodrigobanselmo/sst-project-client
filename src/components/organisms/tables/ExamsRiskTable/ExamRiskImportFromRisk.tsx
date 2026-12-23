import { useEffect, useState, type ReactNode } from 'react';
import FileCopyOutlinedIcon from '@mui/icons-material/InputOutlined';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { PermissionEnum } from 'project/enum/permission.enum';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { CopyExamRiskFromRiskDialog } from 'components/organisms/modals/ModalEditExamRisk/components/CopyExamRiskFromRiskDialog';
import type { ICompanyExamRiskCoverageItem as Item } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';

export function ExamRiskImportFromRisk({
  data,
  companyId,
  workspaceId,
  onSaved,
  onMessage,
  children,
}: {
  data: Item;
  companyId: string;
  workspaceId?: string;
  onSaved: () => Promise<void>;
  onMessage: (message: string) => void;
  children?: (action: ReactNode, libraryAction: ReactNode) => ReactNode;
}) {
  const { isAuthSuccess, isMasterAdmin } = useAuthShow();
  const allowed =
    Boolean(companyId) &&
    isAuthSuccess({ permissions: [PermissionEnum.EXAM_RISK], cruds: 'c' });
  const [open, setOpen] = useState<false | 'company' | 'library'>(false);
  useEffect(() => setOpen(false), [companyId, workspaceId, data.riskId]);
  const action = allowed ? (
    <SActionButton
      appearance="command"
      startIcon={<FileCopyOutlinedIcon />}
      aria-label="Importar de outro risco para a empresa"
      onClick={() => setOpen('company')}
    >
      Importar de outro risco
    </SActionButton>
  ) : null;
  const libraryAction = allowed && isMasterAdmin ? (
    <SActionButton appearance="command" startIcon={<FileCopyOutlinedIcon />}
      aria-label="Importar de outro risco para a Biblioteca"
      onClick={() => setOpen('library')}>
      Importar de outro risco
    </SActionButton>
  ) : null;
  return (
    <>
      {children ? children(action, libraryAction) : action}
      {allowed && open && (
        <CopyExamRiskFromRiskDialog
          open
          companyId={companyId}
          targetRiskId={data.riskId}
          targetRiskName={data.riskName}
          targetQuantitativeApplicable={data.quantitativeLimitApplicable}
          isMasterAdmin={isMasterAdmin}
          allowLibraryPublication={false}
          libraryOnly={open === 'library'}
          onClose={() => setOpen(false)}
          onSuccess={() => {
            void onSaved().catch(() =>
              onMessage(
                'Importação concluída. Atualize a página para recarregar a comparação.',
              ),
            );
          }}
        />
      )}
    </>
  );
}
