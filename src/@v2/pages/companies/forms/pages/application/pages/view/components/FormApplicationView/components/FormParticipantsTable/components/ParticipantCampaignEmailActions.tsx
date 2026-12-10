import { Box, useTheme } from '@mui/material';
import { useCallback } from 'react';
import { STableButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/STableButton';
import { SIconEmail } from '@v2/assets/icons/SIconEmail/SIconEmail';
import { ModalKeyEnum, useModal } from '@v2/hooks/useModal';
import { useAccess } from 'core/hooks/useAccess';
import { FormApplicationStatusEnum } from '@v2/models/form/enums/form-status.enum';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import { resolveClientFormReminderLimit } from '@v2/models/form/helpers/resolve-form-reminder-limit';
import { useSendFormReminderFlow } from '@v2/services/forms/form-participants/send-form-reminder';
import { useFormParticipantsActions } from '../hooks/useFormParticipantsActions';
import { GrantFormReminderLimitModal } from './GrantFormReminderLimitModal';
import {
  COMMERCIAL_MODULE_CONSULTATION_TOOLTIP,
  useFormsConsultation,
} from 'core/constants/useCommercialModuleAccess';
export function ParticipantCampaignEmailActions({
  companyId,
  applicationId,
  formApplication,
}: {
  companyId: string;
  applicationId: string;
  formApplication?: FormApplicationReadModel;
}) {
  const formsConsultation = useFormsConsultation(companyId);
  const { palette } = useTheme();
  const { isMaster } = useAccess();
  const { openModal, closeModal } = useModal();
  const { onSendFormEmail, sendFormEmailMutation } = useFormParticipantsActions(
    { companyId, applicationId },
  );
  // Check if form is accepting responses
  const isAcceptingResponses =
    formApplication?.status === FormApplicationStatusEnum.PROGRESS;

  const reminderCount = formApplication?.reminderCount ?? 0;
  const reminderLimit = resolveClientFormReminderLimit({
    reminderLimit: formApplication?.reminderLimit,
    additionalReminderLimit: formApplication?.additionalReminderLimit,
  });
  const isReminderLimitReached = reminderCount >= reminderLimit;

  const { sendReminder, isSending: isSendingReminder } =
    useSendFormReminderFlow();

  const handleSendReminder = useCallback(() => {
    if (!formApplication) return;

    void sendReminder({
      companyId,
      applicationId,
      reminderCount,
      reminderLimit,
      isAcceptingResponses,
    });
  }, [
    applicationId,
    companyId,
    formApplication,
    isAcceptingResponses,
    reminderCount,
    reminderLimit,
    sendReminder,
  ]);

  const handleOpenGrantReminderLimit = useCallback(() => {
    if (!formApplication) return;

    openModal(
      ModalKeyEnum.FORM_APPLICATION_GRANT_REMINDER_LIMIT,
      <GrantFormReminderLimitModal
        companyId={companyId}
        applicationId={applicationId}
        reminderCount={reminderCount}
        reminderLimit={reminderLimit}
        onClose={() =>
          closeModal(ModalKeyEnum.FORM_APPLICATION_GRANT_REMINDER_LIMIT)
        }
      />,
    );
  }, [
    applicationId,
    closeModal,
    companyId,
    formApplication,
    openModal,
    reminderCount,
    reminderLimit,
  ]);

  if (formApplication?.isShareableLink) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        ml: 'auto',
        alignSelf: 'flex-start',
      }}
    >
      <STableButton
        onClick={() => onSendFormEmail()}
        text="Enviar Todos os Emails"
        icon={<SIconEmail fontSize="16px" />}
        color="normal"
        schema={{
          color: 'text.primary',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
        textProps={{ color: 'inherit' }}
        buttonProps={{
          sx: {
            borderRadius: '999px',
            transition:
              'border-color 150ms ease, color 150ms ease, background-color 150ms ease',
            '&:hover, &:focus-visible': {
              borderColor: 'primary.main',
              color: 'primary.main',
              backgroundColor: 'action.hover',
            },
            '&&.Mui-disabled': {
              backgroundColor: 'transparent',
              borderColor: 'divider',
              color: 'text.secondary',
            },
            '& .MuiIcon-root, & .MuiSvgIcon-root': { color: 'inherit' },
          },
        }}
        loading={sendFormEmailMutation.isPending}
        disabled={formsConsultation || !isAcceptingResponses}
        tooltip={
          formsConsultation
            ? COMMERCIAL_MODULE_CONSULTATION_TOOLTIP
            : isAcceptingResponses
            ? 'Enviar email para todos os participantes'
            : 'Formulário não está aceitando respostas'
        }
      />
      <STableButton
        onClick={handleSendReminder}
        text={`Enviar Reforço (${reminderCount}/${reminderLimit})`}
        icon={<SIconEmail fontSize="16px" />}
        color="normal"
        schema={{
          color: 'text.primary',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
        textProps={{ color: 'inherit' }}
        buttonProps={{
          sx: {
            borderRadius: '999px',
            transition:
              'border-color 150ms ease, color 150ms ease, background-color 150ms ease',
            '&:hover, &:focus-visible': {
              borderColor: 'primary.main',
              color: 'primary.main',
              backgroundColor: 'action.hover',
            },
            '&&.Mui-disabled': {
              backgroundColor: 'transparent',
              borderColor: 'divider',
              color: 'text.secondary',
            },
            '& .MuiIcon-root, & .MuiSvgIcon-root': { color: 'inherit' },
          },
        }}
        loading={isSendingReminder}
        disabled={formsConsultation || !isAcceptingResponses || isReminderLimitReached}
        tooltip={
          formsConsultation
            ? COMMERCIAL_MODULE_CONSULTATION_TOOLTIP
            : isReminderLimitReached
            ? `Limite de ${reminderLimit} rodadas de reforço atingido`
            : !isAcceptingResponses
              ? 'Formulário não está aceitando respostas'
              : 'Após o envio inicial, envia reforço por e-mail a participantes sem resposta registrada.'
        }
      />
      {isMaster && (
        <STableButton
          onClick={handleOpenGrantReminderLimit}
          text="Liberar reforços"
          color="primary"
          schema={{
            color: palette.mode === 'dark' ? 'primary.main' : '#806300',
            borderColor: palette.mode === 'dark' ? 'primary.main' : '#a67c00',
            backgroundColor: 'transparent',
          }}
          textProps={{ color: 'inherit' }}
          buttonProps={{
            sx: {
              borderRadius: '999px',
              '&:hover': { backgroundColor: 'action.hover' },
              '&&.Mui-disabled': {
                backgroundColor: 'transparent',
                borderColor: 'divider',
                color: 'text.secondary',
              },
            },
          }}
          disabled={formsConsultation || !formApplication}
          tooltip={
            formsConsultation
              ? COMMERCIAL_MODULE_CONSULTATION_TOOLTIP
              : 'Liberar reforços adicionais nesta campanha (somente Master)'
          }
        />
      )}
    </Box>
  );
}
