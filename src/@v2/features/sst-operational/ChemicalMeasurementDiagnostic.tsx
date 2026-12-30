import { isAnnex13ActivityRisk } from 'components/organisms/modals/ModalAddActivity/components/annex13-wizard-flow';
import { useQuery } from 'react-query';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';
import { useState } from 'react';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { EsocialFormSection } from './EsocialFormSection';
import { PhysicalInsalubridadeConclusion } from './PhysicalInsalubridadeConclusion';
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
    basisParagraphs: string[]; sources: {label:string;url:string}[];
    preventiveParagraphs: string[]; preventiveSources: {label:string;url:string}[];
  }>(['annex11-report-conclusion', companyId, unitId, row?.riskFactorGroupDataId, row?.id,
      JSON.stringify([q, row?.epis, row?.activities])], async ({ signal }) =>
      (await api.get(`${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex11-conclusion`,
        { params: { workspaceId: unitId }, signal })).data,
    { enabled: conclusionEnabled, staleTime: 0 });
  if (!eligible) return null;
  const nr = chemicalNr15Conclusion(risk, q);
  if (String(risk?.appendix) === '11') {
    return <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <InsalubridadeDiagnosticHeader annex={11} onEdit={onEdit} disabled={disabled} />
      {conclusion.isError ? <Alert severity="error">Não foi possível consultar a conclusão completa. Atualize a página para conferir.</Alert>
        : !conclusionEnabled || conclusion.isLoading ? <Typography variant="body2" color="text.primary">Conferindo conclusão e cargos abrangidos…</Typography>
        : <PhysicalInsalubridadeConclusion result={conclusion.data} />}

      {nr.interruptionRequired && <EsocialFormSection title="Risco grave e iminente" expanded={urgent} onChange={setUrgent}>
        <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-line' }}>
          <Typography component="span" variant="body2" sx={theme => ({ fontWeight: 700, color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary })}>Risco grave e iminente:</Typography>{' '}{nr.interruptionText}
        </Typography>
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
