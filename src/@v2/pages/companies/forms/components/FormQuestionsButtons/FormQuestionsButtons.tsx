import { Box, Tooltip, Typography, useTheme } from '@mui/material';
import { COMMERCIAL_MODULE_CONSULTATION_TOOLTIP } from 'core/constants/useCommercialModuleAccess';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import { FieldErrors } from 'react-hook-form';
import { IFormModelForms } from '../../pages/model/schemas/form-model.schema';

export const FormQuestionsButtons = ({
  onSubmit,
  onSubmitAndExit,
  onCancel,
  errors,
  loading = false,
  isDirty,
  showSaveAndExit = false,
  saveLocked = false,
}: {
  onSubmit: () => Promise<void> | void;
  onSubmitAndExit?: () => Promise<void> | void;
  onCancel: () => void;
  errors: FieldErrors<IFormModelForms> | FieldErrors<Record<string, unknown>>;
  loading?: boolean;
  isDirty?: boolean;
  showSaveAndExit?: boolean;
  saveLocked?: boolean;
}) => {
  const theme = useTheme();
  const errorText =
    theme.palette.mode === 'dark' ? 'error.light' : 'error.dark';
  const { showConfirmation } = useConfirmationModal();

  const handleCancel = async () => {
    if (isDirty === false) {
      onCancel();
      return;
    }

    const confirmed = await showConfirmation({
      title: 'Cancelar Formulário',
      message:
        'Tem certeza que deseja cancelar? Todas as alterações serão perdidas.',
      confirmText: 'Sim, Cancelar',
      cancelText: 'Continuar Editando',
      variant: 'warning',
    });

    if (confirmed) {
      onCancel();
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <Box sx={{ pb: { xs: '80px', sm: '24px' } }}>
      {hasErrors && (
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'schema.red',
            backgroundColor: 'schema.redFade',
            p: 3,
            borderRadius: 1,
            my: 8,
          }}
        >
          <Typography color={errorText} fontSize={14} fontWeight={600} mb={1}>
            Erro de Validação
          </Typography>
          <Typography color={errorText} fontSize={13} mb={2}>
            Alguns campos estão faltando ou incorretos. Verifique os erros
            destacados no formulário.
          </Typography>

          <Box>
            {Object.entries(errors).map(([fieldPath, error]) => (
              <Typography
                key={fieldPath}
                color={errorText}
                fontSize={12}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 0.5,
                }}
              >
                <span>•</span>
                <span>
                  {fieldPath.includes('options')
                    ? 'Opção sem label válido'
                    : error?.message || 'Campo inválido'}
                </span>
              </Typography>
            ))}
          </Box>
        </Box>
      )}

      <SFlex justifyContent="flex-end" gap={3} mt={6} flexWrap="wrap">
        <SActionButton
          appearance="brand-light"
          onClick={handleCancel}
          disabled={loading}
          sx={{ ml: 'auto', minWidth: '140px' }}
        >
          Cancelar
        </SActionButton>
        <Tooltip title={saveLocked ? COMMERCIAL_MODULE_CONSULTATION_TOOLTIP : ''}>
          <span>
            <SActionButton
              appearance={showSaveAndExit ? 'brand-light' : 'brand-heavy'}
              onClick={onSubmit}
              loading={loading}
              disabled={saveLocked}
              sx={{ minWidth: '140px' }}
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </SActionButton>
          </span>
        </Tooltip>
        {showSaveAndExit && (
          <Tooltip title={saveLocked ? COMMERCIAL_MODULE_CONSULTATION_TOOLTIP : ''}>
            <span>
              <SActionButton
                appearance="brand-heavy"
                onClick={onSubmitAndExit}
                loading={loading}
                disabled={saveLocked}
                sx={{ minWidth: '140px' }}
              >
                {loading ? 'Salvando...' : 'Salvar e sair'}
              </SActionButton>
            </span>
          </Tooltip>
        )}
      </SFlex>
    </Box>
  );
};
