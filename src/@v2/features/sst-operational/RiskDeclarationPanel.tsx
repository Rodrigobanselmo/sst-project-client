import { SavedRiskDeclaration } from './SavedRiskDeclaration';
import { riskDeclarationVisibility } from './risk-declaration-visibility';
import { useState } from 'react';
import {
  Alert,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import { EsocialFormSection } from './EsocialFormSection';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { RiskDeclarationFields } from './RiskDeclarationFields';
import { SstDateField, useSstDateValidity } from './SstDateField';
import {
  hasSpecificEsocialCode,
  isDecisionBound,
} from './risk-declaration-policy';
import { messageOf } from './api';

type Props = Parameters<typeof RiskDeclarationFields>[0] & {
  companyId: string;
  riskId: string;
  assessmentId: string;
  code?: string;
  serviceEnabled: boolean;
};
export function RiskDeclarationPanel(props: Props) {
  const { json, code, disabled, onSave, companyId, riskId, assessmentId } =
    props;
  const { serviceEnabled } = props;
  const visibility = riskDeclarationVisibility(serviceEnabled, json);
  const source = (json || {}) as any;
  const existing = source.sstDeclaration?.exceptionalInclusion;
  const decisionBound = isDecisionBound(
    existing,
    companyId,
    riskId,
    assessmentId,
  );
  const specific = hasSpecificEsocialCode(code);
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [base, setBase] = useState('');
  const [draft, setDraft] = useState<any>({});
  const [registrationsText, setRegistrationsText] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  if (!visibility.showEditor)
    return visibility.showSavedConsultation ? (
      <SavedRiskDeclaration
        json={json}
        companyId={companyId}
        riskId={riskId}
        assessmentId={assessmentId}
      />
    ) : null;
  if (specific) return <RiskDeclarationFields {...props} />;
  const change = (key: string, value: unknown) =>
    setDraft((old: any) => ({
      ...old,
      [key]: value,
      ...(key !== 'confirmed' ? { confirmed: false } : {}),
    }));
  const begin = () => {
    if (!serviceEnabled) return;
    setBase(JSON.stringify(source));
    setDraft(
      existing
        ? { ...existing, confirmed: false }
        : {
            kind: 'JUDICIAL',
            processNumber: '',
            authority: '',
            decisionReference: '',
            effectiveFrom: '',
            effectiveTo: '',
            workerScope: 'REGISTRATIONS',
            registrations: [],
            scopeJustification: '',
            confirmed: false,
          },
    );
    setRegistrationsText((existing?.registrations || []).join('\n'));
    setDescription(source.sstDeclaration?.agentDescription || '');
    setError('');
    setEditing(true);
  };
  const save = async () => {
    if (!serviceEnabled || disabled || !onSave) return;
    if (JSON.stringify(source) !== base)
      return setError(
        'A avaliação mudou. Cancele e abra novamente para carregar os dados atuais.',
      );
    if (
      !datesValid ||
      !draft.effectiveFrom ||
      (draft.effectiveTo && draft.effectiveTo < draft.effectiveFrom) ||
      !/^(?:\d{17}|\d{20}|\d{21})$/.test(draft.processNumber) ||
      !draft.authority?.trim() ||
      !draft.decisionReference?.trim() ||
      !draft.scopeJustification?.trim() ||
      !description.trim() ||
      description.length > 100 ||
      !draft.confirmed ||
      (draft.workerScope === 'REGISTRATIONS' && !draft.registrations.length)
    )
      return setError(
        'Preencha a decisão, o período, a descrição e a abrangência; confirme sua aplicação a esta avaliação.',
      );
    setBusy(true);
    setError('');
    try {
      await onSave({
        ...source,
        sstDeclaration: {
          ...source.sstDeclaration,
          agentDescription: description.trim(),
          judicialProcess: draft.processNumber,
          exceptionalInclusion: {
            ...draft,
            version: 1,
            revision: (existing?.revision || 0) + 1,
            companyId,
            riskId,
            assessmentId,
            registrations:
              draft.workerScope === 'ALL_ASSESSED' ? [] : draft.registrations,
          },
        },
      });
      setEditing(false);
      setExpanded(false);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const field = (
    key: string,
    label: string,
    maxLength: number,
    multiline = false,
  ) => (
    <TextField
      fullWidth
      label={label}
      value={draft[key] || ''}
      onChange={(e) => change(key, e.target.value)}
      disabled={busy || disabled}
      multiline={multiline}
      inputProps={{ maxLength }}
    />
  );
  return (
    <>
      <EsocialFormSection
        title="eSocial — inclusão por decisão administrativa ou judicial (05.01.001)"
        expanded={expanded}
        onChange={(open) => {
          if (busy) return;
          if (open && !editing) begin();
          setExpanded(open);
        }}
      >
        <Stack spacing={6}>
          {!existing && source.sstDeclaration && (
            <Alert severity="info">
              As condições anteriormente salvas foram preservadas. Este fator
              não possui código específico da Tabela 24; uma inclusão
              excepcional exige a decisão aplicável.
            </Alert>
          )}
          {existing && !decisionBound && (
            <Alert severity="warning">
              A decisão salva precisa de revisão da identidade e abrangência
              antes do uso no eSocial.
            </Alert>
          )}
          {decisionBound && (
            <Alert severity="info">
              Inclusão excepcional vinculada a esta avaliação — código
              05.01.001. A decisão delimita o período e os trabalhadores
              abrangidos.
            </Alert>
          )}
          {editing && (
            <Stack spacing={6}>
              <Typography variant="body2" color="text.secondary">
                Use somente quando uma decisão determinar a inclusão deste fator
                sem código específico na Tabela 24. O cadastro geral permanece
                inalterado; salvar não transmite o evento.
              </Typography>
              <TextField
                select
                label="Natureza da decisão"
                value={draft.kind}
                onChange={(e) => change('kind', e.target.value)}
                disabled={busy || disabled}
              >
                <MenuItem value="JUDICIAL">Judicial</MenuItem>
                <MenuItem value="ADMINISTRATIVE">Administrativa</MenuItem>
              </TextField>
              {field(
                'processNumber',
                'Número do processo (17, 20 ou 21 dígitos)',
                21,
              )}
              {field('authority', 'Órgão ou autoridade responsável', 200)}
              {field(
                'decisionReference',
                'Referência da decisão ou documento',
                1000,
                true,
              )}
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={6}>
                <SstDateField
                  label="Início da abrangência"
                  value={draft.effectiveFrom}
                  onChange={(v) => change('effectiveFrom', v)}
                  onValidityChange={dateFieldValidity('from')}
                  disabled={busy || disabled}
                />
                <SstDateField
                  label="Fim da abrangência (inclusive, opcional)"
                  value={draft.effectiveTo || ''}
                  onChange={(v) => change('effectiveTo', v)}
                  onValidityChange={dateFieldValidity('to')}
                  disabled={busy || disabled}
                />
              </Stack>
              <TextField
                select
                label="Trabalhadores abrangidos"
                value={draft.workerScope}
                onChange={(e) => change('workerScope', e.target.value)}
                disabled={busy || disabled}
              >
                <MenuItem value="REGISTRATIONS">
                  Somente as matrículas indicadas
                </MenuItem>
                <MenuItem value="ALL_ASSESSED">
                  Todos os trabalhadores vinculados a esta avaliação
                </MenuItem>
              </TextField>
              {draft.workerScope === 'REGISTRATIONS' && (
                <TextField
                  multiline
                  label="Matrículas do eSocial (uma por linha)"
                  value={registrationsText}
                  onChange={(e) => {
                    setRegistrationsText(e.target.value);
                    change('registrations', [
                      ...new Set(
                        e.target.value
                          .split('\n')
                          .map((v) => v.trim())
                          .filter(Boolean),
                      ),
                    ]);
                  }}
                  disabled={busy || disabled}
                  helperText="Somente matrículas desta empresa, vinculadas à avaliação no período aplicável."
                />
              )}
              {field(
                'scopeJustification',
                'Fundamentação da abrangência nesta avaliação',
                2000,
                true,
              )}
              <TextField
                label="Descrição do agente para o eSocial"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  change('confirmed', false);
                }}
                inputProps={{ maxLength: 100 }}
                disabled={busy || disabled}
              />
              <FormControlLabel
                sx={{
                  color: 'text.primary',
                  '& .MuiTypography-root': { color: 'text.primary' },
                }}
                control={
                  <Checkbox
                    icon={<RadioButtonUncheckedRounded />}
                    checkedIcon={<CheckCircleRounded />}
                    checked={!!draft.confirmed}
                    onChange={(e) => change('confirmed', e.target.checked)}
                    disabled={busy || disabled}
                  />
                }
                label="Conferi que a decisão determina a inclusão deste fator e abrange esta empresa, avaliação, período e trabalhadores."
              />
              {error && <Alert severity="error">{error}</Alert>}
              <Stack direction="row" spacing={4}>
                <SActionButton
                  appearance="brand-light"
                  onClick={() => {
                    setEditing(false);
                    setExpanded(false);
                  }}
                  disabled={busy}
                >
                  Cancelar
                </SActionButton>
                {!disabled && (
                  <SActionButton
                    appearance="brand-heavy"
                    onClick={save}
                    disabled={busy || !datesValid}
                  >
                    Salvar decisão na avaliação
                  </SActionButton>
                )}
              </Stack>
            </Stack>
          )}
        </Stack>
      </EsocialFormSection>
      {decisionBound && !editing && <RiskDeclarationFields {...props} />}
    </>
  );
}
