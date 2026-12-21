import { Box } from '@mui/material';
import { CampaignCyclesPanel } from '@v2/pages/companies/forms/pages/application/components/CampaignCycles/CampaignCyclesPanel';
import { ExternalPrivacyAuthorization } from '@v2/features/frps-authorization/ExternalPrivacyAuthorization';
import { PsychosocialPrivacyPolicyButton } from '@v2/features/frps-authorization/PsychosocialPrivacyPolicy';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SIconShare } from '@v2/assets/icons/SIconShare/SIconShare';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { ModalKeyEnum, useModal } from '@v2/hooks/useModal';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import { FormApplicationShareModal } from './FormApplicationShareModal';
import { FormApplicationDeleteConfirmModal } from './FormApplicationDeleteConfirmModal';
import { FormApplicationStatusChange } from './FormApplicationStatusChange';
import { FormApplicationStatusEnum } from '@v2/models/form/enums/form-status.enum';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';
import { CampaignBannerAssistant } from './FormCampaignBanner/CampaignBannerAssistant';
import { FormCampaignBanner } from './FormCampaignBanner/FormCampaignBanner';
import { ClosingReviewModal } from './closing-review/ClosingReviewModal';
import { canShowClosingAuditAction } from './closing-review/closing-review-ui.rules';
import { useAccess } from 'core/hooks/useAccess';
import {
  ConsultationLockedAction,
  useFormsConsultation,
} from 'core/constants/useCommercialModuleAccess';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import { useState } from 'react';

const CampaignActionSeparator = () => (
  <Box role="separator" aria-orientation="vertical"
    sx={{ height: 24, borderLeft: 1, borderColor: 'text.secondary', mx: 3, flexShrink: 0, alignSelf: 'center' }} />
);

export const FormApplicationActionsBar = ({
  formApplication,
  companyId,
  modelQuestionCount,
}: {
  formApplication: FormApplicationReadModel;
  companyId: string;
  modelQuestionCount?: number | null;
}) => {
  const { openModal, closeModal } = useModal();
  const { isMaster } = useAccess();
  const formsConsultation = useFormsConsultation(companyId);
  const [auditOpen, setAuditOpen] = useState(false);
  const showAuditAction = canShowClosingAuditAction({
    isMaster,
    formType: formApplication.form?.type,
    isShareableLink: formApplication.isShareableLink,
  });

  const handleOpenShareModal = () => {
    openModal(
      ModalKeyEnum.FORM_APPLICATION_SHARE,
      <FormApplicationShareModal
        formApplication={formApplication}
        onClose={() => closeModal(ModalKeyEnum.FORM_APPLICATION_SHARE)}
      />,
    );
  };

  const handleOpenDeleteModal = () => {
    openModal(
      ModalKeyEnum.FORM_APPLICATION_DELETE_CONFIRM,
      <FormApplicationDeleteConfirmModal
        formApplication={formApplication}
        companyId={companyId}
        onClose={() => closeModal(ModalKeyEnum.FORM_APPLICATION_DELETE_CONFIRM)}
      />,
    );
  };

  const isSharable =
    formApplication.isShareableLink || formApplication.isTesting || true;

  return (
    <SFlex
      gap={4}
      flexWrap="nowrap"
      alignItems="center"
      justifyContent="flex-end"
      sx={{
        flex: '0 0 auto',
        minWidth: 0,
        '& > *': { flexShrink: 0 },
      }}
    >
      <PsychosocialPrivacyPolicyButton />
      {formApplication.form?.type === FormTypeEnum.PSYCHOSOCIAL && (
        <ExternalPrivacyAuthorization
          companyId={companyId}
          presentation="action"
          onApplied={() => undefined}
        />
      )}
      <CampaignActionSeparator />
      {isSharable && (
        <SActionButton
          appearance="command"
          startIcon={<SIconShare fontSize={18} />}
          onClick={handleOpenShareModal}
        >
          Compartilhar
        </SActionButton>
      )}
      {formApplication.form?.type === FormTypeEnum.PSYCHOSOCIAL && (
        <FormCampaignBanner
          formApplication={formApplication}
          companyId={companyId}
          modelQuestionCount={modelQuestionCount}
        />
      )}
      {formApplication.form?.type !== FormTypeEnum.PSYCHOSOCIAL && (
        <CampaignBannerAssistant
          formApplication={formApplication}
          companyId={companyId}
          modelQuestionCount={modelQuestionCount}
        />
      )}
      {showAuditAction && <CampaignActionSeparator />}
      {showAuditAction && (
        <SActionButton
          appearance="command"
          startIcon={<FactCheckOutlinedIcon sx={{ fontSize: 18 }} />}
          onClick={() => setAuditOpen(true)}
        >
          Auditar consistência
        </SActionButton>
      )}
      <CampaignCyclesPanel actionsOnly hideFeedback companyId={companyId} applicationId={formApplication.id} />
      <CampaignActionSeparator />
      <Box sx={{ flexShrink: 0 }}>
      <FormApplicationStatusChange
        formApplication={formApplication}
        companyId={companyId}
      />
      </Box>
      {formApplication.status === FormApplicationStatusEnum.CANCELED && (
        <ConsultationLockedAction locked={formsConsultation}>
          <SButton
            text="Excluir"
            variant="outlined"
            color="danger"
            disabled={formsConsultation}
            onClick={handleOpenDeleteModal}
          />
        </ConsultationLockedAction>
      )}
      {showAuditAction && (
        <ClosingReviewModal
          open={auditOpen}
          mode="audit"
          companyId={companyId}
          applicationId={formApplication.id}
          onClose={() => setAuditOpen(false)}
        />
      )}
    </SFlex>
  );
};
