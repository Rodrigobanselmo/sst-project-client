import { hostedNioshSource } from 'core/utils/hosted-niosh-sources';
import { Box, Link, Typography } from '@mui/material';
import { SInput } from 'components/atoms/SInput';
import { IUseAddRisk } from '../../hooks/useAddRisk';
import {
  getNioshAdditionalInformation,
  NIOSH_ADDITIONAL_FIELDS,
  NioshAdditionalKey,
  nioshSupplementLink,
} from './niosh-additional-information.util';
export function NioshAdditionalFields({
  riskData,
  group,
}: {
  riskData: IUseAddRisk['riskData'];
  group: 'identification' | 'cancer' | 'evidence' | 'idlh' | 'references';
}) {
  const data = getNioshAdditionalInformation(riskData.json, riskData.cas);
  if (group === 'references') {
    const links = Array.isArray(data?.links)
      ? data.links.filter(
          (u): u is string =>
            typeof u === 'string' && Boolean(nioshSupplementLink(u)),
        )
      : [];
    if (!links.length) return null;
    return (
      <Box component="details" sx={{ mt: 8 }}>
        <Typography
          component="summary"
          sx={{ fontSize: 13, cursor: 'pointer', color: 'text.primary' }}
        >
          Fichas e publicações complementares — NIOSH
        </Typography>
        {links.map((url) => (
          <Link
            key={url}
            href={hostedNioshSource(url)}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ display: 'block', mt: 5, fontSize: 13 }}
          >
            {nioshSupplementLink(url)}
          </Link>
        ))}
      </Box>
    );
  }
  const keys: NioshAdditionalKey[] =
    group === 'identification'
      ? ['formula', 'conversion', 'rtecs', 'dot']
      : group === 'cancer'
        ? ['cancerSite']
        : group === 'idlh'
          ? ['idlh']
          : ['symptoms', 'targetOrgans', 'idlh'];
  if (group === 'cancer' && !data?.fields.cancerSite?.value) return null;
  if (group !== 'identification' && !data) return null;
  const content = (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns:
          group === 'identification'
            ? { xs: 'minmax(0,1fr)', md: 'repeat(2,minmax(0,1fr))' }
            : 'minmax(0,1fr)',
        gap: 8,
        mt: 8,
        minWidth: 0,
      }}
    >
      {keys.map((key) => {
        const property = data?.fields[key];
        return (
          <Box key={key} sx={{ minWidth: 0 }}>
            <SInput
              fullWidth
              labelPosition="center"
              label={NIOSH_ADDITIONAL_FIELDS[key]}
              InputLabelProps={{ shrink: true }}
              InputProps={{ readOnly: true }}
              value={property?.value ?? ''}
              placeholder="Não informado na fonte NIOSH."
              multiline
              minRows={1}
              maxRows={8}
              size="small"
            />
            {property?.entries?.map((entry, index) => (
              <Link
                key={`${entry.sourceUrl}-${index}`}
                href={hostedNioshSource(entry.sourceUrl, entry.sourceField)}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'block', fontSize: 12, mt: 3 }}
              >
                Fonte: NIOSH Pocket Guide
                {property.entries && property.entries.length > 1
                  ? ` — variante ${index + 1}`
                  : ''}
              </Link>
            ))}
            {group === 'evidence' &&
              property?.entries?.map((entry, i) => (
                <Box
                  key={i}
                  sx={{
                    mt: 4,
                    fontSize: 12,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  }}
                >
                  <Typography sx={{ fontSize: 12 }}>
                    Original: {entry.originalValue ?? 'Não informado'}
                  </Typography>
                </Box>
              ))}
          </Box>
        );
      })}
    </Box>
  );
  if (group === 'evidence' || group === 'idlh')
    return (
      <Box component="details" sx={{ mt: 6, minWidth: 0 }}>
        <Typography
          component="summary"
          sx={{ fontSize: 13, cursor: 'pointer', color: 'text.primary' }}
        >
          {group === 'idlh'
            ? 'Conferir referência e qualificadores do IPVS — NIOSH'
            : 'Conferir referências NIOSH de sintomas, órgãos-alvo e IPVS'}
        </Typography>
        {content}
      </Box>
    );
  return content;
}
