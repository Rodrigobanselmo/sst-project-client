import { useState } from 'react';
import { Link, Stack, Typography } from '@mui/material';
import {
  isManganeseRisk,
  manganeseConclusion,
} from 'core/utils/manganese-conclusion';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { EsocialFormSection } from './EsocialFormSection';
export function ManganeseDiagnostic({ risk, row, onEdit, disabled }: any) {
  const [expanded, setExpanded] = useState(false);
  if (!isManganeseRisk(risk)) return null;
  const result = manganeseConclusion(risk, row);
  return (
    <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <InsalubridadeDiagnosticHeader
        annex={12}
        title="Insalubridade — NR-15, Anexo 12 — Manganês"
        onEdit={onEdit}
        disabled={disabled}
      />
      <Typography
        variant="body2"
        sx={(theme) => ({
          fontWeight: 700,
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.main
              : theme.palette.text.primary,
        })}
      >
        {result.statusLabel}
      </Typography>
      <Typography
        variant="body2"
        color="text.primary"
        sx={{ whiteSpace: 'pre-line' }}
      >
        {result.text}
      </Typography>
      <EsocialFormSection
        title="Base técnica e legal"
        expanded={expanded}
        onChange={setExpanded}
      >
        <Stack spacing={5}>
          <Typography
            variant="body2"
            color="text.primary"
            sx={{ whiteSpace: 'pre-wrap' }}
          >
            {result.basisText}
          </Typography>
          {result.sources
            .filter((s) => !s.url.includes('acgih.org'))
            .map((s) => (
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
      </EsocialFormSection>
      <EsocialFormSection title="Referências preventivas — outras fontes">
        <Stack spacing={5}>
          <Typography
            variant="body2"
            color="text.primary"
            sx={{ whiteSpace: 'pre-wrap' }}
          >
            {result.preventiveText}
          </Typography>
          {result.sources
            .filter((s) => s.url.includes('acgih.org'))
            .map((s) => (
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
      </EsocialFormSection>
    </Stack>
  );
}
