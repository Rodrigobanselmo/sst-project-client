import { useState } from 'react';
import { Link, Stack, Typography } from '@mui/material';
import { asbestosConclusion, isAsbestosRisk } from 'core/utils/asbestos-conclusion';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { EsocialFormSection } from './EsocialFormSection';

export function AsbestosDiagnostic({ risk, row, onEdit, disabled, preview = false }: any) {
  const [basisExpanded, setBasisExpanded] = useState(false);
  if (!isAsbestosRisk(risk)) return null;
  const result = asbestosConclusion(risk, row);
  const summary = result.status === 'NOT_APPLICABLE'
    ? 'No cenário de anfibólios ou mistura, o limite de 2,0 f/cm³ da crisotila não se aplica. A seleção da variedade não comprova sua identidade. A inaplicabilidade desse limite não conclui ausência de insalubridade ou de risco, nem autoriza o uso do amianto.'
    : result.status === 'INCONCLUSIVE'
      ? 'Revise a identificação da fibra e os dados técnicos da avaliação. Ainda não há elementos válidos suficientes para concluir pelo critério quantitativo da crisotila.'
      : result.text.split('\n\n')[0];
  return <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
    <InsalubridadeDiagnosticHeader annex={12} title="Insalubridade — NR-15, Anexo 12 — Asbesto" onEdit={onEdit} disabled={disabled} preview={preview} />
    <Typography variant="body2" sx={(theme) => ({
      color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary,
      fontWeight: 700,
    })}>{result.statusLabel}</Typography>
    <Typography variant="body2" color="text.primary">{summary}</Typography>
    <EsocialFormSection title="Base técnica e legal" expanded={basisExpanded} onChange={setBasisExpanded}>
      <Stack spacing={5}>
        <Typography variant="body2" color="text.primary" sx={{whiteSpace:'pre-wrap'}}>{result.text}</Typography>
        {result.sources.map(source => <Link key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" variant="caption">{source.label}</Link>)}
      </Stack>
    </EsocialFormSection>
  </Stack>;
}
