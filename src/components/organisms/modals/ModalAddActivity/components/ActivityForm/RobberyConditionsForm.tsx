import {
  Alert,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  evaluateRobberyConditions,
  selectedRobberyOperations,
  ROBBERY_OPERATIONS,
  ROBBERY_PUBLIC_SOURCE,
  RobberyConditions,
} from 'core/utils/robbery-conditions';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
const answers: [string, string][] = [
  ['YES', 'Sim, confirmado'],
  ['NO', 'Não, confirmado'],
  ['UNKNOWN', 'Desconhecido / não verificado'],
];
export function RobberyConditionsForm({ watch, setValue }: IUseModalActivity) {
  const activities = watch('activities'),
    selected = selectedRobberyOperations(activities),
    saved = watch('robberyConditions');
  if (!selected.length) return null;
  if (selected.length !== 1)
    return (
      <Alert severity="warning">
        Individualize cada atividade do Anexo III para registrar suas condições.
      </Alert>
    );
  const operation = selected[0],
    c: RobberyConditions =
      saved?.operation === operation ? saved : { version: 1, operation };
  const change = (key: string, value: string) =>
    setValue(
      'robberyConditions',
      { ...c, [key]: value },
      { shouldDirty: true },
    );
  const shortLabels: Partial<Record<keyof RobberyConditions, string>> = {
    operationConfirmed: 'Atividade do quadro',
    professionalSecurity: 'Segurança profissional',
    exposureConfirmed: 'Exposição à violência',
    employment: 'Vínculo de empregado',
    route: 'Condição do item 2',
    authorization: 'Registro e autorização',
    publicInstallation: 'Condição pública',
    armedEscort: 'Escolta armada',
    directSupervision: 'Supervisão direta',
    electronicSecurity: 'Segurança eletrônica',
    extremelyReduced: 'Tempo extremamente reduzido',
  };
  const select = (
    key: keyof RobberyConditions,
    label: string,
    options = answers,
  ) => (
    <TextField
      fullWidth
      select
      size="small"
      label={shortLabels[key] || label}
      helperText={label}
      value={c[key] || ''}
      onChange={(e) => change(key, e.target.value)}
    >
      {options.map(([value, text]) => (
        <MenuItem key={value} value={value}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
  const result = evaluateRobberyConditions(activities, c);
  return (
    <Stack spacing={8}>
      <Typography
        variant="subtitle2"
        sx={{ color: 'text.primary', fontWeight: 400 }}
      >
        Condições de segurança pessoal ou patrimonial — Anexo III
      </Typography>
      <Alert severity="info">
        Hipótese: {ROBBERY_OPERATIONS[operation]}. O cargo e o risco genérico de
        assalto não bastam. Controles e probabilidade residual não excluem
        isoladamente a periculosidade. Não é necessário ter ocorrido um assalto
        para caracterizar a exposição.
      </Alert>
      {select(
        'operationConfirmed',
        'Atividade real corresponde à descrição da hipótese selecionada?',
      )}
      {select(
        'professionalSecurity',
        'Exerce profissionalmente segurança pessoal ou patrimonial?',
      )}
      {select(
        'exposureConfirmed',
        'Há exposição a roubos ou violência física na atividade de segurança?',
      )}
      {select(
        'employment',
        'Existe vínculo de empregado na condição avaliada?',
      )}
      {select('route', 'Condição profissional — item 2', [
        ['PRIVATE_COMPANY', '2(a) — Empresa prestadora de segurança privada'],
        ['OWN_SERVICE', '2(a) — Serviço orgânico de segurança privada'],
        [
          'PUBLIC_DIRECT',
          '2(b) — Contratação direta pela administração pública',
        ],
        ['OTHER', 'Outra condição, fora das hipóteses do item 2'],
        ['UNKNOWN', 'Desconhecida / não verificada'],
      ])}
      {['PRIVATE_COMPANY', 'OWN_SERVICE'].includes(c.route || '') && (
        <>
          {select(
            'authorization',
            'Registro e autorização da empresa/serviço foram verificados no regime vigente?',
          )}
          {c.authorization === 'YES' && (
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Referência documental (opcional)"
              helperText="Se desejar, registre o documento e o regime verificado. Deixar vazio não bloqueia a conclusão."
              value={c.authorizationEvidence || ''}
              inputProps={{ maxLength: 2000 }}
              onChange={(e) => change('authorizationEvidence', e.target.value)}
            />
          )}
          <Alert severity="info">
            O item 2(a) conserva referência à Lei 7.102/1983, revogada pela Lei
            14.967/2024. Confirme a documentação aplicável no regime vigente;
            não presuma autorização pela denominação da empresa.
          </Alert>
        </>
      )}
      {c.route === 'PUBLIC_DIRECT' &&
        select(
          'publicInstallation',
          'Contratação pública direta e atuação nas instalações ou bens públicos do item 2(b) confirmadas?',
        )}
      {operation === '6' &&
        select(
          'armedEscort',
          'Executa escolta armada no acompanhamento de carga ou valores?',
        )}
      {operation === '8' &&
        select(
          'directSupervision',
          'Supervisiona/fiscaliza diretamente locais de trabalho para acompanhar e orientar vigilantes?',
        )}
      {operation === '9' &&
        select(
          'electronicSecurity',
          'Controla/monitora locais por sistemas eletrônicos de segurança?',
        )}
      {select(
        'extremelyReduced',
        'A exposição pode ser de tempo extremamente reduzido, exigindo apreciação específica?',
      )}
      <Alert
        severity={result.status === 'REQUIRES_REVIEW' ? 'warning' : 'info'}
      >
        {result.pending.length ? result.pending.join(' ') : result.basis}
      </Alert>
      <Link
        href={ROBBERY_PUBLIC_SOURCE}
        target="_blank"
        rel="noopener noreferrer"
      >
        NR-16 — Anexo III, itens 1–3, página física 12
      </Link>
    </Stack>
  );
}
