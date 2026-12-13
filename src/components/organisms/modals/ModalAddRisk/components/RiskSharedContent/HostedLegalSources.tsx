import { Box } from '@mui/material';
import {
  hostedLegalCitations,
  hostedCitationLabel,
  type HostedCitationContext,
} from 'core/utils/hosted-legal-sources';
export function HostedLegalSources({
  urls,
  ...context
}: HostedCitationContext & { urls: string[] }) {
  const links = urls.flatMap((url) => hostedLegalCitations(url, context));
  const unique = links.filter(
    (link, index) =>
      links.findIndex((other) => other.url === link.url) === index,
  );
  return (
    <>
      {unique.map((link) => (
        <Box
          component="a"
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            display: 'block',
            mt: 2,
            color: 'text.primary',
            textDecoration: 'underline',
          }}
        >
          {hostedCitationLabel(link)}
        </Box>
      ))}
    </>
  );
}
