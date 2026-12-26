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
  evaluateMotorcycleConditions,
  MOTORCYCLE_LABELS,
  MotorcycleConditions,
  selectedMotorcycleActivity,
} from 'core/utils/motorcycle-conditions';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
export function MotorcycleConditionsForm({
  watch,
  setValue,
  data,
  setMotorcycleDateValid,
  reviewRequired = false,
}: IUseModalActivity & { reviewRequired?: boolean }) {
  const activities = watch('activities'),
    saved = watch('motorcycleConditions');
  if (!selectedMotorcycleActivity(activities)) return null;
  const c: MotorcycleConditions = saved || { version: 1 };
  const change = (key: string, value: string) =>
    setValue(
      'motorcycleConditions',
      { ...c, [key]: value || undefined },
      { shouldDirty: true },
    );
  const labels: Record<string, string> = {
    motorcycle: 'Definição do veículo',
    registrationRequired: 'Emplacamento obrigatório',
    licenseRequired: 'CNH obrigatória',
    workDisplacement: 'Deslocamento laboral',
    publicRoads: 'Vias abertas ao público',
    commuteOnly: 'Somente residência/posto/retorno',
    privateInternalOnly: 'Condução em locais privados ou internos',
    localAccessRoadsOnly: 'Somente estradas locais ou caminhos',
    extremelyReduced: 'Tempo extremamente reduzido',
  };
  const result = evaluateMotorcycleConditions(activities, c, data.exposure);
  return (
    <Stack spacing={8}>
      <Typography
        variant="subtitle2"
        sx={{ color: 'text.primary', fontWeight: 400 }}
      >
        Condições de utilização de motocicletas — Anexo V
      </Typography>
      <Alert severity="info">
        Inclui motonetas e veículos de duas rodas com ou sem side-car, conforme
        item 2.2. O nome do cargo não comprova o uso laboral. Avalie as vias, o
        veículo e as exclusões; controles e probabilidade residual não afastam
        automaticamente a periculosidade.{' '}
        {reviewRequired ? 'Complete as condições para confirmar o aceite e salvar a avaliação.' : 'É possível salvar uma avaliação com pendências.'}
      </Alert>
      <SstDateField
        label="Data de referência da avaliação"
        value={c.assessmentDate || ''}
        onChange={(v) => change('assessmentDate', v)}
        onValidityChange={setMotorcycleDateValid}
        helperText="A regra atual vigora desde 03/04/2026. Períodos anteriores requerem análise específica."
      />
      {Object.entries(MOTORCYCLE_LABELS).map(([key, label]) => (
        <TextField
          key={key}
          fullWidth
          select
          size="small"
          label={labels[key]}
          helperText={label}
          value={c[key] || ''}
          onChange={(e) => change(key, e.target.value)}
        >
          <MenuItem value="">Não informado</MenuItem>
          <MenuItem value="YES">Sim, confirmado</MenuItem>
          <MenuItem value="NO">Não, confirmado</MenuItem>
          <MenuItem value="UNKNOWN">Desconhecido / não verificado</MenuItem>
        </TextField>
      ))}
      <Alert severity="info">
        Exposição informada:{' '}
        {data.exposure === 'O'
          ? 'ocasional, entendida neste diagnóstico como eventual/fortuita'
          : data.exposure === 'HI'
            ? 'habitual/intermitente'
            : data.exposure === 'HP'
              ? 'habitual/permanente'
              : 'não informada'}
        . O item 3.2(d) exclui o uso eventual/fortuito e o habitual por tempo
        extremamente reduzido; não foi fixado limite automático de minutos. A
        classificação cabe ao profissional.
      </Alert>
      <TextField
        fullWidth
        multiline
        minRows={3}
        label="Observações complementares (opcional)"
        value={c.notes || ''}
        inputProps={{ maxLength: 4000 }}
        onChange={(e) => change('notes', e.target.value)}
        helperText="Campo vazio não bloqueia a conclusão. Não é exigido anexar comprovante para confirmar as respostas."
      />
      {result.pending.length > 0 && (
        <Alert severity="warning">{result.pending.join(' ')}</Alert>
      )}
      <Link
        href="/biblioteca/nr16-texto-oficial-2025.pdf#page=16"
        target="_blank"
        rel="noreferrer"
      >
        NR-16 — Anexo V, página física 16
      </Link>
      <Link
        href="/biblioteca/nr16-texto-oficial-2025.pdf#page=17"
        target="_blank"
        rel="noreferrer"
      >
        Continuação das exclusões e laudo, página física 17
      </Link>
    </Stack>
  );
}
