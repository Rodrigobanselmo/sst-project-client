import { Box } from '@mui/material';
import { biologicalClassification } from 'core/utils/biological-review';
import STooltip from 'components/atoms/STooltip';
import { RiskNocivityTag } from 'components/atoms/RiskNocivityTag';
import type { RiskNocivitySource } from 'core/utils/risk-nocivity';
import {
  riskInsalubrity,
  riskAsphyxiant,
  RiskInsalubritySource,
} from 'core/utils/risk-insalubrity';

export function RiskClassificationTags({
  risk,
}: {
  risk: RiskNocivitySource & RiskInsalubritySource;
}) {
  const classification =
    risk.type === 'BIO'
      ? biologicalClassification(risk)
      : riskInsalubrity(risk);
  const asphyxiant = riskAsphyxiant(risk);
  const tags = [
    asphyxiant,
    classification?.label === 'Asfixiante simples · sem grau percentual'
      ? null
      : risk.type === 'BIO' &&
          !classification?.label.startsWith('Insalubre ·') &&
          classification?.label !== 'Previdenciário · Anexo IV'
        ? null
        : classification,
  ].filter((tag): tag is { label: string; detail: string } => Boolean(tag));
  return (
    <>
      <RiskNocivityTag risk={risk} />
      {tags.map((tag) => (
        <STooltip key={tag.label} title={tag.detail}>
          <Box
            component="span"
            aria-label={tag.label}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              flexShrink: 0,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '999px',
              bgcolor: 'action.hover',
              color: 'text.primary',
              px: 4,
              py: 1,
              fontSize: 11,
              fontWeight: 500,
              lineHeight: 1.4,
              maxWidth: '100%',
            }}
          >
            {tag.label}
          </Box>
        </STooltip>
      ))}
    </>
  );
}
