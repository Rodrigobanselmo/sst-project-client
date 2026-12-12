import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import React, { FC, useEffect, useMemo } from 'react';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { IconButton, Box } from '@mui/material';

import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
  Typography,
} from '@mui/material';
import { FormProvider, useForm } from 'react-hook-form';
import { useSnackbar } from 'notistack';

import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SInputMultilineForm } from '@v2/components/forms/controlled/SInputMultilineForm/SInputMultilineForm';
import { SSearchSelectForm } from '@v2/components/forms/controlled/SSearchSelectForm/SSearchSelectForm';
import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import { SystemAiPromptKeyEnum } from '@v2/constants/enums/system-ai-prompt-key.enum';
import {
  AI_MODEL_OPTIONS,
  type AiModelOption,
} from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormRisksAnalysis/ai-model-options';
import { useFetchSystemAiPrompt } from '@v2/services/forms/system-ai-prompt/hooks/useFetchSystemAiPrompt';
import { useMutateUpsertSystemAiPrompt } from '@v2/services/forms/system-ai-prompt/hooks/useMutateUpsertSystemAiPrompt';
import { getSystemAiPromptErrorMessage } from '@v2/services/forms/system-ai-prompt/utils/system-ai-prompt-error.utils';

import type { SystemAiMasterConfig } from '../AiActionButtonGroup/system-ai-master-config.types';

type SystemAiPromptConfigForm = {
  customPrompt?: string;
  model?: AiModelOption;
};

export type SystemAiPromptConfigDialogProps = {
  additionalSettings?: React.ReactNode;
  open: boolean;
  showCloseButton?: boolean;
  onClose: () => void;
  onApply: (config: SystemAiMasterConfig) => void;
  title: string;
  description?: string;
  promptKey?: SystemAiPromptKeyEnum;
  factoryDefaultPrompt?: string;
  /**
   * Session-applied MASTER overrides (from a previous "Aplicar configuração").
   * When present, takes precedence over persisted SystemAiPrompt / factory on open.
   */
  initialConfig?: SystemAiMasterConfig;
  /**
   * Valor inicial do seletor quando ainda não há model aplicado na sessão.
   * Ausente = legado gpt-4o-mini (demais consumidores). Operacional GSE/Elemento passa gpt-5-mini.
   */
  defaultModelValue?: string;
  modelOptions?: AiModelOption[];
  promptLabel?: string;
  showPrompt?: boolean;
  modelLabel?: string;
  modelPlaceholder?: string;
  showSaveDefault?: boolean;
  saveDefaultConfirmMessage?: string;
  showRestoreDefault?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  promptMinRows?: number;
  promptMaxRows?: number;
};

/** Default legado do diálogo compartilhado — não alterar sem avaliar FRPS e outros assistentes. */
const LEGACY_DEFAULT_MODEL =
  AI_MODEL_OPTIONS.find((option) => option.value === 'gpt-4o-mini') ??
  AI_MODEL_OPTIONS[0];

function resolveFormDefaultModel(
  defaultModelValue?: string,
  options = AI_MODEL_OPTIONS,
): AiModelOption {
  if (!defaultModelValue?.trim()) return LEGACY_DEFAULT_MODEL;
  return (
    options.find((option) => option.value === defaultModelValue.trim()) ??
    LEGACY_DEFAULT_MODEL
  );
}

export const SystemAiPromptConfigDialog: FC<
  SystemAiPromptConfigDialogProps
