import { isQuantitativeOnlyAnnex11Assessment } from 'core/utils/annex13-diagnostic-scope';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { CoalAssessmentControls } from './CoalAssessmentControls';
import { coalDiagnosticChoice } from 'core/utils/coal-diagnostic-choice';
import { isCoalAnnex13Operation, coalOperationDegree, CoalPermanence } from 'core/utils/coal-permanence';
import { zeroExposureProbabilitySuggestion } from 'core/utils/zero-exposure-hold';
import { annex13CoherenceAlert } from 'core/utils/annex13-coherence-alert';
import { alpha } from '@mui/material/styles';
import { Fragment, ReactNode, useState } from 'react';
import { EsocialFormSection } from './EsocialFormSection';
import { Annex13FinalConclusion } from './Annex13FinalConclusion';
import { Alert, AlertTitle, Link, Stack, Typography } from '@mui/material';
import { isBenzeneRisk } from 'core/utils/benzene-assessment';
import { annex13ConclusionPresentation } from 'core/utils/annex13-conclusion-presentation';
import { isAnnex13ActivityRisk } from 'components/organisms/modals/ModalAddActivity/components/annex13-wizard-flow';
import { activityPresentation } from 'components/organisms/modals/ModalAddActivity/components/ActivityForm/activity-presentation';

