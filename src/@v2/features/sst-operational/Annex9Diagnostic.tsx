import { Fragment, useState } from 'react';
import { Alert, AlertTitle, Link, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { annex9CoherenceAlert } from 'core/utils/annex9-coherence-alert';
import {EsocialFormSection} from './EsocialFormSection';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';

export function Annex9Conclusion({
  result,
  advisory = false,
  risk,
  row,
}: any) {
  const [expanded, setExpanded] = useState(false);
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
      {result.scenarioNotice && <Typography variant="caption" color="text.secondary">{result.scenarioNotice}</Typography>}
      <Typography
        component="strong"
        sx={(t) => ({
          color: t.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
          fontWeight: 700,
        })}
      >
        {result.headline}
      </Typography>
      {result.paragraphs?.map((text: string, i: number) => {
        const quote = '“' + result.quotation + '”',
          start = text.indexOf(quote);
        return (
          <Typography
            key={i}
            variant="body2"
            color="text.primary"
            sx={{ whiteSpace: 'pre-wrap' }}
          >
            {start < 0 ? (
              text
            ) : (
              <Fragment>
                {text.slice(0, start)}
                <em>{quote}</em>
                {text.slice(start + quote.length)}
              </Fragment>
            )}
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
          caracteriza insalubridade em grau médio (20%). Esses resultados têm
          critérios distintos e podem coexistir. A fundamentação deve esclarecer
          a relação entre as condições de exposição, a classificação preventiva
          e a conclusão legal.
        </Alert>
      )}
      {result.finalIntroduction && (
        <>
          <Typography component="strong" sx={theme=>({fontWeight:700,color:theme.palette.mode==='dark'?theme.palette.primary.main:theme.palette.text.primary})}>
            Conclusão Final
          </Typography>
          <Typography variant="body2" color="text.primary">
            {result.finalIntroduction}
          </Typography>
        </>
      )}
      {result.jobs?.length ? <Typography component="ul" variant="body2" color="text.primary" sx={{m:0,pl:10,listStyleType:'disc','& li':{display:'list-item'}}}>
        {result.jobs.map((j:any)=><li key={j.id}>{j.name}{j.sector ? ` (${j.sector})` : ''}</li>)}
      </Typography> : <Typography variant="body2" color="text.primary">Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.</Typography>}
      <EsocialFormSection title="Base técnica e legal" expanded={expanded} onChange={setExpanded}>
        <Stack spacing={4}>
          {result.basisParagraphs?.map((t: string, i: number) => (
            <Typography key={i} variant="body2" color="text.primary">
              {t}
            </Typography>
          ))}
          {result.sources?.map((s: any) => (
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
export function Annex9Diagnostic({
  risk,
  row,
  companyId,
  workspaceId,
  onReview,
  disabled,
}: any) {
  const query = useQuery(
    ['annex9-conclusion', companyId, workspaceId, row.id, row],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex9-conclusion`,
          { params: { workspaceId }, signal },
        )
      ).data,
    {
      enabled:
        !!companyId && !!workspaceId && !!row.id && !!row.riskFactorGroupDataId,
      retry: false,
    },
  );
  return (
    <Stack spacing={6}>
      <InsalubridadeDiagnosticHeader
        annex={9}
        title={query.data?.title || `Insalubridade — NR-15, Anexo 9 — ${risk.name}`}
        onEdit={onReview}
        disabled={disabled}
      />
      {query.isFetching ? (
        <Typography>Conferindo avaliação…</Typography>
      ) : query.isError ? (
        <Alert severity="error">
          Não foi possível conferir a avaliação do Anexo 9.
        </Alert>
      ) : (
        <Annex9Conclusion result={query.data} advisory risk={risk} row={row} />
      )}
    </Stack>
  );
}
