import { useState } from 'react';
import { useQuery } from 'react-query';
import { Alert, Link, Stack, Typography } from '@mui/material';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { EsocialFormSection } from './EsocialFormSection';

type Presentation = {
  headline: string; paragraphs: string[]; finalIntroduction: string | null;
  jobs: { id: string; name: string; sector?: string }[];
  sources: { label: string; url: string }[]; basisParagraphs: string[]; preventiveParagraphs: string[];
};

/** A mesma apresentação estruturada usada pela montagem do Word, somente leitura. */
export function Annex12ReportDiagnostic({ risk, row, workspaceId, onEdit, disabled }: any) {
  const { companyId } = useGetCompanyId();
  const [basis, setBasis] = useState(false);
  const [preventive, setPreventive] = useState(false);
  const unitId = workspaceId || row?.workspaceId;
  const enabled = String(risk?.appendix) === '12' && !!companyId && !!unitId && !!row?.id && !!row?.riskFactorGroupDataId;
  const query = useQuery<Presentation>(['annex12-report-conclusion', companyId, unitId, row?.riskFactorGroupDataId, row?.id,
    JSON.stringify([row?.json, row?.activities, row?.epis])], async ({ signal }) =>
    (await api.get(`${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex12-conclusion`,
      { params: { workspaceId: unitId }, signal })).data, { enabled, staleTime: 0 });
  if (String(risk?.appendix) !== '12') return null;
  const data = query.data;
  const strong = (text: string) => <Typography component="strong" sx={theme => ({ fontWeight: 700,
    color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary })}>{text}</Typography>;
  return <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
    <InsalubridadeDiagnosticHeader annex={12} onEdit={onEdit} disabled={disabled} />
    {query.isError ? <Alert severity="error">Não foi possível consultar a conclusão completa. Atualize a página para conferir.</Alert>
      : !enabled || query.isLoading ? <Typography variant="body2" color="text.primary">Conferindo conclusão e cargos abrangidos…</Typography>
      : !data ? <Alert severity="warning">Conclusão indisponível para esta avaliação.</Alert> : <>
        {strong(data.headline)}
        {data.paragraphs.map((text, index) => <Typography key={index} variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-line' }}>{text}</Typography>)}
        {data.finalIntroduction && <>{strong('Conclusão Final')}<Typography variant="body2" color="text.primary">{data.finalIntroduction}</Typography></>}
        {data.jobs.length ? <Typography component="ul" variant="body2" color="text.primary" sx={{ m: 0, pl: 10, listStyleType: 'disc', '& li': { display: 'list-item' } }}>
          {data.jobs.map(job => <li key={job.id}>{job.name}{job.sector ? ` (${job.sector})` : ''}</li>)}
        </Typography> : <Typography variant="body2" color="text.primary">Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.</Typography>}
        <EsocialFormSection title="Base técnica e legal" expanded={basis} onChange={setBasis}><Stack spacing={5}>
          {data.basisParagraphs.map((text, index) => <Typography key={index} variant="body2" color="text.primary">{text}</Typography>)}
          {data.sources.map(source => <Link key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" variant="body2">{source.label}</Link>)}
        </Stack></EsocialFormSection>
        {!!data.preventiveParagraphs.length && <EsocialFormSection title="Referências preventivas — outras fontes" expanded={preventive} onChange={setPreventive}><Stack spacing={5}>
          {data.preventiveParagraphs.map((text, index) => <Typography key={index} variant="body2" color="text.primary">{text}</Typography>)}
        </Stack></EsocialFormSection>}
      </>}
  </Stack>;
}
