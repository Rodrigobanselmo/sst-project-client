import { useEffect, useState } from 'react';
import { EsocialFormSection } from './EsocialFormSection';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Annex10Assessment } from 'core/utils/annex10-assessment';
const empty: Annex10Assessment = {
  version: 1,
  condition: 'UNKNOWN',
  inspection: '',
  findings: '',
  controls: 'NOT_DEMONSTRATED',
  controlEvidence: '',
};
export function Annex10AssessmentControls({
  value,
  onChange,
  disabled,
  characterization = [],
  loadingCharacterization,
  presentation,
  section = 'all',
}: {
  section?: 'all' | 'overview' | 'complement' | 'hypothesis' | 'neutralization';
  presentation?: any;
  loadingCharacterization?: boolean;
  characterization?: {
    originId: string;
    originName: string;
    label: string;
    text: string;
  }[];
  value?: Annex10Assessment;
  onChange: (v: Annex10Assessment) => void;
  disabled?: boolean;
}) {
  const [showCharacterization, setShowCharacterization] = useState(false);
  const current = value || { ...empty, useCharacterization: true as const };
  useEffect(() => {
    if (value?.useCharacterization !== true)
      onChange({ ...(value || empty), useCharacterization: true });
  }, [value?.useCharacterization]);
  const change = (patch: Partial<Annex10Assessment>) =>
    onChange({ ...current, ...patch });
  return (
    <Stack spacing={8}>
      {(section === 'all' || section === 'overview') && (
        <>
          <FormControlLabel
            label="Cenário demonstrativo"
            control={
              <SCircularCheckbox
                disabled={disabled}
                checked={current.hypothetical === true}
                onChange={(_, checked) => {
                  const next = { ...current };
                  if (checked) next.hypothetical = true;
                  else delete next.hypothetical;
                  onChange(next);
                }}
              />
            }
          />
          <Typography color="text.primary">
            A avaliação utiliza a caracterização existente. Revise as
            informações e complemente apenas o que for necessário.
          </Typography>
          {loadingCharacterization ? (
            <Typography color="text.secondary">
              Conferindo a caracterização existente…
            </Typography>
          ) : characterization.length ? (
            <EsocialFormSection
              title="Caracterização utilizada — consultar informações existentes"
              expanded={showCharacterization}
              onChange={setShowCharacterization}
            >
              {characterization.map((item) => (
                <Stack key={item.originId + item.label} spacing={2}>
                  <Typography variant="body2" fontWeight={700}>
                    {item.label} — {item.originName}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {item.text}
                  </Typography>
                </Stack>
              ))}
            </EsocialFormSection>
          ) : (
            <Typography color="text.secondary">
              Não há descrição, processos, atividades ou considerações
              disponíveis no elemento. Registre a fundamentação na
              caracterização ou na complementação abaixo.
            </Typography>
          )}
        </>
      )}
      {(section === 'all' || section === 'complement') && (
        <>
          {current.hypothetical ? (
            <Typography color="text.primary">
              Referência de inspeção real: não aplicável ao cenário
              demonstrativo.
            </Typography>
          ) : (
            <TextField
              label="Referência de inspeção — complementar, se necessário"
              value={current.inspection}
              onChange={(e) => change({ inspection: e.target.value })}
              disabled={disabled}
              fullWidth
              multiline
              inputProps={{ maxLength: 8000 }}
            />
          )}
          <TextField
            label="Complementação da fundamentação — opcional"
            FormHelperTextProps={{ sx: { color: 'text.primary' } }}
            helperText="Acrescente apenas informações que ainda não constem da caracterização. Não é necessário repetir a caracterização."
            value={current.findings}
            onChange={(e) => change({ findings: e.target.value })}
            disabled={disabled}
            fullWidth
            multiline
            minRows={3}
            inputProps={{ maxLength: 8000 }}
          />
        </>
      )}
      {(section === 'all' || section === 'hypothesis') && (
        <>
          <TextField
            select
            label="Atendimento à hipótese do Anexo 10"
            value={current.condition}
            onChange={(e) =>
              change({
                condition: e.target.value as Annex10Assessment['condition'],
              })
            }
            disabled={disabled}
            fullWidth
          >
            <MenuItem value="UNKNOWN">Pendente de avaliação</MenuItem>
            <MenuItem value="MATCHED">
              {current.hypothetical
                ? 'Atendimento à hipótese normativa'
                : 'Atendimento reconhecido na avaliação'}
            </MenuItem>
            <MenuItem value="NOT_MATCHED">
              Hipótese não atendida nas condições examinadas
            </MenuItem>
          </TextField>
        </>
      )}
      {(section === 'all' || section === 'neutralization') && (
        <>
          <TextField
            select
            label="Avaliação dos controles"
            value={
              current.controls === 'NEUTRALIZED'
                ? current.neutralizationMethod || 'LEGACY_NEUTRALIZED'
                : current.controls
            }
            onChange={(e) =>
              change(
                ['EPI', 'COLLECTIVE'].includes(e.target.value)
                  ? {
                      controls: 'NEUTRALIZED',
                      neutralizationMethod: e.target.value as
                        | 'EPI'
                        | 'COLLECTIVE',
                    }
                  : {
                      controls: e.target.value as Annex10Assessment['controls'],
                    },
              )
            }
            disabled={disabled}
            fullWidth
          >
            <MenuItem value="NOT_DEMONSTRATED">
              Neutralização sem comprovação suficiente
            </MenuItem>
            <MenuItem value="NOT_NEUTRALIZED">
              Ausência de neutralização tecnicamente fundamentada
            </MenuItem>
            {current.controls === 'NEUTRALIZED' &&
              !current.neutralizationMethod && (
                <MenuItem value="LEGACY_NEUTRALIZED" disabled>
                  Neutralização — revisar modalidade
                </MenuItem>
              )}
            <MenuItem
              value="EPI"
              disabled={
                loadingCharacterization ||
                presentation?.epiEvidence?.eligible !== true
              }
            >
              Neutralização pelo conjunto de EPIs
            </MenuItem>
            <MenuItem value="COLLECTIVE">
              Neutralização por medidas coletivas
            </MenuItem>
          </TextField>
          {presentation?.epiEvidence?.eligible !== true && (
            <Stack spacing={2}>
              <Typography color="text.primary">
                Para avaliar a neutralização por EPI:
              </Typography>
              {(presentation?.epiEvidence?.pending || []).map(
                (text: string) => (
                  <Typography key={text} variant="body2" color="text.primary">
                    • {text}
                  </Typography>
                ),
              )}
            </Stack>
          )}
          {current.controls === 'NEUTRALIZED' &&
            current.neutralizationMethod === 'EPI' && (
              <Stack spacing={3}>
                <FormControlLabel
                  label={
                    presentation?.epiSufficiency ||
                    'Confirme a adequação e a suficiência do conjunto de EPIs para neutralizar a exposição à umidade.'
                  }
                  control={
                    <SCircularCheckbox
                      disabled={
                        disabled ||
                        loadingCharacterization ||
                        presentation?.epiEvidence?.eligible !== true
                      }
                      checked={current.epiSet?.sufficient === true}
                      onChange={(_, checked) =>
                        change({
                          epiSet: {
                            ...{
                              sufficient: false,
                              moisture: false,
                              bodyCoverage: false,
                              waterBarrier: false,
                              management: false,
                            },
                            ...current.epiSet,
                            sufficient: checked,
                          },
                        })
                      }
                    />
                  }
                />
                {current.epiSet?.sufficient &&
                  (presentation?.epiQuestions || []).map(
                    (question: { id: string; label: string }) => (
                      <FormControlLabel
                        key={question.id}
                        label={question.label}
                        control={
                          <SCircularCheckbox
                            disabled={
                              disabled ||
                              loadingCharacterization ||
                              presentation?.epiEvidence?.eligible !== true
                            }
                            checked={
                              current.epiSet?.[
                                question.id as keyof NonNullable<
                                  Annex10Assessment['epiSet']
                                >
                              ] === true
                            }
                            onChange={(_, checked) =>
                              change({
                                epiSet: {
                                  sufficient: false,
                                  moisture: false,
                                  bodyCoverage: false,
                                  waterBarrier: false,
                                  management: false,
                                  ...current.epiSet,
                                  [question.id]: checked,
                                },
                              })
                            }
                          />
                        }
                      />
                    ),
                  )}
              </Stack>
            )}
          <TextField
            label={
              current.controls === 'NEUTRALIZED'
                ? current.neutralizationMethod === 'EPI'
                  ? 'Complementação da avaliação do conjunto — opcional'
                  : 'Fundamentação da neutralização'
                : 'Complementação dos controles — opcional'
            }
            FormHelperTextProps={{ sx: { color: 'text.primary' } }}
            helperText={
              current.controls === 'NEUTRALIZED' &&
              current.neutralizationMethod === 'EPI'
                ? 'Acrescente informações ou referências técnicas apenas se necessário para complementar a avaliação do conjunto.'
                : current.controls === 'NEUTRALIZED'
                  ? 'Identifique o suporte técnico da neutralização. A existência de EPI ou seu CA não comprova eficácia.'
                  : 'Os controles vinculados já integram a avaliação. Complemente somente se necessário.'
            }
            value={current.controlEvidence}
            onChange={(e) => change({ controlEvidence: e.target.value })}
            disabled={disabled}
            fullWidth
            multiline
            minRows={3}
            inputProps={{ maxLength: 8000 }}
          />
        </>
      )}
    </Stack>
  );
}
