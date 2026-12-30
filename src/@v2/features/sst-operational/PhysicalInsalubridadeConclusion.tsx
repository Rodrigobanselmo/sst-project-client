import { Fragment, useState } from 'react';
import { Alert, AlertTitle, Link, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { annex9CoherenceAlert } from 'core/utils/annex9-coherence-alert';
import { EsocialFormSection } from './EsocialFormSection';

export function PhysicalInsalubridadeConclusion({
  result,
  advisory = false,
  risk,
  row,
}: any) {
  const [expanded, setExpanded] = useState(false);
  const [preventiveExpanded, setPreventiveExpanded] = useState(false);
  if (!result) return null;
  const classification = advisory
    ? annex9CoherenceAlert(result, risk, row)
    : null;
  const coherence = !!classification;
  return (
    <Stack
      spacing={6}
      sx={{ minWidth: 0, overflowWrap: 'anywhere', color: 'text.primary' }}
    >
      {result.scenarioNotice && (
        <Typography variant="caption" color="text.secondary">
          {result.scenarioNotice}
        </Typography>
      )}
      <Typography
        component="strong"
        sx={(t) => ({
          color: t.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
          fontWeight: 700,
        })}
      >
        {result.headline}
      </Typography>
      {result.reviewRequired && (
        <Alert severity="warning">
          <AlertTitle sx={{ fontWeight: 700 }}>
            Atenção à fundamentação
          </AlertTitle>
          As limitações técnicas indicadas abaixo exigem revisão antes da
          confirmação desta conclusão. Os valores e a classificação da avaliação
          foram preservados.
        </Alert>
      )}
      {result.paragraphs?.map((text: string, i: number) => {
        const tokens = (result.quotations || [result.quotation])
          .filter(Boolean)
          .map((q: string) => '“' + q + '”');
        const ranges = tokens
          .map((token: string) => ({ token, start: text.indexOf(token) }))
          .filter((r: any) => r.start >= 0)
          .sort((a: any, b: any) => a.start - b.start);
        let cursor = 0;
        const parts: any[] = [];
        for (const range of ranges) {
          if (range.start < cursor) continue;
          parts.push(
            text.slice(cursor, range.start),
            <em key={range.start}>{range.token}</em>,
          );
          cursor = range.start + range.token.length;
        }
        parts.push(text.slice(cursor));
        return (
          <Typography
            key={i}
            variant="body2"
            color="text.primary"
            sx={{ whiteSpace: 'pre-wrap' }}
          >
            {parts}
          </Typography>
        );
      })}
      {coherence && (
        <Alert
          severity="warning"
          sx={(t) => ({
            color: t.palette.text.primary,
            ...(t.palette.mode === 'dark'
              ? {
                  backgroundColor: alpha(t.palette.common.white, 0.08),
                  border: `1px solid ${alpha(t.palette.common.white, 0.16)}`,
                }
              : {}),
          })}
        >
          <AlertTitle sx={{ fontWeight: 700, color: 'warning.main' }}>
            Atenção à coerência da fundamentação
          </AlertTitle>
          A avaliação apresenta risco ocupacional “{classification.label}” e
          caracteriza insalubridade em grau {result.degree || 'médio (20%)'}.
          Esses resultados têm critérios distintos e podem coexistir. A
          fundamentação deve esclarecer a relação entre as condições de
          exposição, a classificação preventiva e a conclusão legal.
        </Alert>
      )}
      {result.finalIntroduction && (
        <>
          <Typography
            component="strong"
            sx={(theme) => ({
              fontWeight: 700,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.primary.main
                  : theme.palette.text.primary,
            })}
          >
            Conclusão Final
          </Typography>
          <Typography variant="body2" color="text.primary">
            {result.finalIntroduction}
          </Typography>
        </>
      )}
      {result.jobs?.length ? (
        <Typography
          component="ul"
          variant="body2"
          color="text.primary"
          sx={{
            m: 0,
            pl: 10,
            listStyleType: 'disc',
            '& li': { display: 'list-item' },
          }}
        >
          {result.jobs.map((j: any) => (
            <li key={j.id}>
              {j.name}
              {j.sector ? ` (${j.sector})` : ''}
            </li>
          ))}
        </Typography>
      ) : result.noJobsNotice ? (
        <Typography component="ul" variant="body2" color="text.primary" sx={{ m: 0, pl: 10, listStyleType: 'disc', '& li': { display: 'list-item' } }}>
          <li>{result.noJobsNotice}</li>
        </Typography>
      ) : !result.finalIntroduction ? (
        <Typography variant="body2" color="text.primary">
          Ainda não há cargos abrangidos. A conclusão refere-se às condições da
          atividade descrita.
        </Typography>
      ) : null}
      <EsocialFormSection
        title="Base técnica e legal"
        expanded={expanded}
        onChange={setExpanded}
      >
        <Stack spacing={4}>
          {result.basisParagraphs?.map((t: string, i: number) => (
            <Typography key={i} variant="body2" color="text.primary">
              {t}
            </Typography>
          ))}
          {result.sources
            ?.filter(
              (s: any) =>
                !result.preventiveSources?.some((p: any) => p.url === s.url),
            )
            .map((s: any) => (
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
      {(result.preventiveParagraphs?.length > 0 ||
        result.preventiveSources?.length > 0) && (
        <EsocialFormSection
          title="Referências preventivas — outras fontes"
          expanded={preventiveExpanded}
          onChange={setPreventiveExpanded}
        >
          <Stack spacing={4}>
            {result.preventiveParagraphs?.map((text: string, i: number) => (
              <Typography key={i} variant="body2" color="text.primary">
                {text}
              </Typography>
            ))}
            {result.preventiveSources?.map((source: any) => (
              <Link
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {source.label}
              </Link>
            ))}
          </Stack>
        </EsocialFormSection>
      )}
    </Stack>
  );
}
