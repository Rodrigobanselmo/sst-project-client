import EditOutlined from '@mui/icons-material/EditOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useRef } from 'react';
import {
  Alert,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { Annex8Assessment } from 'core/utils/annex8-assessment';
import {
  ANNEX8_EPI_DECLARATIONS,
  annex8EpiEligibility,
  Annex8Neutralization,
} from 'core/utils/annex8-neutralization';
const initial: Annex8Neutralization = {
  mode: 'DECLARATORY',
  decision: 'NOT_DEMONSTRATED',
  epiIds: [],
  declarations: {
    selection: false,
    performance: false,
    use: false,
    management: false,
  },
  evidence: '',
  basis: '',
};
export function Annex8NeutralizationControls({
  value,
  onChange,
  presentation,
  disabled,
  selectionPending = false,
  onEditEpi,
}: {
  value?: Annex8Assessment;
  onChange: (value: Annex8Assessment) => void;
  presentation?: any;
  disabled?: boolean;
  selectionPending?: boolean;
  onEditEpi?: (epiId: number) => void;
}) {
  const a: Annex8Assessment = value || {
    version: 1,
    method: 'PENDING',
    representative: 'PENDING',
    reference: '',
    findings: '',
  };
  const n = a.neutralization || initial;
  const linked = useRef<any[]>([]);
  if (presentation?.epis) linked.current = presentation.epis;
  const epis = linked.current;
  const hasLinkedEpi = epis.some(
    (epi: any) => Number.isSafeInteger(epi.epiId) && epi.epiId > 0,
  );
  const eligibility = annex8EpiEligibility({ epis });
  const canAssessEpi = eligibility.eligible && !selectionPending;
  const update = (patch: Partial<Annex8Neutralization>) =>
    onChange({ ...a, neutralization: { ...n, ...patch } });
  const requiresAssessment = ['NEUTRALIZED', 'REDUCTION'].includes(n.decision);
  const all = Object.values(n.declarations).every(Boolean);
  return (
    <Stack
      spacing={6}
      sx={{
        pt: 4,
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
        '& .MuiFormHelperText-root:not(.Mui-error)': { color: 'text.primary' },
      }}
    >
      <Alert severity="info">
        A medição permanece intacta, sem desconto automático na aren ou no VDVR.
        O CA e a indicação comercial de antivibração, isoladamente, não
        comprovam neutralização. O SimpleSST registra a avaliação do
        profissional, sem certificar fisicamente a eficácia do EPI.
      </Alert>
      <TextField
        select
        fullWidth
        label="Avaliação da neutralização por EPI"
        value={n.decision}
        disabled={disabled}
        helperText={
          !hasLinkedEpi
            ? 'Vincule um equipamento na coluna EPI para habilitar as opções de redução ou neutralização por EPI.'
            : !canAssessEpi
              ? 'Todos os EPIs listados devem ter CA válido e estar marcados como Eficaz para habilitar redução ou neutralização por EPI.'
              : undefined
        }
        onChange={(e) => {
          const decision = e.target.value as Annex8Neutralization['decision'];
          if (!canAssessEpi && ['REDUCTION', 'NEUTRALIZED'].includes(decision))
            return;
          update({ decision });
        }}
      >
        <MenuItem value="NOT_DEMONSTRATED">
          Neutralização sem suporte suficiente
        </MenuItem>
        <MenuItem value="NOT_NEUTRALIZED">
          Neutralização não reconhecida na avaliação profissional
        </MenuItem>
        <MenuItem value="REDUCTION" disabled={!canAssessEpi}>
          Redução da exposição, sem neutralização
        </MenuItem>
        <MenuItem value="NEUTRALIZED" disabled={!canAssessEpi}>
          Neutralização reconhecida na avaliação profissional
        </MenuItem>
      </TextField>
      {hasLinkedEpi &&
        epis.map((epi: any) => {
          const pending = annex8EpiEligibility({ epis: [epi] }).pending;
          return (
            <Stack key={epi.epiId} spacing={3}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={4}
                alignItems={{ sm: 'center' }}
              >
                <Typography sx={{ flex: 1 }} color="text.primary">
                  {epi.equipment} — CA {epi.ca || 'não disponível'}
                </Typography>
                {onEditEpi && (
                  <SActionButton
                    type="button"
                    appearance="glass"
                    startIcon={<EditOutlined />}
                    disabled={disabled}
                    aria-label={`Editar EPI CA ${epi.ca}`}
                    onClick={() => onEditEpi(epi.epiId)}
                  >
                    Editar EPI
                  </SActionButton>
                )}
              </Stack>
              {pending.map((message: string) => (
                <Alert severity="warning" key={message}>
                  {message}
                </Alert>
              ))}
            </Stack>
          );
        })}
      {requiresAssessment && (
        <>
          <TextField
            select
            fullWidth
            label="Modalidade da avaliação do EPI"
            disabled={disabled || !canAssessEpi}
            value={n.mode}
            onChange={(e) =>
              update({ mode: e.target.value as Annex8Neutralization['mode'] })
            }
          >
            <MenuItem value="DECLARATORY">Checklist declaratório</MenuItem>
            <MenuItem value="DETAILED">Avaliação detalhada</MenuItem>
          </TextField>
          <Typography color="text.primary" fontWeight={400}>
            EPIs vinculados à avaliação
          </Typography>
          {!epis.length && (
            <Alert severity="warning">
              Não há EPI vinculado. Vincule o equipamento na coluna EPI antes de
              reconhecer redução ou neutralização.
            </Alert>
          )}
          {epis.map((epi: any) => (
            <FormControlLabel
              key={epi.epiId}
              disabled={disabled || selectionPending || !annex8EpiEligibility({ epis: [epi] }).eligible}
              control={
                <SCircularCheckbox
                  name={`epi-${epi.epiId}`}
                  checked={n.epiIds.includes(epi.epiId)}
                  onChange={(e) => {
                    if (disabled || selectionPending || !annex8EpiEligibility({ epis: [epi] }).eligible) return;
                    update({
                      epiIds: e.target.checked
                        ? [...new Set([...n.epiIds, epi.epiId])]
                        : n.epiIds.filter((id) => id !== epi.epiId),
                    });
                  }}
                />
              }
              label={`${epi.equipment} — CA ${epi.ca || 'não disponível'}`}
            />
          ))}
          {n.mode === 'DECLARATORY' ? (
            <>
              <Typography variant="body2" color="text.primary">
                Declare o atendimento aos requisitos aplicáveis. Não é
                necessário cadastrar documentos, preencher justificativa ou
                apresentar nova medição sob o EPI. A confirmação profissional
                será feita na próxima etapa.
              </Typography>
              <FormControlLabel
                disabled={disabled || !canAssessEpi}
                control={
                  <SCircularCheckbox
                    checked={all}
                    indeterminate={
                      !all && Object.values(n.declarations).some(Boolean)
                    }
                    onChange={(e) =>
                      update({
                        declarations: Object.fromEntries(
                          Object.keys(ANNEX8_EPI_DECLARATIONS).map((k) => [
                            k,
                            e.target.checked,
                          ]),
                        ) as Annex8Neutralization['declarations'],
                      })
                    }
                  />
                }
                label="Marcar todos os requisitos"
              />
              {Object.entries(ANNEX8_EPI_DECLARATIONS).map(([key, label]) => (
                <FormControlLabel
                  key={key}
                  disabled={disabled}
                  control={
                    <SCircularCheckbox
                      checked={
                        n.declarations[key as keyof typeof n.declarations]
                      }
                      onChange={(e) =>
                        update({
                          declarations: {
                            ...n.declarations,
                            [key]: e.target.checked,
                          },
                        })
                      }
                    />
                  }
                  label={label}
                />
              ))}
            </>
          ) : (
            <TextField
              fullWidth
              multiline
              minRows={3}
              disabled={disabled}
              label="Elementos examinados e resultados"
              value={n.evidence}
              onChange={(e) => update({ evidence: e.target.value })}
              inputProps={{ maxLength: 8000 }}
              helperText="Identifique os registros ou informações que sustentam sua avaliação. Não é necessário anexar documentos nem informar uma nova aren."
            />
          )}
        </>
      )}
      <TextField
        fullWidth
        multiline
        minRows={3}
        disabled={disabled}
        label={
          requiresAssessment && n.mode === 'DETAILED'
            ? 'Fundamentação da avaliação do EPI'
            : 'Observações sobre o EPI (opcional)'
        }
        value={n.basis}
        onChange={(e) => update({ basis: e.target.value })}
        inputProps={{ maxLength: 8000 }}
      />
      {(presentation?.neutralizationPending || []).map((message: string) => (
        <Alert key={message} severity="warning">
          {message}
        </Alert>
      ))}
    </Stack>
  );
}
