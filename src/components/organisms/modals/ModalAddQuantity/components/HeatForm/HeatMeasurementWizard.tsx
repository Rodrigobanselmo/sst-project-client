import {
  HeatBindingName,
  HeatBindingPicker,
} from '@v2/pages/companies/ho-monitoring/HeatBindingPicker';
import { useEffect, useRef, useState } from 'react';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import EditOutlined from '@mui/icons-material/EditOutlined';
import { Controller, useWatch } from 'react-hook-form';
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  Tooltip,
  Box,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SModalButtons, SModalPaper } from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalHeader } from '@v2/components/organisms/SModal/components/SModalHeader/SModalHeader';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import {
  Annex13Timeline,
  Annex13SubTimeline,
} from '../../../ModalAddActivity/components/Annex13Timeline';
import { HeatForm } from './index';
import { HeatFieldSheet, HeatFieldSection } from './HeatFieldSheet';
import {
  heatFieldTarget,
  heatNavigationIssues,
  heatWarningsBefore,
  heatStepCompletion,
  heatWizardSections,
  HEAT_WIZARD_STEPS,
} from './heat-wizard-flow';
import { calculateHeat, heatSequenceError } from 'core/utils/heat-assessment';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

function IdentificationHeading({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <Typography
      component="h3"
      sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.4 }}
    >
      {title}
      {hint && (
        <Typography
          data-heat-hint
          component="span"
          sx={{ fontSize: 13, fontWeight: 400, color: 'text.secondary' }}
        >
          {' '}
          ({hint})
        </Typography>
      )}
    </Typography>
  );
}

