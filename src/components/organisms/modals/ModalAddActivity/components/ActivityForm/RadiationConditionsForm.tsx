import {
  Alert,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SstDateField } from '@v2/features/sst-operational/SstDateField';
import {
  evaluateRadiationConditions,
  radiationSelections,
  RadiationConditions,
  RadiationOperation,
  RADIATION_SCOPE,
} from 'core/utils/radiation-conditions';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';

export function RadiationConditionsForm({
  watch,
  setValue,
  data,
  setRadiationDateValid,
  reviewRequired = false,
}: IUseModalActivity & { reviewRequired?: boolean }) {
  const activities = watch('activities'),
    saved = watch('radiationConditions');
  const selected = radiationSelections(activities);
  if (!selected.length) return null;
  const c: RadiationConditions = saved || { version: 1, operations: [] };
  const update = (next: RadiationConditions) =>
    setValue('radiationConditions', next, { shouldDirty: true });
  const operation = (code: string, key: string, value: string) => {
    const old = c.operations.find((o) => o.code === code) || { code };
    const next = { ...old, [key]: value || undefined };
    if (key === 'sourceKind' && value !== 'XRAY') {
      delete next.mobileMedicalOnly;
      delete next.involvement;
    }
    if (key === 'mobileMedicalOnly' && value !== 'YES') delete next.involvement;
    update({
      ...c,
      operations: [
        ...c.operations.filter(
          (o) =>
            o.code !== code && selected.some((a) => a.normativeCode === o.code),
        ),
        next,
      ],
    });
  };
  const select = (
    o: RadiationOperation,
    key: keyof RadiationOperation,
    label: string,
    helper: string,
    options?: [string, string][],
  ) => (
    <TextField
      key={key}
      fullWidth
      select
      size="small"
      label={label}
      helperText={helper}
      value={o[key] || ''}
      onChange={(e) => operation(o.code, key, e.target.value)}
    >
      <MenuItem value="">Não informado</MenuItem>
      {(
        options || [
          ['YES', 'Sim, confirmado'],
          ['NO', 'Não, confirmado'],
          ['UNKNOWN', 'Desconhecido / não verificado'],
        ]
      ).map(([value, text]) => (
        <MenuItem key={value} value={value}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
  const result = evaluateRadiationConditions(activities, c, data.risk.id);
  return (
    <Stack spacing={8}>
      <Typography
        variant="subtitle2"
        sx={{ color: 'text.primary', fontWeight: 400 }}
      >
        Radiações ionizantes ou substâncias radioativas — Anexo (*)
      </Typography>
      <Alert severity="info">
        Confirme a atividade real, a fonte e a área de risco para cada hipótese
        selecionada. Nome do fator, radionuclídeo, dosímetro e presença em
        estabelecimento de saúde não bastam. Controles, dose abaixo de limite e
        probabilidade residual não excluem automaticamente a periculosidade.
        {reviewRequired && ' Complete as condições para confirmar o aceite e salvar a avaliação.'}
      </Alert>
      <SstDateField
        label="Data de referência da avaliação"
        value={c.assessmentDate || ''}
        onChange={(v) => update({ ...c, assessmentDate: v || undefined })}
        onValidityChange={setRadiationDateValid}
        helperText="Períodos anteriores a 07/04/2003 exigem análise específica do regime aplicável (OJ 345 e Tema 248 do TST)."
      />
      {selected.map((a) => {
        const o: RadiationOperation = c.operations.find(
          (o) => o.code === a.normativeCode,
        ) || {
          code: a.normativeCode,
        };
        const scope = RADIATION_SCOPE.risks.find((r) => r.id === data.risk.id);
        return (
          <Stack spacing={8} key={a.normativeCode}>
            <Typography variant="body2" color="text.primary">
              {a.description}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {a.subActivity ||
                RADIATION_SCOPE.activities
                  .find((v) => v.normativeCode === a.normativeCode)
                  ?.subActivities.map((v) => v.description)
                  .join('; ')}
            </Typography>
            {select(
              o,
              'activityConfirmed',
              'Atividade real da hipótese',
              'A atividade efetivamente executada corresponde à hipótese selecionada?',
            )}
            {select(
              o,
              'areaConfirmed',
              'Área de risco correspondente',
              'A atuação ocorre na área de risco correspondente à atividade, conforme o quadro do Anexo (*)?',
            )}
            {select(
              o,
              'ionizingSourceConfirmed',
              'Fonte ionizante',
              'Foi confirmada fonte de radiação ionizante relacionada à atividade?',
            )}
            {select(
              o,
              'sourceKind',
              'Tipo de fonte',
              'Escolha conforme o cenário real; o nome do fator não comprova a fonte.',
              (scope?.sourceKinds || ['XRAY', 'RADIOACTIVE', 'PARTICLE']).map(
                (k) => [
                  k,
                  {
                    XRAY: 'Aparelho de raios X',
                    RADIOACTIVE: 'Substância ou fonte radioativa',
                    PARTICLE: 'Acelerador / feixe de partículas',
                  }[k],
                ],
              ) as [string, string][],
            )}
            {o.sourceKind === 'XRAY' &&
              select(
                o,
                'mobileMedicalOnly',
                'Raios X móveis para diagnóstico médico',
                'A exposição avaliada decorre exclusivamente desse uso?',
              )}
            {o.sourceKind === 'XRAY' &&
              o.mobileMedicalOnly === 'YES' &&
              select(
                o,
                'involvement',
                'Participação no uso do equipamento',
                'Tema 10 do TST: distinguir quem opera de quem apenas permanece na área.',
                [
                  ['OPERATOR', 'Opera o equipamento'],
                  ['AREA', 'Apenas permanece na área; não opera'],
                  ['UNKNOWN', 'Não verificado'],
                ],
              )}
            {select(
              o,
              'extremelyReduced',
              'Tempo extremamente reduzido',
              'No critério Súmula 364, exige apreciação específica; não há corte automático em minutos.',
            )}
          </Stack>
        );
      })}
      <TextField
        fullWidth
        multiline
        minRows={3}
        label="Observações e referências (opcional)"
        value={c.notes || ''}
        inputProps={{ maxLength: 4000 }}
        onChange={(e) => update({ ...c, notes: e.target.value })}
        helperText="Campo vazio não bloqueia a conclusão. Não é exigido anexar comprovante para confirmar as respostas."
      />
      {result.pending.length > 0 && (
        <Alert severity="warning">{result.pending.join(' ')}</Alert>
      )}
      {[18, 19, 20, 21, 22].map((page) => (
        <Link
          key={page}
          href={'/biblioteca/nr16-texto-oficial-2025.pdf#page=' + page}
          target="_blank"
          rel="noreferrer"
        >
          NR-16, Anexo (*) — página física {page}
        </Link>
      ))}
      <Link
        href="/biblioteca/tst-tema-10-raios-x-moveis.pdf#page=1"
        target="_blank"
        rel="noreferrer"
      >
        TST, Tema 10 — raios X móveis, página física 1
      </Link>
      <Link
        href="/biblioteca/tst-tema-248-radiacoes.pdf#page=1"
        target="_blank"
        rel="noreferrer"
      >
        TST, Tema 248 — radiações e período histórico, página física 1
      </Link>
    </Stack>
  );
}