export function Annex13Diagnostic({
  risk,
  row,
  onEdit,
  onChange,
  disabled,
  workspaceId,
}: {
  risk: any;
  row: any;
  onEdit?: () => void;
  onChange?: (patch: any) => void | Promise<unknown>;
  disabled?: boolean;
  workspaceId?: string;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const displayedRow = row;
  const changeCriterion = async (mode: CoalPermanence['mode'], professional?: Partial<CoalPermanence>) => {
    if (!onChange || saving || disabled) return;
    setError('');
    try {
      const activities = coalDiagnosticChoice(risk, row, mode, professional);
      setSaving(true);
      await onChange({ activities });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar o critério. Tente novamente.');
    } finally { setSaving(false); }
  };
  if (isBenzeneRisk(risk) || !isAnnex13ActivityRisk(risk) || isQuantitativeOnlyAnnex11Assessment(risk, row)) return null;
  const suggestion = zeroExposureProbabilitySuggestion(risk,displayedRow);
  const coherence = suggestion?.diverges ? {title:'Coerência entre comprovação e probabilidade',message:suggestion.warning} : annex13CoherenceAlert(risk, displayedRow);
  return (
    <Stack
      spacing={6}
      sx={{ color: 'text.primary', minWidth: 0, overflowWrap: 'anywhere' }}
    >
      <InsalubridadeDiagnosticHeader annex={13} title={annex13ConclusionPresentation(risk,displayedRow).zeroExposure?'NR-15, Anexo 13 — avaliação do regime de nenhuma exposição':undefined} onEdit={onEdit} disabled={disabled || saving}/>
      {error && <Typography variant="body2" color="error.main" role="alert">{error}</Typography>}
      {isCoalAnnex13Operation(row.activities, risk) && <>
        <CoalAssessmentControls mode={displayedRow.activities?.annex13Declaration?.coalPermanence?.mode}
          policy={displayedRow.activities?.annex13Declaration?.coalPermanence} degree={coalOperationDegree(row.activities,risk)}
          disabled={disabled || saving || !onChange} onChange={changeCriterion}
          onProfessionalChange={patch => changeCriterion('PROFESSIONAL',patch)} />
        <Typography variant="caption" color="text.secondary">
          Ao escolher, você adota o critério para a frequência atual. Alterações na atividade ou na caracterização técnica exigem revisão da avaliação.
        </Typography>
        {saving && <Typography variant="caption" role="status">Salvando critério…</Typography>}
      </>}
      <Annex13Conclusion
        risk={risk}
        row={displayedRow}
        advisory={coherence && (
          <Alert
            severity="warning"
            sx={(theme) => ({
              overflowWrap: 'anywhere',
              color: theme.palette.text.primary,
              ...(theme.palette.mode === 'dark' && {
                backgroundColor: alpha(theme.palette.common.white, 0.08),
                border: `1px solid ${alpha(theme.palette.common.white, 0.16)}`,
              }),
              '& .MuiAlert-icon': {
                color: theme.palette.warning.main,
                opacity: 1,
              },
            })}
          >
            <AlertTitle sx={(theme) => ({
              color: theme.palette.mode === 'dark'
                ? theme.palette.warning.main
                : theme.palette.text.primary,
              fontWeight: 700,
            })}>{coherence.title}</AlertTitle>
            {coherence.message}
          </Alert>
        )}
        coverage={<Annex13FinalConclusion row={row} workspaceId={workspaceId} />}
      />
    </Stack>
  );
}

/** Same presentation in the final wizard step and the saved Diagnostics panel. */
export function Annex13Conclusion({
  risk,
  row,
  coverage,
  advisory,
}: {
  risk: any;
  row: any;
  coverage?: ReactNode;
  advisory?: ReactNode;
}) {
  const result = annex13ConclusionPresentation(risk, row);
  const [basisExpanded, setBasisExpanded] = useState(false);
  return (
    <Stack spacing={6} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Typography
        component="strong"
        sx={(theme) => ({
          color:
            theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
          fontWeight: 700,
        })}
      >
        {result.headline}
      </Typography>
      {result.explanation && (
        <Typography
          variant="body2"
          color="text.primary"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {result.zeroExposure ? (() => {
            const phrase = 'Este item não estabelece grau ou percentual de insalubridade.';
            const start = result.explanation.indexOf(phrase);
            return start < 0 ? result.explanation : <>{result.explanation.slice(0, start)}<Typography component="strong" sx={{ color: 'warning.main', fontWeight: 700, fontSize: 'inherit' }}>{phrase}</Typography>{result.explanation.slice(start + phrase.length)}</>;
          })() : result.quotationRanges.map((range, i) => (
            <Fragment key={range.offset}>
              {result.explanation.slice(
                i
                  ? result.quotationRanges[i - 1].offset +
                      result.quotationRanges[i - 1].length
                  : 0,
                range.offset,
              )}
              <em>
                {result.explanation.slice(
                  range.offset,
                  range.offset + range.length,
                )}
              </em>
            </Fragment>
          ))}
          {!result.zeroExposure && result.explanation.slice(
            result.quotationRanges.length
              ? result.quotationRanges[result.quotationRanges.length - 1]
                  .offset +
                  result.quotationRanges[result.quotationRanges.length - 1]
                    .length
              : 0,
          )}
        </Typography>
      )}
      {!!result.reasons.length && (
        <Stack
          component="section"
          aria-label={result.zeroExposure ? "Fundamentação e evidências de atendimento" : "Pendências da avaliação"}
          spacing={3}
        >
          <Typography color="text.primary" fontWeight={600}>
            {result.zeroExposure ? 'Fundamentação e evidências de atendimento' : 'O que falta para concluir'}
          </Typography>
          {result.reasons.map((reason, i) => (
            <Typography key={i} variant="body2" color="text.primary">
              {reason}
            </Typography>
          ))}
        </Stack>
      )}
      {advisory}
      {coverage}
      <EsocialFormSection
        title="Base técnica e legal"
        expanded={basisExpanded}
        onChange={setBasisExpanded}
      >
        <Stack spacing={6}>
          {result.coalBasis && <Stack spacing={3}>
            <Typography variant="body2" color="text.primary">{result.coalBasis.text}</Typography>
            {result.coalBasis.sources.map(source => <Link key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" variant="caption">{source.label}</Link>)}
          </Stack>}
          {result.references.map((activity: any, i: number) => {
            const item = activityPresentation(activity);
            const degree = (
              { MIN: '10%', MED: '20%', MAX: '40%' } as Record<string, string>
            )[activity.grauInsalubridade];
            return (
              <Stack
                key={i}
                spacing={3}
                sx={{
                  p: 6,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '16px',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {item.reference}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.primary"
                  fontWeight={600}
                >
                  {item.label}
                </Typography>
                {item.detail && (
                  <Typography variant="body2" color="text.primary">
                    {item.detail}
                  </Typography>
                )}
                {degree && (
                  <Typography variant="body2" color="text.primary">
                    Grau de referência da atividade: {degree}
                  </Typography>
                )}
              </Stack>
            );
          })}
          <Link
            href={result.zeroExposure ? '/biblioteca/nr15-texto-oficial-2025.pdf#page=102' : '/biblioteca/nr15-texto-oficial-2025.pdf#page=98'}
            target="_blank"
            rel="noopener noreferrer"
            variant="caption"
          >
            {result.zeroExposure ? 'NR-15 · Anexo 13 · Substâncias cancerígenas · página 102' : 'NR-15 · Anexo 13 · início na página 98'}
          </Link>
        </Stack>
      </EsocialFormSection>
    </Stack>
  );
}
