import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  biologicalEpiEvidence,
  BIOLOGICAL_EPI_CONFIRMATION_HELP,
} from 'core/utils/biological-annex14';
import {
  Alert,
  FormControlLabel,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  BENZENE_OTHER,
  BENZENE_SOURCE,
  BENZENE_PREVENTION_SOURCE,
  BenzeneAssessment,
  BenzenePrevention,
  benzeneSelections,
  evaluateBenzene,
  benzeneCurrentLevel,
  benzeneScenarioContext,
  isBenzeneRisk,
} from 'core/utils/benzene-assessment';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';

export function BenzeneAssessmentForm({
  watch,
  setValue,
  data,
  section = 'all',
  showDiagnostic = true,
}: IUseModalActivity & {
  section?: 'all' | 'assessment' | 'prevention';
  showDiagnostic?: boolean;
}) {
  if (!isBenzeneRisk(data.risk)) return null;
  const labour: BenzeneAssessment = watch('benzeneAssessment') || {
    version: 1,
  };
  const prevention: BenzenePrevention = watch('benzenePrevention') || {
    version: 1,
  };
  const value = {
    realActivity: watch('realActivity'),
    activities: watch('activities'),
    benzeneAssessment: labour,
  };
  const other = benzeneSelections(value).some(
    (a) => a.normativeCode === BENZENE_OTHER,
  );
  const row = {
    ...data.occupationalRiskData,
    exposure: data.exposure,
    epis: data.epis,
    activities: value,
  };
  const level = benzeneCurrentLevel(data.risk, row);
  const context = benzeneScenarioContext(data.risk, row);
  const epiEvidence = biologicalEpiEvidence(row);
  const diagnostic = evaluateBenzene(value, data.risk, row);
  const updateAssessment = (patch: Partial<BenzeneAssessment>) =>
    setValue(
      'benzeneAssessment',
      { ...labour, ...patch },
      { shouldDirty: true },
    );
  const updateLabour = (key: string, text: string) =>
    setValue(
      'benzeneAssessment',
      { ...labour, [key]: text || undefined },
      { shouldDirty: true },
    );
  const updatePrevention = (key: string, text: string) =>
    setValue(
      'benzenePrevention',
      { ...prevention, [key]: text || undefined },
      { shouldDirty: true },
    );
  const input = (key: string, label: string) => (
    <TextField
      key={key}
      fullWidth
      size="small"
      multiline
      minRows={2}
      label={label}
      value={(prevention as any)[key] || ''}
      inputProps={{ maxLength: 8000 }}
      onChange={(e) => updatePrevention(key, e.target.value)}
    />
  );
  return (
    <Stack
      spacing={10}
      sx={{ '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
    >
      {section !== 'prevention' && (
        <>
          <Typography color="text.primary" fontWeight={400}>
            Enquadramento de insalubridade — Anexo 13
          </Typography>
          <Typography variant="body2" color="text.secondary">
            A seleção usa a atividade real já informada acima. As cinco
            referências são do grupo de grau máximo; a outra hipótese é uma
            opção de análise técnica, não uma atividade adicional da norma.
          </Typography>
          {other && (
            <TextField
              fullWidth
              required
              multiline
              minRows={4}
              size="small"
              label="Justificativa técnica de enquadramento"
              value={labour.justification || ''}
              inputProps={{ maxLength: 8000 }}
              error={!labour.justification?.trim()}
              helperText="Justifique a interpretação e indique sua fundamentação. Não é necessário repetir a atividade real."
              onChange={(e) => updateLabour('justification', e.target.value)}
            />
          )}
          {other && (
            <Stack spacing={8}>
              <Typography color="text.primary">
                Posicionamento técnico próprio sobre o cenário registrado
              </Typography>
              <Typography variant="body2" color="text.secondary">
                A atividade real, a fonte geradora e os controles são os do
                cadastro. Este critério profissional utiliza o risco ocupacional
                atual: muito baixo, baixo e moderado não sustentam equivalência
                por este critério; alto e muito alto sustentam a conclusão
                profissional em grau máximo. A projeção residual não comprova
                implementação nem neutralização.
              </Typography>
              {row.exposure === 'O' && (
                <Typography variant="body2" color="text.primary">
                  Exposição ocasional não é ausência de exposição. A mudança de
                  frequência exige revisar a fundamentação e confirmar novamente
                  a avaliação; não impede a confirmação apenas por ser
                  ocasional. Permanecem os demais critérios e a análise dos
                  controles atuais.
                </Typography>
              )}
              <Typography color="text.primary">
                Risco ocupacional atual:{' '}
                {level === null
                  ? 'não avaliado'
                  : (
                      {
                        1: 'Muito baixo',
                        2: 'Baixo',
                        3: 'Moderado',
                        4: 'Alto',
                        5: 'Muito alto',
                        6: 'Interromper',
                      } as Record<number, string>
                    )[level]}
              </Typography>
              <FormControlLabel
                label="Adoto expressamente este posicionamento técnico para o cenário e os controles atuais, com a justificativa registrada."
                control={
                  <SCircularCheckbox
                    checked={
                      labour.professionalAdopted === true &&
                      labour.professionalContext === context
                    }
                    disabled={
                      level === null ||
                      !row.generateSources?.length ||
                      !labour.justification?.trim()
                    }
                    onChange={(_, checked) =>
                      updateAssessment({
                        professionalMode: 'CURRENT_OCCUPATIONAL_RISK',
                        professionalAdopted: checked,
                        professionalContext: checked ? context : undefined,
                      })
                    }
                  />
                }
              />
              {level !== null && level >= 4 && (
                <Alert severity="info">
                  O risco atual continua alto ou muito alto. Não será declarada
                  neutralização com base em risco residual projetado, mesmo que
                  a projeção seja baixa.
                </Alert>
              )}
              {level !== null && level <= 3 && (
                <>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Eliminação ou neutralização pelas medidas atuais"
                    value={labour.neutralization || 'NOT_ESTABLISHED'}
                    onChange={(e) =>
                      updateAssessment({
                        neutralization: e.target
                          .value as BenzeneAssessment['neutralization'],
                        neutralizationContext: undefined,
                      })
                    }
                  >
                    <MenuItem value="NOT_ESTABLISHED">
                      Não estabelecida — não declarar neutralização
                    </MenuItem>
                    <MenuItem value="EPI">
                      Avaliar suficiência do conjunto atual de EPIs
                    </MenuItem>
                    <MenuItem value="OTHER_CONTROLS">
                      Avaliar medidas de engenharia ou administrativas
                      existentes
                    </MenuItem>
                  </TextField>
                  {labour.neutralization &&
                    labour.neutralization !== 'NOT_ESTABLISHED' && (
                      <>
                        {labour.neutralization === 'EPI' && (
                          <>
                            <Typography variant="body2" color="text.secondary">
                              {BIOLOGICAL_EPI_CONFIRMATION_HELP}
                            </Typography>
                            {!epiEvidence.eligible && (
                              <Alert severity="warning">
                                {epiEvidence.pending.join(' ')}
                              </Alert>
                            )}
                          </>
                        )}
                        {labour.neutralization === 'OTHER_CONTROLS' && (
                          <FormControlLabel
                            label="Confirmei que as medidas existentes estão implementadas, são eficazes e suficientes para este cenário; não são apenas recomendações futuras."
                            control={
                              <SCircularCheckbox
                                checked={labour.otherControlsEffective === true}
                                onChange={(_, checked) =>
                                  updateAssessment({
                                    otherControlsEffective: checked,
                                    neutralizationContext: undefined,
                                  })
                                }
                              />
                            }
                          />
                        )}
                        <TextField
                          fullWidth
                          multiline
                          minRows={2}
                          size="small"
                          label="Fundamentação da suficiência e eficácia dos controles atuais"
                          value={labour.neutralizationBasis || ''}
                          inputProps={{ maxLength: 8000 }}
                          onChange={(e) =>
                            updateAssessment({
                              neutralizationBasis: e.target.value,
                              neutralizationContext: undefined,
                            })
                          }
                        />
                        <SActionButton
                          disabled={
                            !labour.neutralizationBasis?.trim() ||
                            (labour.neutralization === 'EPI'
                              ? !epiEvidence.eligible
                              : !labour.otherControlsEffective)
                          }
                          onClick={() =>
                            updateAssessment({ neutralizationContext: context })
                          }
                        >
                          {labour.neutralizationContext === context
                            ? 'Suficiência do conjunto atual confirmada'
                            : 'Confirmar avaliação técnica dos controles atuais'}
                        </SActionButton>
                      </>
                    )}
                </>
              )}
            </Stack>
          )}
          {!other && (
            <Stack spacing={10}>
              <TextField
                select
                fullWidth
                size="small"
                label="Exposição ao benzeno comprovada no cenário"
                value={labour.exposure || ''}
                onChange={(e) => updateLabour('exposure', e.target.value)}
              >
                <MenuItem value="">Não informado</MenuItem>
                <MenuItem value="YES">Sim</MenuItem>
                <MenuItem value="NO">Não</MenuItem>
                <MenuItem value="UNKNOWN">A verificar</MenuItem>
              </TextField>
              <TextField
                select
                fullWidth
                size="small"
                label="Avaliação técnica dos controles para o enquadramento"
                value={labour.controls || ''}
                onChange={(e) => updateLabour('controls', e.target.value)}
              >
                <MenuItem value="">Não informado</MenuItem>
                <MenuItem value="NOT_ELIMINATED">
                  Exposição não eliminada
                </MenuItem>
                <MenuItem value="ELIMINATED">
                  Eliminação informada — exige comprovação técnica
                </MenuItem>
                <MenuItem value="UNKNOWN">A verificar</MenuItem>
              </TextField>
            </Stack>
          )}
          {showDiagnostic && <Alert severity="info">{diagnostic.text}</Alert>}
          <Link href={BENZENE_SOURCE} target="_blank" rel="noopener">
            NR-15 · Anexo 13 · Hidrocarbonetos · página 101 (continuação na 102)
          </Link>
        </>
      )}
      {section !== 'assessment' && (
        <Stack
          spacing={10}
          sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 10 }}
        >
          <Typography color="text.primary" fontWeight={400}>
            PGR — Gestão e prevenção da exposição — Anexo 13-A
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Este complemento é destinado ao PGR e não é impresso na conclusão do
            laudo de insalubridade. Vincule os controles existentes e as
            recomendações nos campos próprios do risco; este texto não substitui
            esses vínculos. Estes dados não atribuem nem retiram o adicional.
            Composição e exclusões verificam a abrangência do anexo. O VRT não é
            limite de tolerância nem prova de ausência de risco.
          </Typography>
          <TextField
            fullWidth
            select
            size="small"
            label="Aplicabilidade do Anexo 13-A"
            value={prevention.applicability || ''}
            onChange={(e) => updatePrevention('applicability', e.target.value)}
          >
            <MenuItem value="">Não informado</MenuItem>
            <MenuItem value="APPLIES">Aplicável</MenuItem>
            <MenuItem value="OUTSIDE_SCOPE">
              Fora do campo de aplicação — registrar fundamento
            </MenuItem>
            <MenuItem value="UNKNOWN">A verificar</MenuItem>
          </TextField>
          {input(
            'scopeBasis',
            'Fundamento da aplicabilidade e eventuais exclusões',
          )}
          {input(
            'composition',
            'Produto, composição e evidência da presença de benzeno',
          )}
          {prevention.applicability !== 'OUTSIDE_SCOPE' && (
            <>
              {input('ppeob', 'PPEOB — situação e referências documentais')}
              {input(
                'exposureEvaluation',
                'Avaliação da exposição e VRT pertinente ao setor',
              )}
              {input('controls', 'Medidas de prevenção e controle')}
              {input('healthSurveillance', 'Vigilância da saúde')}
              {input(
                'proceduresAndRecords',
                'Procedimentos, capacitação, emergências e registros',
              )}
            </>
          )}
          <Link href={BENZENE_PREVENTION_SOURCE} target="_blank" rel="noopener">
            NR-15 · Anexo 13-A · início na página 104
          </Link>
          <Link
            href="/biblioteca/nr15-texto-oficial-2025.pdf#page=107"
            target="_blank"
            rel="noopener"
          >
            NR-15 · Anexo 13-A · VRT · página 107
          </Link>
        </Stack>
      )}
    </Stack>
  );
}
