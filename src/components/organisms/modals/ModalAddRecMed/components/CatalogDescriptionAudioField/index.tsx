import React, { useCallback, useEffect } from 'react';
import {
  Control,
  Controller,
  UseFormGetValues,
  UseFormSetValue,
} from 'react-hook-form';
import { Typography } from '@mui/material';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { api } from 'core/services/apiClient';
import { AiAnalyzeGuidanceAudioField } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/AiAnalyzeGuidanceAudioField';
import type { TranscribeAiAnalyzeAudioFn } from '@v2/services/security/characterization/characterization/ai-analyze-characterization/hooks/useCharacterizationAiAnalyzeAudioRecorder';

const transcribe: TranscribeAiAnalyzeAudioFn = async ({ audio, fileName }) => {
  const form = new FormData();
  form.append('audio', audio, fileName || 'recording.webm');
  const { data } = await api.post<{ text: string }>(
    '/ai-chat/transcribe',
    form,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 90000,
    },
  );
  if (typeof data?.text !== 'string')
    throw new Error('A transcrição retornou um resultado inválido.');
  return { text: data.text };
};

export function CatalogDescriptionAudioField({
  name,
  label,
  initialValue,
  control,
  setValue,
  getValues,
  onBusyChange,
  endAction,
}: {
  endAction?: React.ReactNode;
  name: 'recName' | 'medName';
  label: string;
  initialValue: string;
  control: Control;
  setValue: UseFormSetValue<any>;
  getValues: UseFormGetValues<any>;
  onBusyChange: (field: 'recName' | 'medName', busy: boolean) => void;
}) {
  const { companyId } = useGetCompanyId(true);
  const notifyBusy = useCallback(
    (busy: boolean) => onBusyChange(name, busy),
    [name, onBusyChange],
  );
  useEffect(() => {
    if (initialValue && !getValues(name))
      setValue(name, initialValue, { shouldDirty: false });
  }, [name, initialValue, getValues, setValue]);
  useEffect(() => () => notifyBusy(false), [notifyBusy]);
  const appendTranscription = (text: string) => {
    const current = String(getValues(name) || '');
    setValue(name, [current.trimEnd(), text.trim()].filter(Boolean).join(' '), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={initialValue || ''}
      render={({ field, fieldState }) => (
        <>
          <AiAnalyzeGuidanceAudioField
            label={label}
            endAction={endAction}
            placeholder="Ex.: Treinamento periódico para movimentação de cargas."
            companyId={companyId || ''}
            workspaceId=""
            transcribe={transcribe}
            value={String(field.value || '')}
            onChange={field.onChange}
            onTranscription={appendTranscription}
            onBusyChange={notifyBusy}
            disabled={!companyId}
          />
          {fieldState.error?.message && (
            <Typography variant="caption" color="error.main">
              {fieldState.error.message}
            </Typography>
          )}
        </>
      )}
    />
  );
}
