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
import { Annex9Assessment } from 'core/utils/annex9-assessment';
const empty: Annex9Assessment = {
  version: 1,
  condition: 'UNKNOWN',
  inspection: '',
  findings: '',
  controls: 'NOT_DEMONSTRATED',
  controlEvidence: '',
};
export function Annex9AssessmentControls({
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
  value?: Annex9Assessment;
  onChange: (v: Annex9Assessment) => void;
  disabled?: boolean;
}) {
  const [showCharacterization, setShowCharacterization] = useState(false);
  const current = value || { ...empty, useCharacterization: true as const };
  useEffect(() => {
    if (value?.useCharacterization !== true)
      onChange({ ...(value || empty), useCharacterization: true });
  }, [value?.useCharacterization]);
  const change = (patch: Partial<Annex9Assessment>) =>
    onChange({ ...current, ...patch });
  return (
    <Stack spacing={8}>
      {(section === 'all' || section === 'overview') && (
        <>
          <FormControlLabel
            label="Cenário demonstrativo — dados fictícios"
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
          <Typography variant="body2" color="text.primary" role="status" aria-live="polite">
            {current.hypothetical
              ? 'Simulação ativada: a conclusão será identificada como demonstrativa e não contará como insalubridade efetiva no laudo. A referência de inspeção real não se aplica. Conclua e salve a revisão para aplicar essa identificação ao resultado.'
              : 'Avaliação sem identificação de simulação: a conclusão seguirá o fluxo normal de avaliação e confirmação profissional. Conclua e salve a revisão para aplicar alterações ao resultado.'}
          </Typography>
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
              <Typography variant="body2" color="text.primary" sx={{ mb: 4 }}>
                Estas informações servem à conferência da avaliação. Sua exibição aqui não inclui todo este conteúdo na conclusão.
              </Typography>
              {characterization.map((item) => (
                <Stack key={item.originId + item.label} spacing={2}>
                  <Typography variant="body2" color="text.primary" fontWeight={700}>
                    {item.label} — {item.originName}
                  </Typography>
                  <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
                    {item.text.replace(/\{type\}=[A-Z_0-9-]+/g, '\n').replace(/\{spacing\}=[A-Z_0-9-]+/g, '').trim()}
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
            label="Atendimento à hipótese do Anexo 9"
            helperText="Considere a câmara frigorífica ou o local com condições similares, as tarefas, a temperatura, a duração e as entradas e saídas, além da proteção efetivamente utilizada. A temperatura, isoladamente, não determina o enquadramento."
            value={current.condition}
            onChange={(e) =>
              change({
                condition: e.target.value as Annex9Assessment['condition'],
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
                      controls: e.target.value as Annex9Assessment['controls'],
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
                    'Confirme a adequação e a suficiência do conjunto de EPIs para neutralizar a exposição ao frio.'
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
                              cold: false,
                              bodyCoverage: false,
                              thermalPerformance: false,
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
                                  Annex9Assessment['epiSet']
                                >
                              ] === true
                            }
                            onChange={(_, checked) =>
                              change({
                                epiSet: {
                                  sufficient: false,
                                  cold: false,
                                  bodyCoverage: false,
                                  thermalPerformance: false,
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