> = ({
  open,
  showCloseButton = false,
  additionalSettings,
  onClose,
  onApply,
  title,
  description,
  promptKey,
  factoryDefaultPrompt = '',
  initialConfig,
  defaultModelValue,
  modelOptions = AI_MODEL_OPTIONS,
  promptLabel = 'Prompt do sistema',
  showPrompt = true,
  modelLabel = 'Modelo de IA',
  modelPlaceholder = 'Selecione o modelo de IA',
  showSaveDefault = Boolean(promptKey),
  saveDefaultConfirmMessage,
  showRestoreDefault = Boolean(promptKey),
  maxWidth = 'md',
  promptMinRows = 8,
  promptMaxRows = 24,
}) => {
  const { showConfirmation } = useConfirmationModal();
  const { enqueueSnackbar } = useSnackbar();
  const formDefaultModel = useMemo(
    () => resolveFormDefaultModel(defaultModelValue, modelOptions),
    [defaultModelValue, modelOptions],
  );
  const methods = useForm<SystemAiPromptConfigForm>({
    defaultValues: {
      customPrompt: factoryDefaultPrompt,
      model: formDefaultModel,
    },
  });
  const { handleSubmit, reset, getValues, setValue } = methods;

  const fetchEnabled = open && Boolean(promptKey);
  const {
    data: systemAiPrompt,
    isLoading: isLoadingSystemAiPrompt,
    isError: isSystemAiPromptError,
    error: systemAiPromptError,
  } = useFetchSystemAiPrompt(
    promptKey ?? SystemAiPromptKeyEnum.RISK_SOURCES_RECOMMENDATIONS,
    fetchEnabled,
  );

  const {
    mutate: mutateUpsertSystemAiPrompt,
    isPending: isSavingDefaultPrompt,
  } = useMutateUpsertSystemAiPrompt();

  const factoryDefaultContent = useMemo(() => {
    if (promptKey) {
      return systemAiPrompt?.defaultContent?.trim() || factoryDefaultPrompt;
    }

    return factoryDefaultPrompt;
  }, [factoryDefaultPrompt, promptKey, systemAiPrompt?.defaultContent]);

  const resolveModelOption = (modelValue?: string): AiModelOption => {
    if (!modelValue) return getValues('model') ?? formDefaultModel;
    return (
      modelOptions.find((option) => option.value === modelValue) ??
      getValues('model') ??
      formDefaultModel
    );
  };

  useEffect(() => {
    if (!open) return;

    const sessionPrompt = initialConfig?.customPrompt?.trim();
    const sessionModel = resolveModelOption(initialConfig?.model);
    /** Com defaultModelValue, sem model na sessão → padrão pedido; senão preserva legado. */
    const emptySessionModel = defaultModelValue
      ? formDefaultModel
      : (getValues('model') ?? formDefaultModel);

    // Session-applied config wins over persisted SystemAiPrompt / factory.
    if (sessionPrompt || initialConfig?.model) {
      reset({
        customPrompt:
          sessionPrompt ||
          systemAiPrompt?.content ||
          factoryDefaultContent ||
          getValues('customPrompt') ||
          '',
        model: sessionModel,
      });
      return;
    }

    if (promptKey && systemAiPrompt) {
      reset({
        customPrompt: systemAiPrompt.content || factoryDefaultContent,
        model: emptySessionModel,
      });
      return;
    }

    if (!promptKey && !isLoadingSystemAiPrompt) {
      reset({
        customPrompt: getValues('customPrompt') ?? factoryDefaultContent,
        model: emptySessionModel,
      });
      return;
    }

    if (promptKey && !isLoadingSystemAiPrompt) {
      reset({
        customPrompt: factoryDefaultContent,
        model: emptySessionModel,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- getValues/resolveModelOption are stable enough; avoid reset loops
  }, [
    defaultModelValue,
    factoryDefaultContent,
    formDefaultModel,
    initialConfig?.customPrompt,
    initialConfig?.model,
    isLoadingSystemAiPrompt,
    open,
    promptKey,
    reset,
    systemAiPrompt,
  ]);
  const handleSaveDefaultPrompt = async () => {
    if (!promptKey) return;

    const content = getValues('customPrompt')?.trim();
    if (!content) {
      enqueueSnackbar('O prompt não pode estar vazio.', { variant: 'warning' });
      return;
    }

    const confirmed = await showConfirmation({
      title: 'Definir como prompt padrão',
      message:
        saveDefaultConfirmMessage ??
        'O conteúdo atual será salvo como prompt padrão do sistema. Deseja continuar?',
      confirmText: 'Salvar',
      cancelText: 'Cancelar',
      variant: 'warning',
    });

    if (!confirmed) return;

    mutateUpsertSystemAiPrompt({
      key: promptKey,
      content,
    });
  };

  const handleRestoreDefaultPrompt = () => {
    if (!factoryDefaultContent) {
      enqueueSnackbar('Prompt padrão de fábrica não disponível.', {
        variant: 'warning',
      });
      return;
    }

    setValue('customPrompt', factoryDefaultContent);
    enqueueSnackbar('Prompt padrão restaurado no editor.', { variant: 'info' });
  };

  const onSubmit = (formData: SystemAiPromptConfigForm) => {
    onApply({
      customPrompt: showPrompt
        ? formData.customPrompt?.trim() || undefined
        : undefined,
      model: formData.model?.value,
    });
    enqueueSnackbar('Configuração aplicada para esta sessão.', {
      variant: 'success',
    });
    onClose();
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // MUI Dialog portals to document.body, but React still bubbles submit through the
    // React tree. This dialog is often rendered under another <form> (e.g. Caracterização
    // SModalPaper). Without stopPropagation, "Aplicar configuração" submits the parent
    // form and can close the whole characterization modal (saveRef default = false → onClose).
    event.preventDefault();
    event.stopPropagation();
    void handleSubmit(onSubmit)(event);
  };

  const fetchErrorMessage =
    promptKey && isSystemAiPromptError
      ? getSystemAiPromptErrorMessage(systemAiPromptError as Error)
      : null;

  const hasSessionAppliedConfig = Boolean(
    initialConfig?.customPrompt?.trim() || initialConfig?.model,
  );

  // Session override can be shown immediately; still fetch for restore/save-default baseline.
  const isLoadingPrompt =
    Boolean(promptKey) && isLoadingSystemAiPrompt && !hasSessionAppliedConfig;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{
        sx: {
          ...roundedModalSurfaceSx,
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
          '& .MuiButton-root': {
            borderRadius: '999px',
            textTransform: 'none',
            boxShadow: 'none',
          },
          '& .MuiIconButton-root': { borderRadius: '50%' },
          '& .MuiOutlinedInput-root.MuiInputBase-multiline': {
            borderRadius: '20px',
          },
        },
      }}
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleFormSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <DialogTitle sx={{ color: 'text.primary', px: 8, pt: 8, pb: 4 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 6,
              }}
            >
              <span>{title}</span>
              {showCloseButton && (
                <IconButton
                  aria-label="Fechar configuração"
                  onClick={onClose}
                  sx={{ color: 'text.primary', mt: -2, mr: -2 }}
                >
                  <CloseRounded />
                </IconButton>
              )}
            </Box>
          </DialogTitle>
          <DialogContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              px: 8,
              pt: '12px !important',
              '& .MuiFormHelperText-root:not(.Mui-error)': {
                color: 'text.secondary',
              },
            }}
          >
            {additionalSettings}
            {description && (
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            )}
            {fetchErrorMessage && (
              <Alert severity="warning">{fetchErrorMessage}</Alert>
            )}
            <SSearchSelectForm
              name="model"
              label={modelLabel}
              placeholder={modelPlaceholder}
              options={modelOptions}
              getOptionLabel={(option) => option.label}
              getOptionValue={(option) => option.value}
            />
            {showPrompt &&
              (isLoadingPrompt ? (
                <Skeleton variant="rectangular" height={320} />
              ) : (
                <SInputMultilineForm
                  name="customPrompt"
                  label={promptLabel}
                  placeholder={
                    promptKey
                      ? 'Carregando prompt padrão do sistema...'
                      : 'Digite instruções específicas para a análise de IA...'
                  }
                  fullWidth
                  inputProps={{
                    minRows: promptMinRows,
                    maxRows: promptMaxRows,
                  }}
                />
              ))}
          </DialogContent>
          <DialogActions
            sx={{
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 6,
              px: 8,
              pb: 8,
              pt: 6,
              flexShrink: 0,
            }}
          >
            {showSaveDefault || showRestoreDefault ? (
              <SFlex gap={4} flexWrap="wrap">
                {showSaveDefault && (
                  <SActionButton
                    appearance="glass"
                    loading={isSavingDefaultPrompt}
                    disabled={isLoadingPrompt}
                    type="button"
                    onClick={() => void handleSaveDefaultPrompt()}
                  >
                    Definir como prompt padrão
                  </SActionButton>
                )}
                {showRestoreDefault && (
                  <SActionButton
                    type="button"
                    appearance="glass"
                    disabled={isLoadingPrompt}
                    onClick={handleRestoreDefaultPrompt}
                  >
                    Restaurar prompt padrão
                  </SActionButton>
                )}
              </SFlex>
            ) : (
              <span />
            )}
            <SModalButtons
              mt={0}
              sx={{ ml: 'auto', width: 'auto' }}
              onClose={onClose}
              buttons={[
                { text: 'Cancelar', type: 'button' },
                {
                  text: 'Aplicar configuração',
                  type: 'button',
                  disabled: isLoadingPrompt,
                  onClick: () => void handleSubmit(onSubmit)(),
                },
              ]}
            />
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
};
