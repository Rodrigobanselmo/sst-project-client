import { isAnnex13ActivityRisk } from 'components/organisms/modals/ModalAddActivity/components/annex13-wizard-flow';
import { useQuery } from 'react-query';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';
import { useState } from 'react';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { EsocialFormSection } from './EsocialFormSection';
import {ANNEX11_JOURNEY_SOURCES,validAnnex11Journey} from 'core/utils/annex11-journey';
import { isSilicaNormalizedRisk } from 'core/utils/silica-normalized-conclusion';
import { isManganeseRisk } from 'core/utils/manganese-conclusion';
import { Alert, Link, Stack, Typography } from '@mui/material';
import {
  chemicalNr15Conclusion,
  annex11ConclusionMeasurement,
  chemicalComparisons,
  fractionLabel,
} from 'core/utils/chemical-measurement';
import { isAsbestosRisk } from 'core/utils/asbestos-conclusion';
export function ChemicalMeasurementDiagnostic({ risk, row, onEdit, disabled, workspaceId }: any) {
  const [urgent, setUrgent] = useState(true);
  const [basis, setBasis] = useState(false);
  const [preventive, setPreventive] = useState(false);
  const q = row?.json || {};
  const { companyId } = useGetCompanyId();
  const unitId = workspaceId || row?.workspaceId;
  const eligible = String(risk?.appendix) !== '12' && !isSilicaNormalizedRisk(risk) && !isManganeseRisk(risk) &&
    (q?.chemicalMeasurementVersion === 1 || (String(risk?.appendix) === '11' && (q?.type === 'QUI' || !isAnnex13ActivityRisk(risk))));
  const conclusionEnabled = eligible && String(risk?.appendix) === '11' &&
    !!companyId && !!unitId && !!row?.riskFactorGroupDataId && !!row?.id;
  const conclusion = useQuery<{
    text: string; paragraphs?: string[]; headline: string; hasInsalubridade: boolean;
    finalIntroduction: string | null; jobs: { id: string; name: string; sector?: string }[];
  }>(['annex11-report-conclusion', companyId, unitId, row?.riskFactorGroupDataId, row?.id,
      JSON.stringify([q, row?.epis, row?.activities])], async ({ signal }) =>
      (await api.get(`${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex11-conclusion`,
        { params: { workspaceId: unitId }, signal })).data,
    { enabled: conclusionEnabled, staleTime: 0 });
  if (!eligible) return null;
  const nr = chemicalNr15Conclusion(risk, q);
  if (String(risk?.appendix) === '11') {
    const comparisons = chemicalComparisons(risk, annex11ConclusionMeasurement(risk, q)).filter(r => r.valid);
    const renderComparison = (r: typeof comparisons[number]) => (
      <Typography key={r.criterion.id} variant="body2" color="text.primary">
        {r.criterion.label} — {fractionLabel(r.criterion.fraction)}: {r.displayValue} {r.criterion.unit}; limite {r.limit} {r.criterion.unit}. {r.exceeded ? 'Limite ultrapassado.' : 'Limite não ultrapassado.'}
        {r.conversion&&<> {r.conversion.description} <Link href={r.conversion.sourceUrl} target="_blank" rel="noopener noreferrer">Fonte NIOSH</Link></>}
      </Typography>
    );
    return <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <InsalubridadeDiagnosticHeader annex={11} onEdit={onEdit} disabled={disabled} />
      {conclusion.isError ? <Alert severity="error">Não foi possível consultar a conclusão completa. Atualize a página para conferir.</Alert>
        : !conclusionEnabled || conclusion.isLoading ? <Typography variant="body2" color="text.primary">Conferindo conclusão e cargos abrangidos…</Typography>
        : <>
          <Typography component="strong" sx={theme => ({ fontWeight: 700, color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary })}>
            {conclusion.data?.headline}
          </Typography>
          {(conclusion.data?.paragraphs || [conclusion.data?.text || '']).map((paragraph,index) => <Typography key={index} variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-line' }}>{paragraph}</Typography>)}
          {conclusion.data?.finalIntroduction && <>
            <Typography component="strong" sx={theme => ({ fontWeight: 700, color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary })}>Conclusão Final</Typography>
            <Typography variant="body2" color="text.primary">{conclusion.data.finalIntroduction}</Typography>
          </>}
          {!!conclusion.data?.jobs.length ? <Typography component="ul" variant="body2" color="text.primary" sx={{ m: 0, pl: 10, listStyleType: 'disc', '& li': { display: 'list-item', listStyleType: 'disc' } }}>
            {conclusion.data.jobs.map(job => <li key={job.id}>{job.name}{job.sector ? ` (${job.sector})` : ''}</li>)}
          </Typography> : <Typography variant="body2" color="text.primary">Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.</Typography>}
        </>}
      {nr.interruptionRequired && <EsocialFormSection title="Risco grave e iminente" expanded={urgent} onChange={setUrgent}>
        <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-line' }}>
          <Typography component="span" variant="body2" sx={theme => ({ fontWeight: 700, color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary })}>Risco grave e iminente:</Typography>{' '}{nr.interruptionText}
        </Typography>
      </EsocialFormSection>}
      <EsocialFormSection title="Base técnica e legal" expanded={basis} onChange={setBasis}>
        <Stack spacing={5}>
          {comparisons.filter(r => r.criterion.source === 'NR-15').map(renderComparison)}
          <Typography variant="body2" color="text.primary">NR-15, Anexo 11: comparação com o limite de tolerância e, para os agentes sem valor teto, verificação independente do valor máximo permissível. A indicação de interrupção permanece separada da conclusão de insalubridade.</Typography>
          {ANNEX11_JOURNEY_SOURCES.map(s => <Link key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" variant="body2">{s.label}</Link>)}
        </Stack>
      </EsocialFormSection>
      {comparisons.some(r => r.criterion.source !== 'NR-15') && <EsocialFormSection title="Referências preventivas — outras fontes" expanded={preventive} onChange={setPreventive}>
        <Stack spacing={5}>
          <Typography variant="body2" color="text.primary">Comparações preventivas independentes, conforme os limites cadastrados. Não substituem o critério de insalubridade da NR-15.</Typography>
          {comparisons.filter(r => r.criterion.source !== 'NR-15').map(renderComparison)}
        </Stack>
      </EsocialFormSection>}
    </Stack>;
  }
  return (
    <Stack spacing={5}>
      <Typography color="text.primary">
        Resultados quantitativos por fonte e critério
      </Typography>
      {chemicalComparisons(risk, annex11ConclusionMeasurement(risk, q))
        .filter((r) => r.valid)
        .map((r) => (
          <Typography key={r.criterion.id} color="text.primary">
            {r.criterion.label} — {fractionLabel(r.criterion.fraction)}:{' '}
            {r.displayValue} {r.criterion.unit}; limite {r.limit}{' '}
            {r.criterion.unit}.{' '}
            {r.exceeded ? 'Limite ultrapassado.' : 'Limite não ultrapassado.'}
          </Typography>
        ))}
      {String(risk?.appendix)==='11'&&validAnnex11Journey(q.annex11Journey)&&ANNEX11_JOURNEY_SOURCES.map(s=><Link key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" variant="body2">{s.label}</Link>)}
      {!isAsbestosRisk(risk) &&
        ['11', '12'].includes(String(risk?.appendix)) && (
          <>
            <Typography color="text.primary">
              {String(risk?.appendix) === '11' ? 'Insalubridade — NR-15 — ' : 'NR-15 — '}
              {nr.status === 'INCONCLUSIVE'
                ? 'Inconclusivo'
                : nr.characterized
                  ? String(risk?.appendix) === '11' ? 'Caracterizada pelo LT avaliado' : 'Limite excedido'
                  : String(risk?.appendix) === '11' ? 'Não caracterizada pelo LT avaliado' : 'Limite não excedido'}
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }} color="text.primary">
              {nr.text}
            </Typography>
          </>
        )}
    </Stack>
  );
}
