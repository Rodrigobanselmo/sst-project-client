import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { MenuItem, Stack, TextField, Typography } from '@mui/material';
import { BiologicalAnnex14Diagnostic } from '@v2/features/sst-operational/BiologicalAnnex14Diagnostic';
import {
  biologicalHypothesis,
  biologicalEffectiveHypothesis,
  biologicalEpiEvidence,
  biologicalNeutralizationSignature,
  BIOLOGICAL_EPI_CONFIRMATION_HELP,
  biologicalCodes,
  BiologicalConditions,
  BiologicalOperation,
} from 'core/utils/biological-annex14';
import { BiologicalAssessmentControls } from '@v2/features/sst-operational/BiologicalAssessmentControls';
import {
  biologicalConditionsWithExposure,
  biologicalRoutineFromExposure,
  BiologicalExposure,
} from 'core/utils/biological-annex14';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
const specificQuestions: Record<string, string> = {
  NR15_14_01:
    'Há contato com pacientes em isolamento ou objetos não esterilizados?',
  NR15_14_02: 'Os materiais provêm de animais infectados?',
  NR15_14_03: 'O trabalho ocorre em galeria ou tanque de esgoto?',
  NR15_14_04: 'Realiza coleta ou industrialização de lixo urbano?',
  NR15_14_05: 'Há contato com pacientes ou objetos não esterilizados?',
  NR15_14_06: 'Atua no atendimento ou tratamento de animais?',
  NR15_14_07:
    'Os animais são destinados ao preparo de soro, vacinas ou outros produtos?',
  NR15_14_08:
    'Atua como pessoal técnico em análises clínicas ou histopatologia?',
  NR15_14_09:
    'Atua como pessoal técnico em autópsia, anatomia ou histoanatomopatologia?',
  NR15_14_10: 'Realiza exumação de corpos?',
  NR15_14_11: 'Atua em estábulos ou cavalariças?',
  NR15_14_12: 'Manuseia resíduos de animais deteriorados?',
};
export function BiologicalAnnex14Form({
  watch,
  setValue,
  data,
  showDiagnostic = true,
  section,
}: IUseModalActivity & { showDiagnostic?: boolean; section?: string }) {
  const panel = (id: string) => ({
    display: section && section !== id ? 'none' : undefined,
  });
  const codes = biologicalCodes(data.risk);
  if (!codes.length) return null;
  const activities = watch('activities') || [],
    realActivity = watch('realActivity') || '';
  const c: BiologicalConditions = watch('biologicalConditions') || {
    version: 2,
    operations: [],
  };
  const selected = activities.filter(
    (a: any) =>
      a.activityType === 'INSALUBRIDADE' && codes.includes(a.normativeCode),
  );
  const update = (next: BiologicalConditions) =>
    setValue('biologicalConditions', next, { shouldDirty: true });
  const signatureFor = (o: BiologicalOperation) =>
    biologicalNeutralizationSignature(
      {
        epis: data.epis,
        exposure: watch('biologicalExposure'),
        activities: { realActivity, activities },
      },
      o,
    );
  const operation = (code: string, key: string, value: string) => {
    const old = c.operations.find((o) => o.code === code) || {
      code,
      routine: biologicalRoutineFromExposure(watch('biologicalExposure')),
    };
    const next: any = { ...old, [key]: value || undefined };
    if (key === 'neutralization') {
      if (value === 'ESTABLISHED')
        next.neutralizationEpiSignature = signatureFor(next);
      else delete next.neutralizationEpiSignature;
    }
    if (key === 'kind')
      for (const k of [
        'specificConfirmed',
        'cleaningConfirmed',
        'wasteCollectionConfirmed',
        'publicCollective',
        'largeCirculation',
        'circulationBasis',
        'circulationBasisSource',
      ])
        delete next[k];
    if (key === 'kind' && value === 'SANITARY')
      next.circulationBasisSource = 'REAL_ACTIVITY';
    update({
      ...c,
      operations: [
        ...c.operations.filter(
          (o) =>
            o.code !== code &&
            selected.some((a: any) => a.normativeCode === o.code),
        ),
        next,
      ],
    });
  };
  const select = (
    o: BiologicalOperation,
    key: keyof BiologicalOperation,
    label: string,
    options = [
      ['YES', 'Sim, confirmado'],
      ['NO', 'Não, confirmado'],
      ['UNKNOWN', 'Desconhecido / não verificado'],
    ],
    helper?: string,
  ) => (
    <TextField
      fullWidth
      select
      size="small"
      label={label}
      helperText={helper}
      value={o[key] || ''}
      onChange={(e) => operation(o.code, key, e.target.value)}
    >
      <MenuItem value="">Não informado</MenuItem>
      {options.map(([v, t]) => (
        <MenuItem
          key={v}
          value={v}
          disabled={
            key === 'neutralization' &&
            v === 'ESTABLISHED' &&
            !biologicalEpiEvidence({ epis: data.epis }).eligible
          }
        >
          {t}
        </MenuItem>
      ))}
    </TextField>
  );
  return (
    <Stack spacing={9}>
      <Stack spacing={5} sx={panel('conditions')}>
        <Typography color="text.primary" sx={{ fontWeight: 400 }}>
          Condições específicas — agentes biológicos
        </Typography>
        {!selected.length && (
          <Typography color="text.primary">
            Selecione acima a hipótese de insalubridade que será examinada.
          </Typography>
        )}
        {selected.map((a: any) => {
          const h = biologicalHypothesis(a.normativeCode)!;
          const o = c.operations.find((o) => o.code === h.code) || {
            code: h.code,
          };
          const sanitary =
            ['NR15_14_04', 'NR15_14_SANITARY_448_II'].includes(h.code) &&
            o.kind === 'SANITARY';
          return (
            <Stack
              key={h.code}
              spacing={8}
              sx={{
                p: 8,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '16px',
              }}
            >
              <Typography color="text.primary" sx={{ fontWeight: 400 }}>
                {
                  biologicalEffectiveHypothesis(a.normativeCode, c, data.risk)
                    ?.title
                }
              </Typography>
              {['NR15_14_04', 'NR15_14_SANITARY_448_II'].includes(h.code) &&
                select(
                  o,
                  'kind',
                  'Atividade examinada',
                  h.code === 'NR15_14_SANITARY_448_II'
                    ? [['SANITARY', 'Higienização e resíduos de sanitários']]
                    : [
                        ['URBAN', 'Coleta ou industrialização de lixo urbano'],
                        ['SANITARY', 'Higienização e resíduos de sanitários'],
                      ],
                )}
              {select(
                o,
                'contactConfirmed',
                sanitary
                  ? 'Há contato com instalações ou resíduos dos sanitários?'
                  : biologicalEffectiveHypothesis(h.code,c,data.risk)?.code === 'NR15_14_01' &&
                      data.risk?.grauInsalubridade === 'MAX'
                    ? 'Há contato efetivo com pacientes em isolamento por doenças infectocontagiosas ou objetos de seu uso não esterilizados?'
                    : 'Há contato efetivo durante a atividade?',
              )}
              {!sanitary &&
                !(
                  biologicalEffectiveHypothesis(h.code,c,data.risk)?.code === 'NR15_14_01' &&
                  data.risk?.grauInsalubridade === 'MAX'
                ) &&
                select(
                  o,
                  'specificConfirmed',
                  specificQuestions[
                    h.code === 'NR15_14_SANITARY_448_II' ? 'NR15_14_04' : h.code
                  ] || h.condition + '?',
                )}
              {sanitary && (
                <>
                  {select(
                    o,
                    'cleaningConfirmed',
                    'Realiza a higienização dos sanitários?',
                  )}
                  {select(
                    o,
                    'wasteCollectionConfirmed',
                    'Coleta os respectivos resíduos?',
                  )}
                  {select(
                    o,
                    'publicCollective',
                    'Sanitários de uso público ou coletivo?',
                  )}
                  {select(
                    o,
                    'largeCirculation',
                    'Grande circulação caracterizada na avaliação?',
                    [
                      ['YES', 'Sim, caracterizada'],
                      ['NO', 'Não, afastada na avaliação'],
                      ['UNKNOWN', 'Fatos ainda insuficientes'],
                      [
                        'DISPUTED',
                        'Fatos conhecidos, classificação controvertida',
                      ],
                    ],
                  )}
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Descrição usada para caracterizar a circulação"
                    value={
                      o.circulationBasisSource ||
                      (o.circulationBasis?.trim() ? 'CUSTOM' : 'REAL_ACTIVITY')
                    }
                    onChange={(e) =>
                      operation(
                        o.code,
                        'circulationBasisSource',
                        e.target.value,
                      )
                    }
                  >
                    <MenuItem value="REAL_ACTIVITY">
                      Usar a descrição da atividade já informada
                    </MenuItem>
                    <MenuItem value="CUSTOM">
                      Informar uma descrição específica
                    </MenuItem>
                  </TextField>
                  {(o.circulationBasisSource === 'CUSTOM' ||
                    (!o.circulationBasisSource &&
                      o.circulationBasis?.trim())) && (
                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      size="small"
                      label="Caracterização da circulação"
                      placeholder="Descreva usuários, uso e circulação conhecidos, sem número mínimo universal."
                      value={o.circulationBasis || ''}
                      inputProps={{ maxLength: 8000 }}
                      onChange={(e) =>
                        operation(o.code, 'circulationBasis', e.target.value)
                      }
                    />
                  )}
                </>
              )}
              {select(
                o,
                'neutralization',
                'Avaliação de eliminação ou neutralização',
                [
                  ['NOT_ESTABLISHED', 'Não estabelecida nesta avaliação'],
                  ['CLAIMED', 'Alegada, ainda depende de avaliação técnica'],
                  [
                    'ESTABLISHED',
                    'Tecnicamente estabelecida — conjunto de EPIs avaliado',
                  ],
                ],
                BIOLOGICAL_EPI_CONFIRMATION_HELP,
              )}
              {o.neutralization === 'ESTABLISHED' &&
                o.neutralizationEpiSignature !== signatureFor(o) && (
                  <SActionButton
                    disabled={
                      !biologicalEpiEvidence({ epis: data.epis }).eligible
                    }
                    onClick={() =>
                      operation(o.code, 'neutralization', 'ESTABLISHED')
                    }
                  >
                    Confirmar análise do conjunto atual de EPIs
                  </SActionButton>
                )}
              {o.neutralization && o.neutralization !== 'NOT_ESTABLISHED' && (
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  label="Avaliação técnica de eliminação ou neutralização"
                  placeholder="Justifique a adequação e a suficiência do conjunto de EPIs para neutralizar este contato, considerando as vias de exposição e as condições de uso."
                  value={o.neutralizationBasis || ''}
                  inputProps={{ maxLength: 8000 }}
                  onChange={(e) =>
                    operation(o.code, 'neutralizationBasis', e.target.value)
                  }
                />
              )}
            </Stack>
          );
        })}
      </Stack>
      <Stack sx={panel('criterion')}>
        <BiologicalAssessmentControls
          risk={data.risk}
          row={{
            ...data.occupationalRiskData,
            epis: data.epis,
            exposure: watch('biologicalExposure'),
            activities: { realActivity, activities, biologicalConditions: c },
          }}
          showExposure
          conditions={c}
          exposure={(watch('biologicalExposure') ?? null) as BiologicalExposure}
          sanitary={c.operations.some(
            (o) =>
              o.kind === 'SANITARY' &&
              selected.some((a: any) => a.normativeCode === o.code),
          )}
          onConditionsChange={update}
          onExposureChange={(exposure) => {
            setValue('biologicalExposure', exposure, { shouldDirty: true });
            update(biologicalConditionsWithExposure(c, exposure));
          }}
        />
      </Stack>
      <Stack spacing={4} sx={panel('notes')}>
        <TextField
          fullWidth
          multiline
          size="small"
          label="Observações (opcional)"
          value={c.notes || ''}
          inputProps={{ maxLength: 8000 }}
          onChange={(e) => update({ ...c, notes: e.target.value })}
        />
        <TextField
          fullWidth
          multiline
          size="small"
          label="Referências documentais (opcional)"
          value={c.references || ''}
          inputProps={{ maxLength: 8000 }}
          onChange={(e) => update({ ...c, references: e.target.value })}
        />
      </Stack>
      {showDiagnostic && (
        <BiologicalAnnex14Diagnostic
          risk={data.risk}
          row={{
            ...data.occupationalRiskData,
            exposure: watch('biologicalExposure'),
            epis: data.epis,
            activities: { realActivity, activities, biologicalConditions: c },
          }}
          preview
        />
      )}
    </Stack>
  );
}
