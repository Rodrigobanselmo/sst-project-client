import { SModalButtons } from 'components/molecules/SModal';
import { modalActionAppearance } from 'components/molecules/SModal/components/SModalButtons/appearance';
import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { FC, useEffect } from 'react';

import {
  Alert,
  Dialog,
  DialogContent,
  DialogTitle,
  Skeleton,
  Typography,
} from '@mui/material';
import { FormProvider, useForm } from 'react-hook-form';
import { useSnackbar } from 'notistack';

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

export type HoMethodImportAiMasterConfig = {
  customPrompt?: string;
  model?: string;
};

type FormValues = {
  customPrompt?: string;
  model?: AiModelOption;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onApply: (config: HoMethodImportAiMasterConfig) => void;
};

const PROMPT_KEY = SystemAiPromptKeyEnum.HO_METHOD_IMPORT_AI_REVIEW;
const DEFAULT_MODEL =
  AI_MODEL_OPTIONS.find((option) => option.value === 'gpt-4o-mini') ??
  AI_MODEL_OPTIONS[0];

export const HoMethodImportAiMasterConfigDialog: FC<Props> = ({
  open,
  onClose,
  onApply,
}) => {
  const { showConfirmation } = useConfirmationModal();
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm<FormValues>({
    defaultValues: {
      customPrompt: '',
      model: DEFAULT_MODEL,
    },
  });
  const { handleSubmit, reset, getValues, setValue } = methods;

  const {
    data: systemAiPrompt,
    isLoading: isLoadingSystemAiPrompt,
    isError: isSystemAiPromptError,
    error: systemAiPromptError,
  } = useFetchSystemAiPrompt(PROMPT_KEY, open);

  const {
    mutate: mutateUpsertSystemAiPrompt,
    isPending: isSavingDefaultPrompt,
  } = useMutateUpsertSystemAiPrompt();

  const factoryDefaultContent = systemAiPrompt?.defaultContent?.trim() ?? '';

  useEffect(() => {
    if (!open) return;

    if (systemAiPrompt) {
      reset({
        customPrompt: systemAiPrompt.content || factoryDefaultContent,
        model: getValues('model') ?? DEFAULT_MODEL,
      });
      return;
    }

    if (!isLoadingSystemAiPrompt) {
      reset({
        customPrompt: factoryDefaultContent,
        model: getValues('model') ?? DEFAULT_MODEL,
      });
    }
  }, [
    factoryDefaultContent,
    getValues,
    isLoadingSystemAiPrompt,
    open,
    reset,
    systemAiPrompt,
  ]);

  const handleSaveDefaultPrompt = async () => {
    const content = getValues('customPrompt')?.trim();
    if (!content) {
      enqueueSnackbar('O prompt não pode estar vazio.', { variant: 'warning' });
      return;
    }

    const confirmed = await showConfirmation({
      title: 'Definir como prompt padrão',
      message:
        'O conteúdo atual será salvo como prompt padrão do sistema para análise assistida de importação HO. Deseja continuar?',
      confirmText: 'Salvar',
      cancelText: 'Cancelar',
      variant: 'warning',
    });

    if (!confirmed) return;

    mutateUpsertSystemAiPrompt({
      key: PROMPT_KEY,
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

  const onSubmit = (formData: FormValues) => {
    onApply({
      customPrompt: formData.customPrompt?.trim() || undefined,
      model: formData.model?.value,
    });
    enqueueSnackbar('Configuração aplicada para esta sessão.', {
      variant: 'success',
    });
    onClose();
  };

  const fetchErrorMessage = isSystemAiPromptError
    ? getSystemAiPromptErrorMessage(systemAiPromptError as Error)
    : null;

  return (
    <Dialog
      PaperProps={{
        sx: {
          ...roundedModalSurfaceSx,
          '& .MuiTypography-body2, & .MuiDialogTitle-root, & .MuiFormLabel-root:not(.Mui-error), & .MuiFormControlLabel-root, & .MuiFormControlLabel-label':
            { color: 'text.primary' },
          '& .MuiTypography-caption, & .MuiFormHelperText-root:not(.Mui-error)':
            { color: 'text.secondary' },
        },
      }}
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>Configurar IA — importação de métodos HO</DialogTitle>
          <DialogContent
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <Typography variant="body2" color="text.secondary">
              Configuração central para análise assistida de PDFs de métodos
              NIOSH/NMAM.
            </Typography>
            {fetchErrorMessage && (
              <Alert severity="warning">{fetchErrorMessage}</Alert>
            )}
            <SSearchSelectForm
              name="model"
              label="Modelo de IA"
              placeholder="Selecione o modelo de IA"
              options={AI_MODEL_OPTIONS}
              getOptionLabel={(option) => option.label}
              getOptionValue={(option) => option.value}
            />
            {isLoadingSystemAiPrompt ? (
              <Skeleton variant="rectangular" height={320} />
            ) : (
              <SInputMultilineForm
                name="customPrompt"
                label="Prompt do sistema"
                placeholder="Carregando prompt padrão do sistema..."
                fullWidth
                inputProps={{ minRows: 8, maxRows: 24 }}
              />
            )}
          </DialogContent>
          <SModalButtons
            buttons={[]}
            mt={0}
            px={12}
            py={8}
            sx={{ justifyContent: 'space-between', px: 3 }}
          >
            <SFlex gap={2}>
              <SActionButton
                appearance="glass"
                loading={isSavingDefaultPrompt}
                disabled={isLoadingSystemAiPrompt}
                type="button"
                onClick={() => void handleSaveDefaultPrompt()}
              >
                Definir como prompt padrão
              </SActionButton>
              <SActionButton
                appearance={modalActionAppearance({ text: '', primary: false })}
                type="button"
                disabled={isLoadingSystemAiPrompt}
                onClick={handleRestoreDefaultPrompt}
              >
                Restaurar prompt padrão
              </SActionButton>
            </SFlex>
            <SFlex gap={2}>
              <SActionButton
                appearance={modalActionAppearance({
                  text: 'Cancelar',
                  primary: false,
                })}
                type="button"
                onClick={onClose}
              >
                Cancelar
              </SActionButton>
              <SActionButton
                appearance="brand-heavy"
                disabled={isLoadingSystemAiPrompt}
                type="submit"
              >
                Aplicar configuração
              </SActionButton>
            </SFlex>
          </SModalButtons>
        </form>
      </FormProvider>
    </Dialog>
  );
};
