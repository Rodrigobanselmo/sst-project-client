import { useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { benzenePreventionPresentation } from 'core/utils/benzene-prevention-presentation';
import { EsocialFormSection } from './EsocialFormSection';

export function BenzenePreventionPgr({ risk, row }: { risk: any; row: any }) {
  const [expanded, setExpanded] = useState(false);
  const p = benzenePreventionPresentation(risk, row);
  if (!p) return null;
  return (
    <EsocialFormSection
      title="PGR — Gestão da exposição ao benzeno"
      expanded={expanded}
      onChange={setExpanded}
    >
      <Stack
        spacing={6}
        sx={{
          color: 'text.primary',
          overflowWrap: 'anywhere',
          '& .MuiTypography-root': { color: 'text.primary' },
        }}
      >
        <Typography variant="body2">
          Este complemento integra o PGR, junto aos controles e às recomendações
          do risco. Não é impresso na conclusão do laudo de insalubridade.
        </Typography>
        {[
          ['Controles de engenharia existentes', p.engineering],
          ['Medidas administrativas existentes', p.administrative],
          ['EPIs vinculados', p.epis],
        ].map(([label, values]) => (
          <Stack spacing={3} key={label as string}>
            <Typography variant="body2" fontWeight={400}>
              {label}
            </Typography>
            {(values as string[]).length ? (
              (values as string[]).map((value) => (
                <Typography variant="body2" key={value}>
                  {value}
                </Typography>
              ))
            ) : (
              <Typography variant="body2">
                Nenhuma medida vinculada nesta categoria.
              </Typography>
            )}
          </Stack>
        ))}
        <Typography variant="body2">
          Recomendações vinculadas ao plano de ação
        </Typography>
        {p.recommendations.length ? (
          p.recommendations.map((rec: any, index: number) => (
            <Typography variant="body2" key={index}>
              {rec.name} — Status registrado: {rec.status}.
              {rec.responsible ? ` Responsável: ${rec.responsible}.` : ''}
            </Typography>
          ))
        ) : (
          <Typography variant="body2">
            Nenhuma recomendação vinculada.
          </Typography>
        )}
        {p.fields.map((field) => (
          <Typography
            variant="body2"
            key={field.label}
            sx={{ whiteSpace: 'pre-wrap' }}
          >
            {field.label}: {field.value}
          </Typography>
        ))}
        <Typography variant="body2">{p.note}</Typography>
      </Stack>
    </EsocialFormSection>
  );
}
