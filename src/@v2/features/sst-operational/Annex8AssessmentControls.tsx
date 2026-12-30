import {
  Alert,
  Link,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { Annex8Assessment } from 'core/utils/annex8-assessment';
const initial: Annex8Assessment = {
  version: 1,
  method: 'PENDING',
  representative: 'PENDING',
  reference: '',
  findings: '',
};
export function Annex8AssessmentControls({
  value,
  onChange,
  disabled,
  presentation,
}: {
  value?: Annex8Assessment;
  onChange: (value: Annex8Assessment) => void;
  disabled?: boolean;
  presentation?: any;
}) {
  const v = value || initial;
  const update = (patch: Partial<Annex8Assessment>) =>
    onChange({ ...v, ...patch });
  return (
    <Stack spacing={8} sx={{
      pt: 4,
      '& .MuiFormHelperText-root:not(.Mui-error)': {
        color: (theme) => theme.palette.mode === 'dark'
          ? theme.palette.text.primary
          : theme.palette.text.secondary,
      },
    }}>
      <Alert severity="info">
        Confira a avaliação diária conforme a NHO 09 (corpo inteiro) ou NHO 10
        (mãos e braços), incluindo método, instrumentação e calibração, tempos e
        representatividade. Os resultados permanecem no campo Quantitativo. Em
        VCI, aren e VDVR são necessários. EPI, CA e marcação genérica de
        eficácia não comprovam neutralização.
      </Alert>
      <TextField
        select
        fullWidth
        label="Adequação da metodologia à NHO aplicável"
        disabled={disabled}
        value={v.method}
        onChange={(e) =>
          update({ method: e.target.value as Annex8Assessment['method'] })
        }
      >
        <MenuItem value="PENDING">Pendente de avaliação</MenuItem>
        <MenuItem value="CONFIRMED">Metodologia examinada e adequada</MenuItem>
        <MenuItem value="INSUFFICIENT">
          Elementos insuficientes para validar a metodologia
        </MenuItem>
      </TextField>
      <TextField
        select
        fullWidth
        label="Representatividade da exposição diária"
        disabled={disabled}
        value={v.representative}
        onChange={(e) =>
          update({
            representative: e.target
              .value as Annex8Assessment['representative'],
          })
        }
      >
        <MenuItem value="PENDING">Pendente de avaliação</MenuItem>
        <MenuItem value="CONFIRMED">
          Exposição diária representada pela avaliação
        </MenuItem>
        <MenuItem value="INSUFFICIENT">
          Representatividade insuficientemente sustentada
        </MenuItem>
      </TextField>
      <TextField
        fullWidth
        label="Referência técnica da avaliação (opcional)"
        value={v.reference}
        disabled={disabled}
        inputProps={{ maxLength: 8000 }}
        onChange={(e) => update({ reference: e.target.value })}
        helperText="Identificação do laudo ou registro que sustenta a avaliação. Preserve as medições no campo próprio."
      />
      <TextField
        fullWidth
        multiline
        minRows={3}
        label="Complementação técnica (opcional)"
        value={v.findings}
        disabled={disabled}
        inputProps={{ maxLength: 8000 }}
        onChange={(e) => update({ findings: e.target.value })}
        helperText="Complemente somente o necessário sobre método, condições, tempos, representatividade e controles efetivamente examinados. Não apresente recomendações como medidas implantadas."
      />
      {presentation?.sources?.map((s: any) => (
        <Link
          key={s.url}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.label}
        </Link>
      ))}
    </Stack>
  );
}
