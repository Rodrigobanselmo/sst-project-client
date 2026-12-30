import { PhysicalNr15Diagnostic } from './PhysicalNr15Diagnostic';
import { isAnnex8Risk } from 'core/utils/annex8-assessment';
import { Annex8Diagnostic } from './Annex8Diagnostic';
import { isAnnex9Risk } from 'core/utils/annex9-assessment';
import { Annex9Diagnostic } from './Annex9Diagnostic';
import { isAnnex10Risk } from 'core/utils/annex10-assessment';
import { Annex10Diagnostic } from './Annex10Diagnostic';
import { isSilicaNormalizedRisk } from 'core/utils/silica-normalized-conclusion';
import { isManganeseRisk } from 'core/utils/manganese-conclusion';
import { isAsbestosRisk } from 'core/utils/asbestos-conclusion';
import { Alert, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { isNr15ActivityRisk } from 'core/utils/nr15-activity-review';
import { isBenzeneRisk } from 'core/utils/benzene-assessment';
import { isRadiationReviewRisk } from 'core/utils/radiation-review';
import { isAnnex13ActivityRisk } from 'components/organisms/modals/ModalAddActivity/components/annex13-wizard-flow';
import { useNr15ActivityPreview } from 'core/utils/use-nr15-activity-preview';
export function Nr15ActivityDiagnostic({
  risk,
  row,
  companyId,
  workspaceId,
  onReview,
  disabled,
}: any) {
  const physical = ['1', '2', '3', '4', '5', '6', '7'].includes(
    String(risk?.appendix),
  );
  const enabled =
    isNr15ActivityRisk(risk) &&
    !['11', '12'].includes(String(risk?.appendix)) &&
    !isAsbestosRisk(risk) &&
    !isManganeseRisk(risk) &&
    !isSilicaNormalizedRisk(risk) &&
    !isBenzeneRisk(risk) &&
    !isAnnex13ActivityRisk(risk) &&
    (physical ||
      (!isRadiationReviewRisk(risk) &&
        !(risk.activities || []).some(
          (a: any) => a.activityType === 'PERICULOSIDADE',
        )));
  const query = useNr15ActivityPreview(
    companyId || row.companyId,
    workspaceId || row.workspaceId,
    row,
    row.activities,
    enabled &&
      !physical &&
      !isAnnex10Risk(risk) &&
      !isAnnex9Risk(risk) &&
      !isAnnex8Risk(risk),
  );
  if (!enabled) return null;
  if (physical)
    return (
      <PhysicalNr15Diagnostic
        risk={risk}
        row={row}
        companyId={companyId || row.companyId}
        workspaceId={workspaceId || row.workspaceId}
        onReview={onReview}
        disabled={disabled}
      />
    );
  if (isAnnex8Risk(risk))
    return (
      <Annex8Diagnostic
        risk={risk}
        row={row}
        companyId={companyId || row.companyId}
        workspaceId={workspaceId || row.workspaceId}
        onReview={onReview}
        disabled={disabled}
      />
    );
  if (isAnnex9Risk(risk))
    return (
      <Annex9Diagnostic
        risk={risk}
        row={row}
        companyId={companyId || row.companyId}
        workspaceId={workspaceId || row.workspaceId}
        onReview={onReview}
        disabled={disabled}
      />
    );
  if (isAnnex10Risk(risk))
    return (
      <Annex10Diagnostic
        risk={risk}
        row={row}
        companyId={companyId || row.companyId}
        workspaceId={workspaceId || row.workspaceId}
        onReview={onReview}
        disabled={disabled}
      />
    );
  const review = row.activities?.nr15ActivityReview;
  const pending =
    review !== undefined &&
    (!review.accepted || review.context !== query.data?.context);
  return (
    <Stack spacing={5}>
      <Typography color="text.primary">
        Insalubridade — NR-15, Anexo{' '}
        {query.data?.annex ||
          risk.appendix ||
          /_(\d+[A-Z]?)$/.exec(risk.insalubridade || '')?.[1] ||
          'a confirmar'}
      </Typography>
      {onReview && (
        <SActionButton
          glassRelief
          disabled={disabled}
          onClick={onReview}
          sx={{ alignSelf: 'flex-start' }}
        >
          {String(risk?.appendix) === '11'
            ? 'Revisar avaliação quantitativa'
            : 'Revisar avaliação'}
        </SActionButton>
      )}
      {query.isFetching ? (
        <Typography color="text.primary">Conferindo avaliação…</Typography>
      ) : query.isError ? (
        <Alert severity="error">Não foi possível conferir a avaliação.</Alert>
      ) : pending ? (
        <Typography color="text.primary">
          Conclusão de insalubridade pendente de revisão profissional para as
          condições atuais de exposição.
        </Typography>
      ) : (
        <Typography color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
          {query.data?.text}
        </Typography>
      )}
    </Stack>
  );
}
