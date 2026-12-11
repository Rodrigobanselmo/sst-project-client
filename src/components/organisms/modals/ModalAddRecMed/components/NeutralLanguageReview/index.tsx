import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import React, { useEffect, useRef, useState } from 'react';
import {
  Control,
  UseFormGetValues,
  UseFormSetValue,
  useWatch,
} from 'react-hook-form';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { api } from 'core/services/apiClient';
import { IRecMed } from 'core/interfaces/api/IRiskFactors';

type ExistingOption = {
  id: string;
  label: string;
  system: boolean;
  role: 'recommendation' | 'control';
  classification: string;
  reason: string;
};
type Review = {
  status: 'REVISED' | 'UNCHANGED' | 'NEEDS_CONTEXT';
  suggestion: string | null;
  note: string;
  existingOptions?: ExistingOption[];
  requestedModel?: string;
  returnedModel?: string | null;
};
type Proposal = Review & {
  original: string;
  classification: string;
  context: string;
  companyId: string;
};
export function NeutralLanguageReview({
  renderField,
  field,
  typeField,
  control,
  getValues,
  setValue,
  context,
  disabled = false,
  riskScopes,
  onUseExisting,
  onSelectionBusyChange,
}: {
  renderField: (action: React.ReactNode) => React.ReactNode;
  field: 'recName' | 'medName';
  typeField: 'recType' | 'medType';
  control: Control;
  getValues: UseFormGetValues<any>;
  setValue: UseFormSetValue<any>;
  context: string;
  disabled?: boolean;
  riskScopes: { riskId: string; riskSubTypeId: number | null }[];
  onUseExisting?: (
    item: IRecMed,
    role: 'recommendation' | 'control',
  ) => boolean;
  onSelectionBusyChange: (busy: boolean) => void;
}) {
  const { companyId: ownerCompanyId } = useGetCompanyId(true);
  const { companyId: targetCompanyId } = useGetCompanyId();
  const canReuse = !!onUseExisting && riskScopes.length > 0;
  const companyId = canReuse ? targetCompanyId : ownerCompanyId;
  const role =
    field === 'recName' ? ('recommendation' as const) : ('control' as const);
  const scopeSignature = JSON.stringify(riskScopes);
  // Subscribe for changes and also read the current form snapshot: defaults may
  // be registered by a sibling Controller before this subscription mounts.
  useWatch({ control, name: [field, typeField] });
  const text = String(getValues(field) || '');
  const classification = String(getValues(typeField) || '');
  const searchContext = { companyId, classification, role, riskScopes };
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [choosing, setChoosing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  const version = useRef(0);
  useEffect(() => {
    version.current += 1;
    active.current?.abort();
    active.current = null;
    setBusy(false);
    setChoosing(null);
    onSelectionBusyChange(false);
    setProposal(null);
    setError('');
    return () => {
      version.current += 1;
      active.current?.abort();
      onSelectionBusyChange(false);
    };
  }, [
    text,
    classification,
    context,
    companyId,
    disabled,
    scopeSignature,
    onSelectionBusyChange,
  ]);
  const review = async () => {
    if (
      disabled ||
      active.current ||
      !companyId ||
      !String(text).trim() ||
      !classification
    )
      return;
    const controller = new AbortController();
    active.current = controller;
    const revision = version.current;
    setBusy(true);
    setProposal(null);
    setError('');
    try {
      const { data } = await api.post<Review>(
        '/rec-med/neutral-language',
        {
          companyId,
          text,
          classification,
          ...(canReuse ? { role, riskScopes } : {}),
        },
        { signal: controller.signal, timeout: 70000 },
      );
      if (controller.signal.aborted || revision !== version.current) return;
      if (
        !['REVISED', 'UNCHANGED', 'NEEDS_CONTEXT'].includes(data.status) ||
        typeof data.note !== 'string' ||
        (data.status !== 'NEEDS_CONTEXT' &&
          (typeof data.suggestion !== 'string' || !data.suggestion.trim()))
      )
        throw new Error('invalid');
      if (
        data.existingOptions &&
        (!Array.isArray(data.existingOptions) ||
          data.existingOptions.length > 2 ||
          data.existingOptions.some(
            (option) =>
              !option.id ||
              !option.label ||
              option.role !== role ||
              option.classification !== classification,
          ))
      )
        throw new Error('invalid candidates');
      setProposal({
        ...data,
        original: text,
        classification,
        context,
        companyId,
      });
    } catch {
      if (!controller.signal.aborted && revision === version.current)
        setError(
          'Não foi possível revisar agora. O texto original foi mantido. Tente novamente mais tarde.',
        );
    } finally {
      if (active.current === controller) {
        active.current = null;
        setBusy(false);
      }
    }
  };
  const current =
    proposal &&
    proposal.original === text &&
    proposal.classification === classification &&
    proposal.context === context &&
    proposal.companyId === companyId;
  const accept = () => {
    if (
      !current ||
      proposal.status !== 'REVISED' ||
      !proposal.suggestion ||
      getValues(field) !== proposal.original ||
      getValues(typeField) !== proposal.classification
    )
      return;
    setValue(field, proposal.suggestion, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    setProposal(null);
  };
  const chooseExisting = async (option: ExistingOption) => {
    if (
      !current ||
      !onUseExisting ||
      !canReuse ||
      active.current ||
      disabled ||
      getValues(field) !== proposal.original ||
      getValues(typeField) !== proposal.classification
    )
      return;
    const controller = new AbortController();
    active.current = controller;
    const revision = version.current;
    setChoosing(option.id);
    onSelectionBusyChange(true);
    setError('');
    try {
      const { data } = await api.post<IRecMed>(
        '/rec-med/existing-selection',
        { ...searchContext, id: option.id, expectedLabel: option.label },
        { signal: controller.signal, timeout: 20000 },
      );
      if (
        controller.signal.aborted ||
        revision !== version.current ||
        getValues(field) !== proposal.original ||
        getValues(typeField) !== proposal.classification
      )
        return;
      if (data.id !== option.id || !onUseExisting(data, role))
        setError(
          'Este cadastro já está selecionado, possui uma correspondência protegida ou não atende ao fator de origem. O rascunho foi mantido.',
        );
    } catch {
      if (!controller.signal.aborted && revision === version.current)
        setError(
          'O cadastro não pôde ser reutilizado. Ele pode ter sido alterado ou inativado. Revise novamente; o rascunho foi mantido.',
        );
    } finally {
      if (active.current === controller) {
        active.current = null;
        setChoosing(null);
        onSelectionBusyChange(false);
      }
    }
  };
  const actionLabel = busy
    ? 'Revisando linguagem…'
    : 'Revisar linguagem neutra com IA';
  const action = (
    <Tooltip title={actionLabel}>
      <span>
        <IconButton
          type="button"
          size="small"
          aria-label={actionLabel}
          disabled={
            disabled ||
            !!choosing ||
            busy ||
            !companyId ||
            text.trim().length < 3 ||
            text.length > 3000 ||
            !classification
          }
          onClick={() => void review()}
          sx={(theme) => ({
            color: theme.palette.mode === 'dark' ? 'primary.main' : 'text.main',
            '&.Mui-disabled': {
              color:
                theme.palette.mode === 'dark' ? 'primary.main' : 'text.main',
              opacity: 0.65,
            },
            '&:hover': { bgcolor: 'action.hover' },
          })}
        >
          {busy ? (
            <CircularProgress size={18} color="inherit" />
          ) : (
            <AutoAwesomeOutlinedIcon sx={{ fontSize: 20 }} />
          )}
        </IconButton>
      </span>
    </Tooltip>
  );
  return (
    <Box data-catalogue-role={canReuse ? role : undefined}>
      {renderField(action)}
      {!classification && (
        <Typography
          variant="caption"
          display="block"
          sx={{ mt: 2, color: 'text.secondary' }}
        >
          Selecione a classificação para revisar a redação.
        </Typography>
      )}
      {String(text).length > 3000 && (
        <Typography
          variant="caption"
          display="block"
          sx={{ mt: 2, color: 'text.secondary' }}
        >
          A revisão aceita descrições de até 3.000 caracteres.
        </Typography>
      )}
      {error && (
        <Alert severity="warning" sx={{ mt: 5, borderRadius: '16px' }}>
          {error}
        </Alert>
      )}
      {current && (
        <Box
          aria-live="polite"
          data-requested-model={proposal.requestedModel}
          data-returned-model={proposal.returnedModel || undefined}
          sx={{
            mt: 6,
            p: 7,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '18px',
            bgcolor: 'background.default',
          }}
        >
          {canReuse && !!proposal.existingOptions?.length && (
            <Box sx={{ mb: 8 }}>
              <Typography color="text.primary" fontWeight={600}>
                Cadastros semelhantes já disponíveis
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 2, mb: 5 }}
              >
                Você pode usar um cadastro existente, preservando seu ID, em vez
                de criar uma cópia. As opções atendem à classificação e aos
                escopos selecionados. Confira o texto completo e eventuais
                diferenças antes de escolher.
              </Typography>
              {proposal.existingOptions.map((option) => (
                <Box
                  key={option.id}
                  data-catalogue-option-id={option.id}
                  sx={{
                    p: 6,
                    mt: 4,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '16px',
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {option.system ? 'Catálogo global' : 'Cadastro da empresa'}{' '}
                    · {option.classification}
                  </Typography>
                  <Typography
                    color="text.primary"
                    sx={{
                      mt: 3,
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {option.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 3 }}
                  >
                    {option.reason}
                  </Typography>
                  <SActionButton
                    type="button"
                    sx={{ mt: 5 }}
                    disabled={!!choosing || disabled}
                    onClick={() => void chooseExisting(option)}
                  >
                    {choosing === option.id
                      ? 'Conferindo cadastro…'
                      : 'Usar este cadastro'}
                  </SActionButton>
                </Box>
              ))}
            </Box>
          )}
          {canReuse && !proposal.existingOptions?.length && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 6 }}>
              Não encontramos cadastros suficientemente semelhantes nos escopos
              selecionados.
            </Typography>
          )}
          <Typography color="text.primary" fontWeight={600} mb={4}>
            {proposal.status === 'REVISED'
              ? 'Confira a sugestão antes de aplicar'
              : proposal.status === 'UNCHANGED'
                ? 'O texto já está adequado'
                : 'Esta descrição precisa de esclarecimento'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Texto original
          </Typography>
          <Typography
            color="text.primary"
            sx={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              mt: 2,
              mb: 5,
            }}
          >
            {proposal.original}
          </Typography>
          {proposal.status === 'REVISED' && (
            <>
              <Typography variant="caption" color="text.secondary">
                Sugestão de linguagem neutra
              </Typography>
              <Typography
                color="text.primary"
                sx={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  mt: 2,
                  mb: 5,
                }}
              >
                {proposal.suggestion}
              </Typography>
            </>
          )}
          <Typography variant="body2" color="text.secondary">
            {proposal.note}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 4 }}
          >
            Confira se equipamentos, condições e referências foram preservados.
            Aplicar preenche apenas este campo; o cadastro só será salvo ao
            confirmar o formulário.
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={4} mt={6}>
            {proposal.status === 'REVISED' && (
              <SActionButton
                type="button"
                disabled={!!choosing || disabled}
                onClick={accept}
              >
                Aplicar sugestão
              </SActionButton>
            )}
            <SActionButton
              type="button"
              disabled={!!choosing}
              onClick={() => setProposal(null)}
            >
              {proposal.status === 'REVISED'
                ? 'Manter texto original'
                : 'Fechar revisão'}
            </SActionButton>
          </Box>
        </Box>
      )}
    </Box>
  );
}
