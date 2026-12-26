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
  evaluateTrafficAgentConditions,
  TRAFFIC_AGENT_LABELS,
  TrafficAgentConditions,
  selectedTrafficAgentActivity,
} from 'core/utils/traffic-agent-conditions';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
export function TrafficAgentConditionsForm({
  watch,
  setValue,
  data,
  setTrafficAgentDateValid,
  reviewRequired = false,
}: IUseModalActivity & { reviewRequired?: boolean }) {
  const activities = watch('activities'),
    saved = watch('trafficAgentConditions');
  if (!selectedTrafficAgentActivity(activities)) return null;
  const c: TrafficAgentConditions = saved || { version: 1 };
  const change = (key: string, value: string) =>
    setValue(
      'trafficAgentConditions',
      { ...c, [key]: value || undefined },
      { shouldDirty: true },
    );
  const labels: Record<string, string> = {
    agentDefinition: 'Condição de agente da autoridade de trânsito',
    professionalActivity: 'Atividade profissional',
    accidentOrViolenceExposure: 'Exposição a acidentes ou violências',
    extremelyReduced: 'Tempo extremamente reduzido',
  };
  const result = evaluateTrafficAgentConditions(activities, c);
  const answer = (key: string, label: string) => (
    <TextField
      key={key}
      fullWidth
      select
      size="small"
      label={labels[key] || 'Aplicabilidade da outra relação jurídica'}
      helperText={label}
      value={c[key] || ''}
      onChange={(e) => change(key, e.target.value)}
    >
      <MenuItem value="">Não informado</MenuItem>
      <MenuItem value="YES">Sim, confirmado</MenuItem>
      <MenuItem value="NO">Não, confirmado</MenuItem>
      <MenuItem value="UNKNOWN">Desconhecido / não verificado</MenuItem>
    </TextField>
  );
  return (
    <Stack spacing={8}>
      <Typography
        variant="subtitle2"
        sx={{ color: 'text.primary', fontWeight: 400 }}
      >
        Condições dos agentes das autoridades de trânsito — Anexo VI
      </Typography>
      <Alert severity="info">
        Avalie a condição profissional conforme o CTB e a exposição real,
        independentemente do local da atividade (item 3.2.1), inclusive em
        ambientes internos. O cargo e o risco genérico de trânsito não bastam.
        Não é necessário ter ocorrido acidente ou violência. Controles e
        probabilidade residual não afastam automaticamente a periculosidade.
        {reviewRequired && ' Complete as condições para confirmar o aceite e salvar a avaliação.'}
      </Alert>
      <SstDateField
        label="Data de referência da avaliação"
        value={c.assessmentDate || ''}
        onChange={(v) => change('assessmentDate', v)}
        onValidityChange={setTrafficAgentDateValid}
        helperText="Portaria MTE 1.411/2025, republicada em 26/08/2025. Períodos anteriores exigem análise específica."
      />
      {Object.entries(TRAFFIC_AGENT_LABELS)
        .filter(([key]) => key !== 'extremelyReduced')
        .map(([key, label]) => answer(key, label))}
      <TextField
        fullWidth
        select
        size="small"
        label="Relação jurídica"
        helperText="Outras relações jurídicas dependem dos termos previstos em lei, conforme item 2.2; não há concessão automática por regime ou cargo."
        value={c.legalRelationship || ''}
        onChange={(e) => change('legalRelationship', e.target.value)}
      >
        <MenuItem value="">Não informado</MenuItem>
        <MenuItem value="CLT">Empregado regido pela CLT</MenuItem>
        <MenuItem value="OTHER">Outra relação jurídica</MenuItem>
        <MenuItem value="UNKNOWN">Desconhecida / não verificada</MenuItem>
      </TextField>
      {c.legalRelationship === 'OTHER' &&
        answer(
          'otherRelationshipCovered',
          'Foi confirmada a aplicabilidade prevista em lei para a relação jurídica avaliada? A referência pode ser registrada nas observações opcionais.',
        )}
      {answer('extremelyReduced', TRAFFIC_AGENT_LABELS.extremelyReduced)}
      <Alert severity="info">
        A conclusão respeita o critério escolhido: Súmula 364, leitura literal
        da CLT ou posicionamento técnico próprio. A exposição registrada (
        {data.exposure || 'não informada'}) não é alterada pela escolha. Tempo
        extremamente reduzido requer apreciação específica no modo Súmula; não
        há limite automático de minutos.
      </Alert>
      <TextField
        fullWidth
        multiline
        minRows={3}
        label="Observações e referências (opcional)"
        value={c.notes || ''}
        inputProps={{ maxLength: 4000 }}
        onChange={(e) => change('notes', e.target.value)}
        helperText="Campo vazio não bloqueia a conclusão. Não é exigido anexar comprovante para confirmar as respostas."
      />
      {result.pending.length > 0 && (
        <Alert severity="warning">{result.pending.join(' ')}</Alert>
      )}
      {[17, 18].map((page) => (
        <Link
          key={page}
          href={'/biblioteca/nr16-texto-oficial-2025.pdf#page=' + page}
          target="_blank"
          rel="noreferrer"
        >
          NR-16, Anexo VI — página física {page}
        </Link>
      ))}
      <Link
        href="https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm#anexoi"
        target="_blank"
        rel="noreferrer"
      >
        CTB — Anexo I: definições dos agentes das autoridades de trânsito
      </Link>
    </Stack>
  );
}
