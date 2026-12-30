import {
  Alert,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Annex7Assessment,
  annex7Missing,
  annex7Epis,
  annex7Measures,
} from 'core/utils/annex7-assessment';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
const empty: Annex7Assessment = {
  version: 1,
  inspectedOn: '',
  reference: '',
  inspection: '',
  radiation: 'UNKNOWN',
  exposure: 'UNKNOWN',
  protection: 'INSUFFICIENT',
  protectionAnalysis: '',
  decision: 'AUTO',
  basis: '',
  protectionKind: 'OTHER',
  epiIds: [],
};
export function Annex7AssessmentControls({
  value,
  onChange,
  disabled,
  row,
  onEditEpi,
}: {
  value?: Annex7Assessment;
  onChange: (v: Annex7Assessment) => void;
  disabled?: boolean;
  row?: any;
  onEditEpi?: (id: number) => void;
}) {
  const a = value || empty,
    change = (p: Partial<Annex7Assessment>) => onChange({ ...a, ...p });
  const missing = annex7Missing(a, row),
    epis = annex7Measures(row).epis;
  const text = (
    key: 'inspection' | 'protectionAnalysis' | 'basis',
    label: string,
    help: string,
  ) => (
    <TextField
      fullWidth
      multiline
      minRows={3}
      disabled={disabled}
      label={label}
      value={a[key]}
      onChange={(e) => change({ [key]: e.target.value })}
      helperText={help}
      inputProps={{ maxLength: 8000 }}
    />
  );
  const select = (
    key:
      | 'radiation'
      | 'exposure'
      | 'protection'
      | 'decision'
      | 'protectionKind',
    label: string,
    options: string[][],
  ) => (
    <TextField
      fullWidth
      select
      disabled={disabled}
      label={label}
      value={a[key] || 'OTHER'}
      onChange={(e) =>
        change({ [key]: e.target.value } as Partial<Annex7Assessment>)
      }
    >
      {options.map(([v, l]) => (
        <MenuItem key={v} value={v}>
          {l}
        </MenuItem>
      ))}
    </TextField>
  );
  return (
    <Stack
      spacing={10}
      sx={(t) => ({
        color: t.palette.text.primary,
        '& .MuiFormHelperText-root:not(.Mui-error), & .MuiInputLabel-root': {
          color:
            t.palette.mode === 'dark'
              ? t.palette.text.primary
              : t.palette.text.secondary,
        },
        '& .MuiAlert-root': {
          color: t.palette.text.primary,
          ...(t.palette.mode === 'dark'
            ? { backgroundColor: alpha(t.palette.common.white, 0.08) }
            : {}),
        },
        '& .MuiAlert-message, & .MuiAlert-message .MuiTypography-root': {
          color: 'inherit',
        },
      })}
    >
      <Alert severity="info">
        A descrição, os processos, as considerações e os controles da
        caracterização integram esta avaliação. Complemente apenas o necessário;
        não é exigido outro laudo nem repetir o levantamento.
      </Alert>
      {(row?.annex10Characterization || []).map((s: any, i: number) => (
        <Stack key={i} spacing={2}>
          <Typography color="text.primary" fontWeight={600}>
            {s.label}
          </Typography>
          <Typography color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
            {s.text?.replace(/\{type\}=[^\n]*/g, '')}
          </Typography>
        </Stack>
      ))}
      {text(
        'inspection',
        'Complementação das condições de trabalho (opcional)',
        'Acrescente somente condições relevantes que ainda não constem na caracterização.',
      )}
      {select('radiation', 'Radiação examinada', [
        ['UNKNOWN', 'Ainda não determinada'],
        ['UV', 'Ultravioleta abrangida pelo Anexo 7'],
        ['MICROWAVE', 'Micro-ondas'],
        ['LASER', 'Laser'],
        ['BLACK_LIGHT', 'Somente luz negra — faixa de 400 a 320 nm'],
        ['OUTSIDE', 'Radiação fora das hipóteses do Anexo 7'],
      ])}
      {select('exposure', 'Exposição do trabalhador', [
        ['UNKNOWN', 'Elementos insuficientes'],
        ['PRESENT', 'Exposição constatada'],
        ['ABSENT', 'Ausência de exposição constatada'],
      ])}
      <Typography color="text.primary" fontWeight={400}>
        Proteção nas condições examinadas
      </Typography>
      <TextField
        fullWidth
        label="Medidas examinadas"
        value={annex7Measures(row).label}
        InputProps={{ readOnly: true }}
        helperText="Combinação identificada automaticamente nos controles existentes da caracterização. Recomendações pendentes não entram nesta combinação."
      />
      {!!epis.length && (
        <Stack spacing={5}>
          {!epis.length && (
            <Alert severity="info">
              Não há EPI vinculado a este fator. O vínculo pode ser incluído na
              coluna EPI da caracterização.
            </Alert>
          )}
          {epis.map((e: any) => (
            <Stack key={e.id} spacing={2}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <FormControlLabel
                  sx={{ m: 0 }}
                  label={`${e.equipment} — CA ${e.ca || 'não identificado'}`}
                  control={
                    <SCircularCheckbox
                      disabled={
                        disabled ||
                        !e.active ||
                        (!e.effective && !(a.epiIds || []).includes(e.id))
                      }
                      checked={(a.epiIds || []).includes(e.id)}
                      onChange={(_, checked) =>
                        change({
                          epiIds: checked
                            ? [...(a.epiIds || []), e.id]
                            : (a.epiIds || []).filter((id) => id !== e.id),
                        })
                      }
                    />
                  }
                />
                {onEditEpi && (
                  <SActionButton
                    appearance="glass"
                    disabled={disabled}
                    onClick={() => onEditEpi(e.id)}
                  >
                    Editar EPI
                  </SActionButton>
                )}
              </Stack>
              <Typography color="text.primary" variant="body2">
                Eficaz no vínculo: {e.effective ? 'Sim' : 'Não'}.{' '}
                {!e.effective
                  ? 'Revise e salve o vínculo em Editar EPI para habilitar a seleção.'
                  : ''}
              </Typography>
            </Stack>
          ))}
          <Typography color="text.primary" variant="body2">
            A seleção identifica os EPIs examinados. A adequação à radiação e às
            condições de exposição deve ser avaliada abaixo.
          </Typography>
        </Stack>
      )}
      {select('protection', 'Adequação da proteção', [
        ['INSUFFICIENT', 'Elementos insuficientes para avaliar'],
        ['ADEQUATE', 'Adequada às condições examinadas'],
        ['INADEQUATE', 'Inadequada às condições examinadas'],
      ])}
      {text(
        'protectionAnalysis',
        'Complementação da análise da proteção (opcional)',
        'Detalhe abrangência e limitações quando necessário. Os controles e as respostas dos EPIs permanecem nos campos próprios.',
      )}
      {select('decision', 'Conclusão pelo Anexo 7', [
        ['AUTO', 'Automática pelo sistema'],
        ['INCONCLUSIVE', 'Inconclusiva por insuficiência de elementos'],
        ['CHARACTERIZED', 'Insalubridade caracterizada — grau médio (20%)'],
        [
          'NOT_CHARACTERIZED',
          'Insalubridade não caracterizada pelo critério examinado',
        ],
      ])}
      {a.decision !== 'AUTO' &&
        text(
          'basis',
          'Fundamentação da decisão profissional',
          'Explique a decisão específica. Ela deve ser coerente com a exposição e a proteção examinadas.',
        )}
      {!!missing.length && (
        <Alert severity="warning">
          <Typography color="text.primary">
            Para concluir tecnicamente, falta:
          </Typography>
          <ul>
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          É possível salvar a avaliação inconclusiva. O aceite não resolve as
          limitações técnicas.
        </Alert>
      )}
    </Stack>
  );
}
