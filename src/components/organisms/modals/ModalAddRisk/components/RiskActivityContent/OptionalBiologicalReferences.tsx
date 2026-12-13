import { useState } from 'react';
import { Box, Collapse, Stack } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { OptionalBiologicalReference } from 'core/utils/biological-optional-references';
export function OptionalBiologicalReferences({
  references,
}: {
  references: OptionalBiologicalReference[];
}) {
  const [expanded, setExpanded] = useState(false);
  if (!references.length) return null;
  return (
    <Box
      sx={{
        borderTop: '1px solid',
        borderBottom: '1px solid',
        borderColor: 'divider',
        py: 6,
        mt: 8,
      }}
    >
      <SActionButton
        aria-expanded={expanded}
        aria-controls="optional-biological-references"
        onClick={() => setExpanded(!expanded)}
        endIcon={<ExpandMoreIcon />}
        sx={{
          width: '100%',
          justifyContent: 'space-between',
          textAlign: 'left',
        }}
      >
        Referências opcionais — enquadramento no cenário de uso
      </SActionButton>
      <Box sx={{ mt: 3, fontSize: 12, color: 'text.secondary' }}>
        A seleção é independente em cada cenário. Estas referências não atribuem
        grau, código eSocial, PPP ou tags ao cadastro genérico.
      </Box>
      <Collapse in={expanded}>
        <Stack id="optional-biological-references" spacing={6} sx={{ pt: 6 }}>
          {references.map((r) => (
            <Box key={r.id}>
              <Box sx={{ fontSize: 14, fontWeight: 400 }}>
                {r.activityType === 'INSALUBRIDADE'
                  ? 'Insalubridade — referência de 40%'
                  : 'Previdenciário — referência independente'}
              </Box>
              <Box sx={{ mt: 2 }}>{r.description}</Box>
              {r.subActivities?.map((s) => (
                <Box key={s.description} sx={{ pl: 6, mt: 2 }}>
                  {s.description}
                </Box>
              ))}
              <Box sx={{ mt: 2, fontSize: 12 }}>{r.normativeReference}</Box>
              <Box sx={{ mt: 2, fontSize: 12, color: 'text.secondary' }}>
                {r.condition}
              </Box>
              {r.sources.map((s, i) => (
                <Box
                  key={s}
                  component="a"
                  href={s}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ display: 'block', mt: 2, fontSize: 12 }}
                >
                  Fonte {i + 1}
                </Box>
              ))}
            </Box>
          ))}
        </Stack>
      </Collapse>
    </Box>
  );
}
