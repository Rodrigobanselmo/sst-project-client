import { isSilicaNormalizedRisk } from 'core/utils/silica-normalized-conclusion';
import { isManganeseRisk } from 'core/utils/manganese-conclusion';
import { Stack, Typography } from '@mui/material';
import {
  chemicalNr15Conclusion,
  chemicalComparisons,
  fractionLabel,
} from 'core/utils/chemical-measurement';
import { isAsbestosRisk } from 'core/utils/asbestos-conclusion';
export function ChemicalMeasurementDiagnostic({ risk, row }: any) {
  const q = row?.json;
  if (isSilicaNormalizedRisk(risk) || isManganeseRisk(risk) || q?.chemicalMeasurementVersion !== 1) return null;
  const nr = chemicalNr15Conclusion(risk, q);
  return (
    <Stack spacing={5}>
      <Typography color="text.primary">
        Resultados quantitativos por fonte e critério
      </Typography>
      {chemicalComparisons(risk, q)
        .filter((r) => r.valid)
        .map((r) => (
          <Typography key={r.criterion.id} color="text.primary">
            {r.criterion.label} — {fractionLabel(r.criterion.fraction)}:{' '}
            {r.displayValue} {r.criterion.unit}; limite {r.limit}{' '}
            {r.criterion.unit}.{' '}
            {r.exceeded ? 'Limite ultrapassado.' : 'Limite não ultrapassado.'}
          </Typography>
        ))}
      {!isAsbestosRisk(risk) &&
        ['11', '12'].includes(String(risk?.appendix)) && (
          <>
            <Typography color="text.primary">
              NR-15 —{' '}
              {nr.status === 'INCONCLUSIVE'
                ? 'Inconclusivo'
                : nr.characterized
                  ? 'Limite excedido'
                  : 'Limite não excedido'}
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }} color="text.primary">
              {nr.text}
            </Typography>
          </>
        )}
    </Stack>
  );
}
