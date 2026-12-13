import { hostedNioshSource } from 'core/utils/hosted-niosh-sources';
import { Box, Link, Typography } from '@mui/material';
import { SInput } from 'components/atoms/SInput';
import { IUseAddRisk } from '../../hooks/useAddRisk';
import {
  CHEMICAL_SAFETY_SECTIONS,
  ChemicalSafetySection,
  getRiskChemicalSafety,
} from './risk-chemical-safety.util';

export function RiskChemicalSafetyContent({
  riskData,
  section,
}: Pick<IUseAddRisk, 'riskData'> & { section: ChemicalSafetySection }) {
  const entries = getRiskChemicalSafety(riskData.json, riskData.cas, section);
  const variants = entries.length > 1;
  const title = CHEMICAL_SAFETY_SECTIONS[section].title;
  const text = entries
    .map((e, i) => (variants ? `Variante ${i + 1}\n${e.text}` : e.text))
    .join('\n\n');
  const links = [...new Set(entries.flatMap((e) => e.links))];
  return (
    <Box sx={{ minWidth: 0 }}>
      <SInput
        fullWidth
        labelPosition="center"
        label={title}
        InputLabelProps={{ shrink: true }}
        InputProps={{ readOnly: true }}
        multiline
        minRows={text ? 3 : 2}
        maxRows={16}
        value={text}
        placeholder="Não há informações NIOSH importadas para este agente."
        size="small"
        helperText={
          text
            ? variants
              ? 'Tradução em português. Há variantes na fonte; confira a aplicável ao agente.'
              : 'Tradução em português; original em inglês disponível para conferência.'
            : undefined
        }
      />
      {entries.length > 0 && (
        <>
          <Box component="details" sx={{ mt: 5 }}>
            <Typography
              component="summary"
              sx={{ cursor: 'pointer', color: 'text.primary', fontSize: 13 }}
            >
              Conferir original em inglês
            </Typography>
            <SInput
              fullWidth
              labelPosition="center"
              label={`Original NIOSH — ${title}`}
              InputLabelProps={{ shrink: true }}
              InputProps={{ readOnly: true }}
              multiline
              minRows={3}
              maxRows={16}
              value={entries
                .map((e, i) =>
                  variants
                    ? `Variante ${i + 1} — ${e.name}\n${e.originalText}`
                    : e.originalText,
                )
                .join('\n\n')}
              size="small"
              sx={{ mt: 8 }}
            />
          </Box>
          {entries.map((e, i) => (
            <Link
              key={`${e.url}-${i}`}
              href={hostedNioshSource(
                e.url,
                CHEMICAL_SAFETY_SECTIONS[section].field,
              )}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'block',
                mt: 4,
                fontSize: 13,
                overflowWrap: 'anywhere',
              }}
            >
              {variants
                ? `Fonte NIOSH — variante ${i + 1}`
                : 'Fonte: NIOSH Pocket Guide'}
            </Link>
          ))}
          {links.map((url) => (
            <Link
              key={url}
              href={hostedNioshSource(url)}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'block',
                mt: 4,
                fontSize: 13,
                overflowWrap: 'anywhere',
              }}
            >
              {section === 'firstAid'
                ? 'Consultar procedimentos completos de primeiros socorros — NIOSH'
                : 'Consultar códigos de proteção pessoal e higiene — NIOSH'}
            </Link>
          ))}
        </>
      )}
    </Box>
  );
}
