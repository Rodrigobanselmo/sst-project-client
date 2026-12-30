import { Annex11NeutralizationDialog } from './Annex11NeutralizationDialog';
import { useQueryClient } from 'react-query';
import { useRef, useState } from 'react';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  AsbestosAssessment,
  asbestosAssessmentContext,
  asbestosAssessmentCurrent,
  validAsbestosAssessment,
} from 'core/utils/asbestos-conclusion';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Link,
  Stack,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  TextField,
  Alert,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { esocialFormFieldsSx } from './EsocialFormSection';
import {
  ASBESTOS_REFERENCE_EXAMPLES,
  appendAsbestosReferenceExample,
} from './asbestos-reference-examples';
import { AsbestosDiagnostic } from './AsbestosDiagnostic';

export function AsbestosCriteriaDialog({
  open,
  onClose,
  risk,
  row,
  onSave,
  readOnly = false,
  workspaceId,
}: {
  open: boolean;
  workspaceId?: string;
  onClose: () => void;
  risk: any;
  row: any;
  readOnly?: boolean;
  onSave?: (assessment: AsbestosAssessment) => Promise<void>;
}) {
  const previous = row?.activities?.asbestosAssessment;
  const [draft, setDraft] = useState<AsbestosAssessment>(() => ({
    version: 1,
    riskId: risk.id,
    fiberType: validAsbestosAssessment(previous)
      ? previous.fiberType
      : 'UNIDENTIFIED',
    respirableFibersConfirmed: asbestosAssessmentCurrent(risk, row)
      ? previous.respirableFibersConfirmed
      : false,
    methodConfirmed: asbestosAssessmentCurrent(risk, row)
      ? previous.methodConfirmed
      : false,
    evidence: validAsbestosAssessment(previous) ? previous.evidence : '',
    context: asbestosAssessmentContext(risk, row),
  }));
  const initial = useRef(draft);
  const cache = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const previewRow = {
    ...row,
    activities: { ...row?.activities, asbestosAssessment: draft },
  };
  const valid =
    validAsbestosAssessment(draft) &&
    draft.context === asbestosAssessmentContext(risk, row);
  const change = (patch: Partial<AsbestosAssessment>) =>
    setDraft((current) => ({ ...current, ...patch }));
  const close = () => {
    if (!saving) onClose();
  };
  const save = async () => {
    if (!onSave || readOnly || !valid || saving) return;
    setSaving(true);
    setError('');
    try {
      await onSave(draft);
      initial.current = draft;
      await cache.invalidateQueries();
    } catch (error: any) {
      const response = error?.response?.data;
      if (
        [
          'ASBESTOS_IDENTIFICATION_INVALID',
          'ASBESTOS_CONTEXT_CHANGED',
        ].includes(response?.code) &&
        typeof response?.message === 'string'
      )
        setError(response.message);
      else if (
        !error?.response &&
        error?.message !== 'Gravação não confirmada.'
      )
        setError(
          'Não foi possível confirmar a gravação por falha de comunicação. A seleção foi mantida nesta tela; confira a conexão e tente novamente.',
        );
      else
        setError(
          'A identificação não foi confirmada. A seleção foi mantida nesta tela. Confira o aviso da operação e tente novamente; não é necessário alterar a medição.',
        );
    } finally {
      setSaving(false);
    }
  };
  return (
    <Annex11NeutralizationDialog
      annex={12}
      row={row}
      workspaceId={workspaceId}
      onClose={onClose}
      readOnly={readOnly}
      extraDirty={JSON.stringify(initial.current) !== JSON.stringify(draft)}
      extraSaving={saving}
      onSaveCriteria={save}
      criteriaSaveDisabled={!onSave || readOnly || !valid || saving}
      criteria={
        <Stack spacing={6}>
          {' '}
          <Stack
            spacing={8}
            sx={{ ...esocialFormFieldsSx, overflowWrap: 'anywhere' }}
          >
            <Stack spacing={6}>
              <Typography color="text.primary">
                Identificação da fibra e confirmação técnica
              </Typography>
              <Typography variant="body2" color="text.primary">
                Informe o material efetivamente avaliado. A seleção deve estar
                apoiada na identificação técnica da amostra ou do material; o
                nome genérico do cadastro não substitui essa informação.
              </Typography>
              <RadioGroup
                aria-label="Variedade da fibra de asbesto"
                value={draft.fiberType}
                onChange={(_, value) =>
                  change({
                    fiberType: value as AsbestosAssessment['fiberType'],
                    respirableFibersConfirmed: false,
                    methodConfirmed: false,
                  })
                }
              >
                {[
                  { value: 'CHRYSOTILE', label: 'Crisotila' },
                  {
                    value: 'AMPHIBOLE_OR_MIXTURE',
                    label: 'Anfibólios ou mistura de variedades',
                  },
                  {
                    value: 'UNIDENTIFIED',
                    label: 'Variedade não identificada',
                  },
                ].map((option) => (
                  <FormControlLabel
                    key={option.value}
                    {...option}
                    disabled={readOnly || saving}
                    control={<Radio size="small" />}
                    sx={{
                      '& .MuiFormControlLabel-label': { color: 'text.primary' },
                    }}
                  />
                ))}
              </RadioGroup>
              <Stack spacing={4}>
                <Typography variant="body2" color="text.primary">
                  Sugestões de método
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Clique para inserir uma sugestão ou escreva livremente no
                  campo abaixo.
                </Typography>
                {ASBESTOS_REFERENCE_EXAMPLES.map((example) => (
                  <Stack key={example.id} spacing={2}>
                    <SActionButton
                      disabled={
                        readOnly ||
                        saving ||
                        appendAsbestosReferenceExample(
                          draft.evidence,
                          example.id,
                        ).length > 2000
                      }
                      onClick={() =>
                        change({
                          evidence: appendAsbestosReferenceExample(
                            draft.evidence,
                            example.id,
                          ),
                        })
                      }
                      sx={{
                        alignSelf: 'flex-start',
                        whiteSpace: 'normal',
                        textAlign: 'left',
                      }}
                    >
                      Usar {example.label}
                    </SActionButton>
                    <Typography variant="body2" color="text.secondary">
                      {example.description}{' '}
                      <Link
                        href={example.source}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Consultar fonte
                      </Link>
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              <TextField
                label="Referência técnica"
                fullWidth
                multiline
                minRows={2}
                required={draft.fiberType === 'CHRYSOTILE'}
                value={draft.evidence}
                disabled={readOnly || saving}
                helperText="Campo livre: descreva o método ou a referência utilizada, como preferir."
                FormHelperTextProps={{ sx: { color: 'text.primary' } }}
                inputProps={{ maxLength: 2000 }}
                onChange={(e) => change({ evidence: e.target.value })}
              />
              {draft.fiberType === 'CHRYSOTILE' && (
                <Stack spacing={3}>
                  <FormControlLabel
                    disabled={readOnly || saving}
                    sx={{
                      alignItems: 'flex-start',
                      m: 0,
                      '& .MuiFormControlLabel-label': { color: 'text.primary' },
                    }}
                    control={
                      <SCircularCheckbox
                        checked={draft.respirableFibersConfirmed}
                        onChange={(e) =>
                          change({
                            respirableFibersConfirmed: e.target.checked,
                          })
                        }
                      />
                    }
                    label="Confirmo que a medição corresponde às fibras respiráveis de crisotila definidas no item 12.1 do Anexo 12."
                  />
                  <FormControlLabel
                    disabled={readOnly || saving}
                    sx={{
                      alignItems: 'flex-start',
                      m: 0,
                      '& .MuiFormControlLabel-label': { color: 'text.primary' },
                    }}
                    control={
                      <SCircularCheckbox
                        checked={draft.methodConfirmed}
                        onChange={(e) =>
                          change({ methodConfirmed: e.target.checked })
                        }
                      />
                    }
                    label="Confirmo a representatividade e a validade técnica da medição, com método e controle laboratorial compatíveis com os itens 13–13.3."
                  />
                </Stack>
              )}
              {!readOnly && (
                <Typography variant="body2" color="text.primary">
                  A alteração só será gravada ao salvar esta avaliação. Nenhuma
                  variedade será preenchida automaticamente.
                </Typography>
              )}
              {error && <Alert severity="error">{error}</Alert>}
            </Stack>
            <Stack spacing={4}>
              <Typography color="text.primary">
                Critérios quantitativos e fundamentação
              </Typography>
              <Typography variant="body2" color="text.primary">
                A caracterização pelo Anexo 12 depende da superação do limite de
                tolerância aplicável, conforme o item 15.1.1 da NR-15. Não há
                seleção de atividade equivalente para gerar enquadramento
                qualitativo por asbesto. A descrição da tarefa serve para
                caracterizar a exposição.
              </Typography>
              <Typography variant="body2" color="text.primary">
                O item 12 estabelece 2,0 f/cm³ para fibras respiráveis de
                crisotila. Igualdade com esse limite não significa superação.
                Identifique a variedade da fibra; o valor não se estende
                automaticamente a todas as formas de amianto.
              </Typography>
              <Typography variant="body2" color="text.primary">
                Pelo item 12.1, as fibras respiráveis têm diâmetro inferior a 3
                µm, comprimento maior que 5 µm e relação comprimento/diâmetro
                superior a 3:1. Os itens 13–13.3 exigem filtro de membrana,
                microscopia com contraste de fase (400–500×), método definido
                pela ABNT/INMETRO e controle da qualidade laboratorial. A
                comparação pressupõe medição representativa e tecnicamente
                válida.
              </Typography>
              <Typography variant="body2" color="text.primary">
                Quando superado o limite aplicável, o grau previsto é máximo
                (40%). Sem identificação da fibra ou medição válida, a conclusão
                permanece inconclusiva. A identificação é registrada
                separadamente; as medições e os controles existentes são
                preservados.
              </Typography>
            </Stack>
            <Link
              href="/biblioteca/nr15-texto-oficial-2025.pdf#page=1"
              target="_blank"
              rel="noopener noreferrer"
            >
              NR-15, item 15.1.1 — avaliação por limite de tolerância (p. 1)
            </Link>
            <Typography color="text.primary">
              Prévia da identificação em edição
            </Typography>
            <AsbestosDiagnostic risk={risk} row={previewRow} preview />
          </Stack>
          <SModalButtons
            mt={0}
            p={0}
            buttons={
              readOnly || !onSave
                ? []
                : [
                    {
                      text: saving ? 'Salvando…' : 'Salvar identificação',
                      onClick: save,
                      disabled: saving || !valid,
                    },
                  ]
            }
          />
        </Stack>
      }
    />
  );
}