export function HeatMeasurementWizard(props: IUseModalQuantity) {
  const { data, control } = props;
  const readOnly = data.heatFieldOperation === 'VIEW';
  const bindingLabel =
    data.heatIndependent && !data.heatBindingIds.length
      ? 'Sem vínculo'
      : data.heatBindingLabel || 'Sem vínculo';
  const [summaryView, setSummaryView] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(data.heatFieldSourceName || '');
  const commitName = () => {
    props.setData((old) => ({ ...old, heatFieldSourceName: nameDraft.trim() }));
    setEditingName(false);
  };
  const [step, setStep] = useState(0);
  const [section, setSection] = useState('identification');
  const [historyViewed, setHistoryViewed] = useState(false);
  const [focusField, setFocusField] = useState('');
  const scroll = useRef<HTMLDivElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const measuredOn = useWatch({ control, name: 'measuredOn' }) || '';
  useEffect(() => {
    if (
      data.heatAdoptions.length ||
      data.heatWithdrawals.length ||
      data.heatJobEdits.length
    )
      props.setData((old) => ({
        ...old,
        heatAdoptions: [],
        heatWithdrawals: [],
        heatJobEdits: [],
      }));
  }, [data.heatAssessment, measuredOn]);
  const original = data.heatOriginalMeasurement;
  const reviewPending =
    !!data.heatAssessment?.reviewed &&
    !readOnly &&
    (props.heatIntent === 'NEW_MEASUREMENT' ||
      !original?.heatAssessment?.reviewed ||
      !original.heatReviewAudit ||
      measuredOn !== original.measuredOn ||
      JSON.stringify(data.heatAssessment) !==
        JSON.stringify(original.heatAssessment));
  const sections = heatWizardSections(
    data.heatAssessment,
    editingName
      ? nameDraft
      : data.heatIndependent || data.heatNewFieldSheet
        ? data.heatFieldSourceName
        : data.heatFieldSourceName || data.risk?.name || 'Coleta de calor',
    datesValid,
    {
      hasDate: !!measuredOn,
      hasBinding: data.heatIndependent
        ? !!data.heatBindingIds.length
        : bindingLabel !== 'Sem vínculo',
      historyViewed,
      reviewPending,
    },
  );
  const current =
    sections[step].find((item) => item.id === section) || sections[step][0];
  const result = data.heatAssessment
    ? calculateHeat(data.heatAssessment)
    : null;
  const reviewAllowed =
    sections[0][0].state === 'complete' &&
    !!result &&
    (result.nr15.outOfScope ||
      (result.valid && !result.nr15.scopeMissing.length && !!measuredOn));
  const canReview = reviewAllowed && !!data.heatAssessment?.reviewed;
  const positions = sections.flatMap((items, index) =>
    items.map((item, sub) => ({
      step: index,
      section: item.id,
      label: `${index + 1}.${sub + 1} — ${item.title}`,
    })),
  );
  const position = positions.findIndex(
    (item) => item.step === step && item.section === section,
  );
  const issues = heatNavigationIssues(sections, result, data.heatAssessment);
  const acknowledged = useRef(new Set<string>());
  const [destination, setDestination] = useState<number | null>(null);
  const issueKeys = JSON.stringify(issues.map((issue) => issue.key));
  useEffect(() => {
    const active = new Set<string>(JSON.parse(issueKeys));
    for (const key of acknowledged.current)
      if (!active.has(key)) acknowledged.current.delete(key);
  }, [issueKeys]);
  const warningsFor = (to: number) => {
    const target = positions[to];
    if (!target) return [];
    return heatWarningsBefore(
      issues,
      acknowledged.current,
      position,
      to,
      target.step,
      sections[target.step].findIndex((item) => item.id === target.section),
      readOnly,
    );
  };
  const warnings = destination === null ? [] : warningsFor(destination);
  const initializedPlan = useRef(false);
  useEffect(() => {
    if (
      readOnly ||
      section !== 'planning' ||
      initializedPlan.current ||
      !data.heatAssessment
    )
      return;
    initializedPlan.current = true;
    const rows = data.heatAssessment.situations;
    if (rows.length !== 1 || rows[0].minutes.trim()) return;
    props.setData((old) => {
      const a = old.heatAssessment;
      if (!a || a.situations.length !== 1 || a.situations[0].minutes.trim())
        return old;
      const row = a.situations[0];
      return {
        ...old,
        heatAssessment: {
          ...a,
          reviewed: false,
          stabilized: false,
          representative: false,
          situations: [
            {
              ...row,
              minutes: '60',
              ...(row.declared ? { declared: false } : {}),
              ...(row.variableConfirmed ? { variableConfirmed: false } : {}),
            },
          ],
        },
      };
    });
  }, [section, readOnly, data.heatAssessment, props.setData]);
  const navigate = (index: number, id: string) => {
    setDestination(null);
    setStep(index);
    if (id === 'history') setHistoryViewed(true);
    setSection(id);
    setFocusField('');
  };
  const select = (index: number, id = sections[index][0].id) => {
    const to = positions.findIndex(
      (item) => item.step === index && item.section === id,
    );
    if (warningsFor(to).length) return setDestination(to);
    navigate(index, id);
  };
  const locate = (field: string) => {
    const target = heatFieldTarget(field);
    setStep(target.step);
    setSection(target.section);
    setFocusField(field);
  };
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    if (focusField) {
      const el = document.getElementById('heat-' + focusField);
      const target =
        el?.querySelector<HTMLElement>('input,[role="combobox"]') || el;
      target?.scrollIntoView({ block: 'center' });
      target?.focus();
    } else if (data.heatNewFieldSheet && section === 'identification') {
      document.getElementById('heat-sheet-name')?.focus();
    } else heading.current?.focus();
  }, [step, section, focusField]);
  const pendingDecisions = !!(
    data.heatWithdrawals.length ||
    data.heatJobEdits.length ||
    data.heatAdoptions.length
  );
  const [pendingSave, setPendingSave] = useState<
    'stay' | 'close' | 'review' | null
  >(null);
  const single =
    props.manualTimes.length === 1 ? props.manualTimes[0] : undefined;
  const requestSave = (mode: 'stay' | 'close' | 'review') => {
    if (single) setPendingSave(mode);
    else void props.submitHeat(mode);
  };
  const timingError =
    (data.heatAssessment && heatSequenceError(data.heatAssessment)) ||
    (!single && props.reasonError);
  const saveDisabled =
    props.loading || !datesValid || pendingDecisions || !!timingError;
  const save = () => {
    if (reviewPending) return select(3, 'summary');
    if (!saveDisabled && !readOnly)
      requestSave(data.heatFieldOperation ? 'stay' : 'close');
  };
  const title = readOnly
    ? 'Consultar ficha de calor'
    : data.heatFieldOperation === 'CORRECTION'
      ? 'Corrigir coleta de calor'
      : data.heatFieldOperation === 'NEW_MEASUREMENT'
        ? 'Nova coleta de calor'
        : 'Ficha de calor';
  const reviewAction =
    step === 3 &&
    ((section === 'consent' && !data.heatIndependent) || section === 'summary');
  const buttons: IModalButton[] = [];
  if (readOnly) {
    buttons.push({
      text: 'Fechar',
      appearance: 'glass',
      onClick: props.onCloseUnsaved,
      disabled: props.loading,
    });
  } else {
    if (reviewPending && section !== 'summary')
      buttons.push({
        text: 'Ir à conferência final (4.4)',
        appearance: 'brand-heavy',
        disabled: props.loading,
        onClick: () => select(3, 'summary'),
      });
    if (!reviewPending)
      buttons.push({
        id: 'heat-save-close',
        text: 'Salvar e fechar',
        appearance:
          data.heatFieldOperation || reviewAction
            ? 'brand-light'
            : 'brand-heavy',
        onClick: () => requestSave('close'),
        disabled: saveDisabled,
      });
    if (!reviewPending && data.heatFieldOperation)
      buttons.push({
        text: 'Salvar',
        appearance: reviewAction ? 'glass' : 'brand-heavy',
        onClick: save,
        disabled: saveDisabled,
      });
    if (reviewAction && (!reviewPending || section === 'summary'))
      buttons.push({
        text: 'Salvar avaliação revisada',
        appearance: 'brand-heavy',
        disabled: props.loading || !datesValid || !canReview || !!timingError,
        onClick: () => requestSave('review'),
      });
  }
  const navigationArrow = (offset: -1 | 1) => {
    const target = positions[position + offset];
    const back = offset === -1;
    const Icon = back ? ArrowBack : ArrowForward;
    const label = target
      ? `${back ? 'Voltar' : 'Avançar'} para ${target.label}`
      : back
        ? 'Início da ficha'
        : 'Fim da ficha';
    return (
      <Tooltip title={label} placement="top" arrow>
        <Box component="span" sx={{ display: 'inline-flex' }}>
          <SActionButton
            appearance="glass"
            aria-label={label}
            disabled={!target || props.loading}
            onClick={() => target && select(target.step, target.section)}
            sx={{ minWidth: 36, width: 36, height: 36, p: 0 }}
          >
            <Icon fontSize="small" />
          </SActionButton>
        </Box>
      </Tooltip>
    );
  };
  const fieldPanel = (panel: HeatFieldSection) =>
    data.heatAssessment ? (
      <HeatFieldSheet
        {...props}
        section={panel}
        reviewAllowed={reviewAllowed}
        onLocate={locate}
        summaryView={readOnly ? summaryView : undefined}
      />
    ) : panel === 'readings' ? (
      <HeatForm {...props} />
    ) : (
      <Alert severity="info">
        Este registro contém um resultado anterior, sem ficha estruturada.
        Consulte os dados em Coleta → Estabilização e medições. A ficha pode ser
        preparada explicitamente na edição, preservando o histórico.
      </Alert>
    );
  const bindingField =
    data.heatIndependent && !readOnly ? (
      <HeatBindingPicker
        companyId={data.heatCompanyId}
        workspaceId={data.heatWorkspaceId}
        fallbackName={bindingLabel}
        value={data.heatBindingIds}
        sheetId={data.heatSheetId}
        sheetName={data.heatFieldSourceName || ''}
        jobEdits={data.heatJobEdits}
        onJobEdits={(items) =>
          props.setData((old) => ({ ...old, heatJobEdits: items }))
        }
        withdrawals={data.heatWithdrawals}
        onWithdrawals={(items) =>
          props.setData((old) => ({ ...old, heatWithdrawals: items }))
        }
        revision={
          JSON.stringify(data.heatAssessment) ===
            JSON.stringify(data.heatOriginalMeasurement?.heatAssessment) &&
          measuredOn === data.heatOriginalMeasurement?.measuredOn
            ? data.heatMeasurementTimeline?.revision
            : undefined
        }
        review={section === 'binding'}
        eligible={
          !!(
            canReview &&
            measuredOn &&
            result?.valid &&
            !result.nr15.scopeMissing.length
          )
        }
        adoptions={data.heatAdoptions}
        onAdoptions={(items) =>
          props.setData((old) => ({ ...old, heatAdoptions: items }))
        }
        onChange={(id, name) =>
          props.setData((old) => ({
            ...old,
            heatBindingIds: id,
            heatBindingLabel: name,
          }))
        }
      />
    ) : (
      <HeatBindingName bindingLabel={bindingLabel} />
    );
  const panel = (
    <>
      <Stack
        spacing={10}
        sx={{ display: section === 'identification' ? 'flex' : 'none' }}
      >
        <Stack spacing={4}>
          <IdentificationHeading
            title="1.1.2 Data da coleta"
            hint="opcional para salvar"
          />
          <Controller
            name="measuredOn"
            control={control}
            defaultValue={data.measuredOn}
            render={({ field }) => (
              <SstDateField
                label="Data da coleta"
                InputLabelProps={{ sx: { display: 'none' } }}
                InputProps={{ notched: false }}
                inputProps={{ 'aria-label': 'Data da coleta' }}
                value={field.value || ''}
                onValidityChange={dateFieldValidity('measuredOn')}
                onChange={(value) => {
                  field.onChange(value);
                  if (value !== field.value && data.heatAssessment)
                    props.setData((old) => ({
                      ...old,
                      heatAssessment: {
                        ...old.heatAssessment!,
                        reviewed: false,
                        stabilized: false,
                        representative: false,
                      },
                    }));
                }}
              />
            )}
          />
          <Typography variant="caption">
            A data pode ser exigida para adotar o resultado.
          </Typography>
        </Stack>
        <Stack spacing={4}>
          <IdentificationHeading
            title="1.1.3 Observações da coleta"
            hint="opcional"
          />
          <Controller
            name="selectionReason"
            control={control}
            defaultValue={data.selectionReason}
            render={({ field }) => (
              <TextField
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  if (data.heatAssessment?.reviewed)
                    props.setData((old) => ({
                      ...old,
                      heatAssessment: {
                        ...old.heatAssessment!,
                        reviewed: false,
                      },
                    }));
                }}
                inputProps={{
                  'aria-label': 'Observações da coleta (opcional)',
                }}
                multiline
                minRows={2}
                fullWidth
              />
            )}
          />
        </Stack>
        {props.heatHasExisting && !data.heatFieldOperation && (
          <TextField
            select
            label="Tipo de alteração ao salvar"
            value={props.heatIntent}
            onChange={(event) =>
              props.setHeatIntent(event.target.value as typeof props.heatIntent)
            }
          >
            <MenuItem value="">Escolha ao alterar a medição</MenuItem>
            <MenuItem value="CORRECTION">Corrigir a medição atual</MenuItem>
            <MenuItem value="NEW_MEASUREMENT">
              Adicionar nova medição, preservando a anterior
            </MenuItem>
          </TextField>
        )}
      </Stack>
      {[
        'planning',
        'readings',
        'activities',
        'equipment',
        'environment',
        'clothing',
        'procedure',
        'calculation',
        'nr15',
        'nr9',
        'nho06',
        'pending',
        'consent',
        'history',
      ].includes(section) && (
        <>
          {fieldPanel(section as HeatFieldSection)}
          {section === 'pending' && sections[0][0].state === 'pending' && (
            <SActionButton onClick={() => select(0)}>
              1.1 {sections[0][0].statusLabel}
            </SActionButton>
          )}
          {section === 'pending' && current.state === 'complete' && (
            <Typography>Sem pendências de preenchimento.</Typography>
          )}
          {section === 'history' && !!data.heatNameHistory.length && (
            <Stack spacing={4}>
              <Typography variant="body2">
                Histórico do nome da ficha
              </Typography>
              {data.heatNameHistory.map((entry) => (
                <Typography key={entry.revision} variant="body2">
                  Revisão {entry.revision} · {entry.name} · {entry.actor} ·{' '}
                  {new Date(entry.createdAt).toLocaleString('pt-BR')}
                </Typography>
              ))}
            </Stack>
          )}
          {section === 'history' &&
            !data.heatMeasurementTimeline?.timeAdjustments?.length &&
            !data.heatMeasurementTimeline?.history?.length && (
              <Typography>
                Ainda não há medições anteriores ou correções nesta ficha.
              </Typography>
            )}
          {section === 'consent' && !measuredOn && !result?.nr15.outOfScope && (
            <Typography variant="body2">
              Informe a data da coleta em 1.1 para concluir a revisão.
            </Typography>
          )}
        </>
      )}
      {section === 'binding' && (
        <Stack spacing={5}>
          {bindingField}
          {!!data.heatAdoptions.length && (
            <Typography>
              As adoções serão aplicadas em “Salvar avaliação revisada”.
            </Typography>
          )}
          {current.help && (
            <Typography variant="body2">{current.help}</Typography>
          )}
        </Stack>
      )}
      {section === 'summary' && (
        <Stack spacing={8}>
          <Typography>
            {data.heatFieldSourceName || 'Coleta de calor'}
          </Typography>
          <Typography>Vínculos: {bindingLabel}</Typography>
          {!!data.heatJobEdits.length && (
            <Typography>
              Alterações de cargos ao salvar:{' '}
              {data.heatJobEdits.filter((e) => e.include).length} inclusões e{' '}
              {data.heatJobEdits.filter((e) => !e.include).length} exclusões.
            </Typography>
          )}
          {!!data.heatWithdrawals.length && (
            <Typography>
              Ao salvar, serão desfeitas {data.heatWithdrawals.length} adoções.
              Cargos mantidos por outro vínculo:{' '}
              {data.heatWithdrawals.reduce((n, w) => n + w.transfers.length, 0)}
              .
            </Typography>
          )}
          {!!data.heatAdoptions.length && (
            <Typography>
              Adoções ao concluir: {data.heatAdoptions.length}. Confirme na
              revisão final.
            </Typography>
          )}
          <Typography>
            {data.heatAssessment?.reviewed
              ? reviewPending
                ? 'Revisão marcada. Falta salvar a avaliação revisada.'
                : 'Revisão profissional confirmada.'
              : 'Sem confirmação profissional.'}
          </Typography>
          {!readOnly && (
            <Typography variant="body2">
              Use “Salvar avaliação revisada” para formalizar a revisão e
              aplicar as decisões de adoção.
            </Typography>
          )}
        </Stack>
      )}
    </>
  );
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Ficha de calor por etapas"
      sx={{
        ...hierarchyEditorFieldsSx,
        width: 'min(1180px, calc(100vw - 24px))',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
        '&& .MuiTypography-root:not([data-heat-sheet-name]):not([data-heat-binding-name]):not([data-heat-hint])':
          {
            color: 'text.primary',
          },
        '&& nav .MuiStepLabel-label': { fontWeight: 700 },
        '&& nav .MuiTypography-caption': { fontSize: 12, fontWeight: 400 },
        '&& h6': { fontSize: 15, fontWeight: 700 },
        '&& .MuiTypography-body2': { fontSize: 13, fontWeight: 400 },
        '&& .MuiFormHelperText-root, && .MuiInputLabel-root': {
          color: 'text.secondary',
        },
        '&& .MuiAlert-root': {
          color: 'text.primary',
          bgcolor: 'action.hover',
          border: '1px solid',
          borderColor: 'divider',
        },
      }}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <Box sx={{ '& > .MuiBox-root': { mb: 6 } }}>
        <SModalHeader
          onClose={props.onCloseUnsaved}
          title={
            <Stack spacing={4} sx={{ pr: 18, minWidth: 0, width: '100%' }}>
              <Stack
                direction="row"
                spacing={5}
                flexWrap="wrap"
                alignItems="center"
              >
                <Typography
                  component="h1"
                  sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 400, pr: 12 }}
                >
                  {title}
                </Typography>
                {!!data.heatSavedAt && (
                  <Typography
                    role="status"
                    variant="caption"
                    color="text.secondary"
                  >
                    Último salvamento às {data.heatSavedAt}
                  </Typography>
                )}
              </Stack>
            </Stack>
          }
        />
      </Box>
      <Annex13Timeline
        label="Etapas da ficha de calor"
        steps={HEAT_WIZARD_STEPS}
        step={step}
        accessible={3}
        sections={sections}
        completion={heatStepCompletion(sections)}
        disabled={props.loading}
        onSelect={(index) => select(index)}
      />
      <Box
        ref={scroll}
        inert={props.loading}
        sx={{ overflowY: 'auto', minHeight: 0, mt: 6, pr: 2 }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={10}
          alignItems="flex-start"
        >
          <Box sx={{ width: { xs: '100%', md: 240 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              stepLabel={HEAT_WIZARD_STEPS[step].label}
              sections={sections[step]}
              active={section}
              disabled={props.loading}
              onSelect={(id) => select(step, id)}
            />
          </Box>
          <Stack
            component="section"
            aria-label={current.title}
            spacing={8}
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 8, pt: 4 }}
          >
            <Typography
              ref={heading}
              component="h2"
              tabIndex={-1}
              sx={{
                fontSize: 18,
                fontWeight: 700,
                outline: 'none',
              }}
            >
              {step + 1}.{sections[step].indexOf(current) + 1} {current.title}
              {section === 'readings' && (
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  sx={{ ml: 4, display: 'inline-block' }}
                >
                  {datesValid && measuredOn
                    ? 'Coleta em ' + measuredOn.split('-').reverse().join('/')
                    : 'Data da coleta pendente em 1.1'}
                </Typography>
              )}
            </Typography>
            {section === 'identification' &&
              (data.heatNewFieldSheet || editingName ? (
                <TextField
                  id="heat-sheet-name"
                  label="Nome da ficha"
                  required
                  fullWidth
                  autoFocus
                  value={
                    editingName ? nameDraft : data.heatFieldSourceName || ''
                  }
                  onBlur={() => {
                    if (editingName) commitName();
                  }}
                  onKeyDown={(event) => {
                    if (!editingName) return;
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitName();
                    }
                    if (event.key === 'Escape') {
                      event.preventDefault();
                      event.stopPropagation();
                      setEditingName(false);
                    }
                  }}
                  inputProps={{ maxLength: 160 }}
                  onChange={(event) => {
                    if (editingName) {
                      setNameDraft(event.target.value);
                      return;
                    }
                    props.setData((old) => ({
                      ...old,
                      heatFieldSourceName: event.target.value,
                    }));
                  }}
                  sx={{
                    '& input': {
                      color: 'primary.border',
                      fontWeight: 700,
                      fontSize: 18,
                    },
                  }}
                />
              ) : (
                <Typography
                  data-heat-sheet-name
                  component={data.heatIndependent && !readOnly ? 'button' : 'p'}
                  type={
                    data.heatIndependent && !readOnly ? 'button' : undefined
                  }
                  onClick={
                    data.heatIndependent && !readOnly
                      ? () => {
                          setNameDraft(data.heatFieldSourceName || '');
                          setEditingName(true);
                        }
                      : undefined
                  }
                  aria-label={
                    data.heatIndependent && !readOnly
                      ? 'Editar nome da ficha'
                      : undefined
                  }
                  sx={{
                    background: 'none',
                    border: 0,
                    padding: 0,
                    textAlign: 'left',
                    cursor:
                      data.heatIndependent && !readOnly ? 'pointer' : 'default',
                    color: 'primary.border',
                    fontWeight: 700,
                    fontSize: 18,
                    mt: '-8px',
                  }}
                >
                  {data.heatFieldSourceName ||
                    data.risk?.name ||
                    'Coleta de calor'}
                  {data.heatIndependent && !readOnly && (
                    <EditOutlined
                      aria-hidden="true"
                      sx={{
                        ml: 3,
                        fontSize: 16,
                        verticalAlign: 'middle',
                        opacity: 0.75,
                      }}
                    />
                  )}
                </Typography>
              ))}
            {section === 'identification' && (
              <Stack spacing={4}>
                <IdentificationHeading
                  title="1.1.1 Vínculos"
                  hint={
                    data.heatIndependent && !readOnly ? 'opcionais' : undefined
                  }
                />
                {bindingField}
              </Stack>
            )}
            {current.help &&
              section !== 'identification' &&
              section !== 'binding' &&
              (section !== 'pending' ||
                !!result?.missing.length ||
                !!result?.nr15.scopeMissing.length) && (
                <Typography variant="body2">{current.help}</Typography>
              )}
            {readOnly &&
              section === 'readings' &&
              data.heatAssessment?.situations.some(
                (s) => s.mode === 'DETAILED' || s.mode === 'VARIABLE',
              ) && (
                <SActionButton
                  aria-pressed={summaryView}
                  onClick={() => setSummaryView(!summaryView)}
                >
                  {summaryView ? 'Ver detalhes' : 'Resumir leituras'}
                </SActionButton>
              )}
            {readOnly &&
            ![
              'calculation',
              'nr15',
              'nr9',
              'nho06',
              'pending',
              'binding',
              'summary',
              'history',
            ].includes(section) ? (
              <Box
                component="fieldset"
                disabled
                sx={{
                  border: 0,
                  p: 0,
                  m: 0,
                  minWidth: 0,
                  '& input, & button, & [role=combobox], & .MuiFormControlLabel-root':
                    { pointerEvents: 'none' },
                }}
              >
                {panel}
              </Box>
            ) : (
              panel
            )}
          </Stack>
        </Stack>
      </Box>
      {!readOnly && timingError && section !== 'readings' && (
        <Alert severity="error">
          1.3 Estabilização e medições — {timingError}
        </Alert>
      )}
      {reviewPending && section !== 'summary' && (
        <Typography variant="body2" role="status">
          Revisão marcada e ainda não salva. Confira os vínculos em 4.3 e use
          “Salvar avaliação revisada” em 4.4. Para salvar como rascunho,
          desmarque a revisão em 4.2.
        </Typography>
      )}
      {pendingDecisions && section !== 'summary' && (
        <Typography variant="caption">
          Confirme as decisões de adoção no resumo da etapa 4 para salvá-las.
        </Typography>
      )}
      {!!props.measurementError && (
        <Alert severity="error" sx={{ mt: 4 }}>
          {props.measurementError}
        </Alert>
      )}
      {!datesValid && (
        <Alert severity="error" sx={{ mt: 4 }}>
          Corrija a data incompleta ou inválida em Coleta → Identificação, ou
          deixe-a em branco para salvar a ficha.
        </Alert>
      )}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-end"
        flexWrap="wrap"
        gap={5}
        sx={{ flexShrink: 0, mt: 6 }}
      >
        <SModalButtons
          loading={props.loading}
          onClose={props.onCloseUnsaved}
          sx={{ width: 'auto', mt: 0, alignItems: 'center' }}
          buttons={buttons}
        />
        <Stack
          component="nav"
          aria-label="Navegação da ficha de calor"
          direction="row"
          gap={2}
          sx={{ borderLeft: 1, borderColor: 'divider', pl: 5 }}
        >
          {navigationArrow(-1)}
          {navigationArrow(1)}
        </Stack>
      </Stack>
      {destination !== null && warnings.length > 0 && (
        <Dialog
          open
          fullWidth
          maxWidth="sm"
          aria-labelledby="heat-warning-title"
          onClose={() => setDestination(null)}
        >
          <DialogTitle id="heat-warning-title">
            {warnings.length === 1
              ? 'Uma seção com pendências'
              : warnings.length + ' seções com pendências'}
          </DialogTitle>
          <DialogContent>
            <Typography>
              Você pode salvar um rascunho e consultar resultados preliminares.
              Avançar mantém as pendências em aberto.
            </Typography>
            {warnings.map((issue) => (
              <Box key={issue.id} sx={{ mt: 3 }}>
                <Typography fontWeight={700}>
                  {issue.step + 1}.{issue.index + 1} {issue.title}
                </Typography>
                {issue.reasons.map((reason) => (
                  <Typography key={reason} variant="body2">
                    {reason}
                  </Typography>
                ))}
              </Box>
            ))}
          </DialogContent>
          <SModalButtons
            sx={{ m: 0, p: 4 }}
            buttons={[
              {
                text: 'Resolver pendências',
                appearance: 'brand-heavy',
                onClick: () => navigate(warnings[0].step, warnings[0].id),
              },
              {
                text: 'Avançar mesmo assim',
                appearance: 'brand-light',
                onClick: () => {
                  warnings.forEach((issue) =>
                    acknowledged.current.add(issue.key),
                  );
                  const target = positions[destination];
                  navigate(target.step, target.section);
                },
              },
            ]}
          />
        </Dialog>
      )}
      {single && pendingSave && (
        <Dialog
          open
          fullWidth
          maxWidth="sm"
          aria-labelledby="manual-time-title"
          onClose={() => setPendingSave(null)}
        >
          <DialogTitle id="manual-time-title">
            Alteração de horário · Situação {single.index + 1}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 4 }}>
              Horário salvo · {single.before} → <strong>{single.after}</strong>
            </Typography>
            <TextField
              autoFocus
              required
              fullWidth
              multiline
              minRows={2}
              label="Justificativa da alteração manual de horário"
              helperText="O motivo será registrado no histórico da ficha."
              inputProps={{ maxLength: 1000 }}
              value={
                Object.prototype.hasOwnProperty.call(
                  data.heatTimeReasons,
                  single.id,
                )
                  ? data.heatTimeReasons[single.id]
                  : ''
              }
              onChange={(e) => {
                const value = e.target.value;
                props.setData((old) => ({
                  ...old,
                  heatTimeReasons: {
                    ...old.heatTimeReasons,
                    [single.id]: value,
                  },
                }));
              }}
            />
          </DialogContent>
          <SModalButtons
            sx={{ m: 0, p: 4 }}
            buttons={[
              {
                text: 'Voltar',
                appearance: 'brand-light',
                onClick: () => setPendingSave(null),
              },
              {
                text:
                  pendingSave === 'close'
                    ? 'Salvar e fechar'
                    : pendingSave === 'review'
                      ? 'Confirmar revisão'
                      : 'Salvar',
                appearance: 'brand-heavy',
                disabled: !!props.reasonError || props.loading,
                onClick: () => {
                  setPendingSave(null);
                  void props.submitHeat(pendingSave);
                },
              },
            ]}
          />
        </Dialog>
      )}
    </SModalPaper>
  );
}
