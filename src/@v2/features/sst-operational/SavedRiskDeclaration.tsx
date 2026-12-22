import { Alert, Stack, TextField, Typography } from '@mui/material';
import { EsocialFormSection } from './EsocialFormSection';
import { RiskDeclarationFields } from './RiskDeclarationFields';
import { civilDateDisplay } from './civil-date';
import { isDecisionBound } from './risk-declaration-policy';

/** Existing values only: no editing draft, inferred decision, or write callback. */
export function SavedRiskDeclaration({
  json,
  companyId,
  riskId,
  assessmentId,
}: {
  json: unknown;
  companyId: string;
  riskId: string;
  assessmentId: string;
}) {
  const source = json as any;
  const decision = source?.sstDeclaration?.exceptionalInclusion;
  const value = (raw: unknown) =>
    typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '';
  const fields = decision
    ? [
        [
          'Natureza da decisão',
          decision.kind === 'JUDICIAL'
            ? 'Judicial'
            : decision.kind === 'ADMINISTRATIVE'
              ? 'Administrativa'
              : value(decision.kind),
        ],
        ['Número do processo', value(decision.processNumber)],
        ['Órgão ou autoridade responsável', value(decision.authority)],
        [
          'Referência da decisão ou documento',
          value(decision.decisionReference),
        ],
        [
          'Início da abrangência',
          civilDateDisplay(value(decision.effectiveFrom)),
        ],
        ['Fim da abrangência', civilDateDisplay(value(decision.effectiveTo))],
        [
          'Trabalhadores abrangidos',
          decision.workerScope === 'ALL_ASSESSED'
            ? 'Todos os trabalhadores vinculados a esta avaliação'
            : decision.workerScope === 'REGISTRATIONS'
              ? 'Somente as matrículas indicadas'
              : value(decision.workerScope),
        ],
        [
          'Matrículas registradas',
          Array.isArray(decision.registrations)
            ? decision.registrations.map(value).join('\n')
            : '',
        ],
        [
          'Fundamentação da abrangência nesta avaliação',
          value(decision.scopeJustification),
        ],
      ]
    : [];
  return (
    <EsocialFormSection title="Registros anteriores do eSocial — consulta">
      <Stack spacing={6}>
        <Typography variant="body2" color="text.secondary">
          O serviço de eSocial está desabilitado nesta empresa. As informações
          salvas permanecem disponíveis para consulta. Consultar não altera o
          cadastro nem transmite eventos.
        </Typography>
        {decision &&
          !isDecisionBound(decision, companyId, riskId, assessmentId) && (
            <Alert severity="warning">
              A decisão salva exige revisão da identidade e abrangência antes de
              qualquer uso no eSocial.
            </Alert>
          )}
        {fields
          .filter(([, saved]) => saved)
          .map(([label, saved]) => (
            <TextField
              key={label}
              label={label}
              value={saved}
              multiline
              fullWidth
              InputProps={{ readOnly: true }}
              InputLabelProps={{ shrink: true }}
            />
          ))}
        <RiskDeclarationFields json={json} disabled consultationOnly />
      </Stack>
    </EsocialFormSection>
  );
}
