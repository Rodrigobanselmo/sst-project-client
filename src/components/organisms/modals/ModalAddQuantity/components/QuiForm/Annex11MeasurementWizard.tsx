import { useEffect, useRef, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import {
  Alert,
  Box,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons, SModalPaper } from 'components/molecules/SModal';
import { SModalHeader } from '@v2/components/organisms/SModal/components/SModalHeader/SModalHeader';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import { Annex11JourneyPanel } from '@v2/features/sst-operational/Annex11JourneyPanel';
import {
  Annex13Timeline,
  Annex13SubTimeline,
} from '../../../ModalAddActivity/components/Annex13Timeline';
import type { Annex13Substep } from '../../../ModalAddActivity/components/annex13-substeps';
import {
  chemicalSampleGroups,
  CHEMICAL_SAMPLE_LABELS,
  sampleAffectsNr15Journey,
} from 'core/utils/chemical-sample';
import {
  chemicalComparisons,
  chemicalResultAtDate,
  chemicalResolvedResult,
  fractionLabel,
  resultNumber,
} from 'core/utils/chemical-measurement';
import { currentChemicalRecords } from 'core/utils/chemical-measurement-history';
import {
  ANNEX11_JOURNEY_SOURCES,
  annex11JourneyText,
} from 'core/utils/annex11-journey';
import { civilDateDisplay } from '@v2/features/sst-operational/civil-date';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { MeasurementChangeDialog } from './MeasurementChangeDialog';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export function Annex11MeasurementWizard(props: IUseModalQuantity) {
  const { data, control, setValue } = props;
  const groups = chemicalSampleGroups(data.risk),
    records = currentChemicalRecords(data.risk, data);
  const hasJourney = groups.some((g) =>
    g.criteria.some((c) => c.field === 'nr15lt' && c.type === 'JOURNEY'),
  );
  const stages = [
    { label: 'Visão geral', id: 'overview' },
    ...(hasJourney ? [{ label: 'Jornada', id: 'journey' }] : []),
    ...(['JOURNEY', 'STEL', 'MAXIMUM', 'CEILING'] as const)
      .filter((t) => groups.some((g) => g.type === t))
      .map((t) => ({ id: t, label: CHEMICAL_SAMPLE_LABELS[t] })),
  ];
  const [step, setStep] = useState(0),
    [section, setSection] = useState('results'),
    [editing, setEditing] = useState(false),
    [choosing, setChoosing] = useState(false);
  const groupId = useWatch({
    control,
    name: 'chemicalSample.groupId',
  }) as string;
  const value = useWatch({ control, name: 'chemicalSample.value' }) as string;
  const group = groups.find((g) => g.id === groupId),
    stage = stages[step] || stages[0];
  const activeGroups = groups.filter((g) => g.type === stage.id);
  const existing =
    group?.criteria.map((c) => records[c.id]).filter(Boolean) || [];
  const latest = [...existing].sort((a, b) =>
    (b.effectiveFrom || '').localeCompare(a.effectiveFrom || ''),
  )[0];
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const heading = useRef<HTMLHeadingElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step, section]);
  const sections: Annex13Substep[][] = stages.map((s) =>
    s.id === 'overview'
      ? [
          {
            id: 'results',
            title: 'Resultados vigentes',
            state: 'info',
            help: 'Consulte os resultados sem iniciar uma alteração.',
          },
        ]
      : s.id === 'journey'
        ? [
            {
              id: 'results',
              title: 'Jornada considerada',
              state: 'info',
              help: 'Consulte a jornada adotada na avaliação.',
            },
            {
              id: 'entry',
              title: 'Revisar jornada',
              state: 'optional',
              help: 'Cadastre a jornada ou confira a declaração profissional.',
            },
            {
              id: 'references',
              title: 'Fundamentação da jornada',
              state: 'info',
              help: 'Orientação técnica e fontes bibliográficas.',
            },
          ]
        : [
            {
              id: 'results',
              title: 'Resultados vigentes',
              state: 'info',
              help: 'Resultados e comparações atuais.',
            },
            {
              id: 'entry',
              title: 'Lançar resultado',
              state: 'optional',
              help: 'Informe uma amostra. As referências compatíveis recebem o mesmo resultado.',
            },
            {
              id: 'history',
              title: 'Histórico e revisões',
              state: 'info',
              help: 'Consulte vigências e versões corrigidas.',
            },
            {
              id: 'normative',
              title: 'Referência normativa',
              state: 'info',
              help: 'Limites da NR-15 cadastrados para este critério.',
            },
            {
              id: 'preventive',
              title: 'Referências preventivas',
              state: 'info',
              help: 'Outras fontes, independentes da conclusão de insalubridade.',
            },
          ],
  );
  const active =
    sections[step]?.find((s) => s.id === section) || sections[step]?.[0];
  const navigate = (index: number) => {
    if (editing) return;
    props.resetSample();
    setStep(index);
    setSection('results');
  };
  const begin = (id: string) => {
    props.resetSample();
    setValue('chemicalSample.groupId', id);
    setEditing(true);
    setSection('entry');
    const g = groups.find((g) => g.id === id);
    if (g?.criteria.some((c) => records[c.id])) setChoosing(true);
  };
  const selectSection = (id: string) => {
    if (editing) return;
    setSection(id);
    if (id === 'entry' && stage.id !== 'journey') {
      if (activeGroups.length === 1) begin(activeGroups[0].id);
      else setEditing(true);
    } else if (id === 'entry') setEditing(true);
  };
  const cancelDraft = () => {
    props.resetSample();
    setValue('measuredOn', data.measuredOn || '');
    setValue('selectionReason', data.selectionReason || '');
    props.setJourney(props.initialAnnex11Journey);
    setEditing(false);
    setChoosing(false);
    setSection('results');
  };
  const comparisons = chemicalComparisons(data.risk, data);
  const displayed = stage.id === 'overview' ? groups : activeGroups;
  const contextualLimits = comparisons.filter((row) =>
    stage.id === 'overview' || stage.id === 'JOURNEY'
      ? row.criterion.field === 'nr15lt'
      : row.criterion.type === stage.id,
  );
  const limitHeading = (
    criterion: (typeof comparisons)[number]['criterion'],
  ) => {
    if (criterion.type === 'STEL') return `Limite STEL — ${criterion.source}`;
    if (criterion.type === 'MAXIMUM')
      return `Valor máximo permissível (VMP) — ${criterion.source}`;
    if (criterion.type === 'CEILING') return `Valor teto — ${criterion.source}`;
    return `Limite de tolerância — ${criterion.source} (jornada)`;
  };
  const renderUnit = (g: (typeof groups)[number]) => {
    const converted = g.criteria
      .map((c) => chemicalResolvedResult(data.risk, data, c)?.conversion)
      .filter(Boolean);
    const onlyConverted = converted.length === g.criteria.length;
    const notes = [
      ...new Map(
        converted.map((c) => [c!.description + c!.sourceUrl, c!]),
      ).values(),
    ];
    return (
      <Box
        key={g.id}
        sx={{ borderTop: 1, borderColor: 'divider', pt: 6, mt: 6 }}
      >
        <Typography color="text.primary" sx={{ fontWeight: 600 }}>
          Resultados em {g.unit.replace('m3', 'm³')}
          {onlyConverted
            ? ' — por conversão'
            : converted.length
              ? ' — informados e por conversão'
              : ''}
        </Typography>
        <Stack spacing={4} sx={{ my: 5 }}>
          {g.criteria.map((c) => {
            const row = chemicalResolvedResult(data.risk, data, c),
              comparison = comparisons.find((r) => r.criterion.id === c.id);
            return (
              <Typography
                key={c.id}
                color="text.primary"
                sx={{ overflowWrap: 'anywhere' }}
              >
                <Box component="span" sx={{ fontWeight: 700 }}>
                  {c.label}:
                </Box>{' '}
                {row
                  ? `${row.result.value} ${c.unit}`
                  : 'Sem resultado registrado'}
                {row?.measuredOn
                  ? ` · coleta ${civilDateDisplay(row.measuredOn)}`
                  : ''}
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  {' — '}
                  Limite: {comparison?.limit ?? c.limit} {c.unit}
                  {comparison?.valid
                    ? comparison.exceeded
                      ? ' · Limite ultrapassado'
                      : ' · Limite não ultrapassado'
                    : ''}
                </Typography>
              </Typography>
            );
          })}
        </Stack>
        {notes.map((note) => (
          <Box key={note.description} sx={{ mb: 5 }}>
            <Typography variant="body2" color="text.secondary">
              {note.description}
            </Typography>
            <Link
              href={note.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Fonte da conversão — NIOSH Pocket Guide
            </Link>
          </Box>
        ))}
        <SActionButton
          disabled={props.loading}
          onClick={() => {
            const index = stages.findIndex((s) => s.id === g.type);
            setStep(index);
            begin(g.id);
          }}
        >
          {g.criteria.some((c) => records[c.id])
            ? 'Atualizar resultado'
            : g.criteria.some(
                  (c) => chemicalResolvedResult(data.risk, data, c)?.conversion,
                )
              ? 'Informar resultado independente'
              : 'Adicionar resultado'}
        </SActionButton>
      </Box>
    );
  };
  const unitKey = (unit: string) =>
    unit.replace(/\s|\^/g, '').replace('³', '3').toLowerCase();
  const bundles = [
    ...new Set(displayed.map((g) => g.type + ':' + g.fraction)),
  ].map((key) => {
    const units = displayed
      .filter((g) => g.type + ':' + g.fraction === key)
      .sort(
        (a, b) =>
          Number(unitKey(b.unit) === unitKey(data.risk.unit || '')) -
          Number(unitKey(a.unit) === unitKey(data.risk.unit || '')),
      );
    return { key, units };
  });
  const resultCards = bundles.map(({ key, units }) => (
    <Box
      key={key}
      sx={{ border: 1, borderColor: 'divider', borderRadius: 3, p: 6 }}
    >
      <Typography color="text.primary" sx={{ fontWeight: 600 }}>
        {CHEMICAL_SAMPLE_LABELS[units[0].type]} ·{' '}
        {fractionLabel(units[0].fraction)}
      </Typography>
      {units.map(renderUnit)}
    </Box>
  ));
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Medições do Anexo 11"
      sx={{
        ...hierarchyEditorFieldsSx,
        width: 'min(1120px, calc(100vw - 24px))',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (
          editing &&
          datesValid &&
          (stage.id === 'journey' || resultNumber(value || '') !== null)
        )
          void props.handleSubmit(props.onSubmit as any)(e);
      }}
    >
      <SModalHeader
        title={`Medições — ${data.risk?.name || 'Anexo 11'}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        label="Seções das medições do Anexo 11"
        steps={stages}
        step={step}
        accessible={stages.length - 1}
        sections={sections}
        disabled={props.loading || editing}
        onSelect={navigate}
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 4, pr: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          alignItems="flex-start"
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              stepLabel={stage.label}
              sections={sections[step] || []}
              active={section}
              disabled={props.loading || editing}
              onSelect={selectSection}
            />
          </Box>
          <Stack
            component="section"
            spacing={7}
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                {editing
                  ? 'Edição'
                  : active?.state === 'optional'
                    ? 'Opcional'
                    : 'Consulta'}
              </Typography>
              <Typography
                color="text.primary"
                ref={heading}
                component="h2"
                tabIndex={-1}
                sx={{ fontSize: '1.1rem', fontWeight: 600, outline: 'none' }}
              >
                {active && `${active.number || `${step + 1}.${(sections[step] || []).indexOf(active) + 1}`} ${active.title}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {active?.help}
              </Typography>
            </Box>
            {props.catalogLoading ? (
              <Alert severity={props.catalogError ? 'error' : 'info'}>
                {props.catalogError
                  ? 'Não foi possível consultar os limites.'
                  : 'Carregando limites…'}
              </Alert>
            ) : (
              <>
                {section === 'results' && stage.id !== 'journey' && (
                  <>
                    <Box
                      component="dl"
                      aria-label="Parâmetros padrão do sistema para a substância"
                      sx={{
                        m: 0,
                        p: 6,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 3,
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 6,
                      }}
                    >
                      <Box>
                        <Typography
                          component="dt"
                          color="text.primary"
                          sx={{ fontWeight: 600 }}
                        >
                          Unidade de medida padrão do sistema
                        </Typography>
                        <Typography
                          component="dd"
                          color="text.primary"
                          sx={{ m: 0, mt: 3, fontSize: 20, fontWeight: 600 }}
                        >
                          {data.risk.unit?.replace('m3', 'm³') ||
                            'Não definida'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Informação definida no cadastro da substância.
                        </Typography>
                      </Box>
                      {contextualLimits.map((r) => (
                        <Box key={r.criterion.id}>
                          <Typography
                            component="dt"
                            color="text.primary"
                            sx={{ fontWeight: 600 }}
                          >
                            {limitHeading(r.criterion)}
                          </Typography>
                          <Typography
                            component="dd"
                            color="text.primary"
                            sx={{
                              m: 0,
                              mt: 3,
                              fontSize: 20,
                              fontWeight: 600,
                            }}
                          >
                            {r.limit ?? r.criterion.limit}{' '}
                            {r.criterion.unit.replace('m3', 'm³')}
                          </Typography>
                          {r.criterion.type === 'JOURNEY' &&
                            r.baseLimit !== r.limit && (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                Limite ajustado à jornada.
                              </Typography>
                            )}
                        </Box>
                      ))}
                    </Box>
                    {resultCards}
                    {!displayed.length && (
                      <Typography color="text.primary">
                        Não há critérios disponíveis.
                      </Typography>
                    )}
                  </>
                )}
                {stage.id === 'journey' && section === 'results' && (
                  <>
                    <Typography
                      color="text.primary"
                      sx={{ whiteSpace: 'pre-line' }}
                    >
                      {annex11JourneyText(props.initialAnnex11Journey) ||
                        'Não há jornada adotada nesta avaliação.'}
                    </Typography>
                    <SActionButton
                      sx={{ alignSelf: 'flex-start' }}
                      onClick={() => selectSection('entry')}
                    >
                      Revisar jornada
                    </SActionButton>
                  </>
                )}
                {section === 'entry' && stage.id !== 'journey' && (
                  <>
                    {activeGroups.length > 1 && (
                      <TextField
                        select
                        fullWidth
                        label="Unidade e fração da amostra"
                        value={groupId || ''}
                        onChange={(e) => begin(e.target.value)}
                      >
                        <MenuItem value="">
                          Escolha a unidade e a fração
                        </MenuItem>
                        {activeGroups.map((g) => (
                          <MenuItem key={g.id} value={g.id}>
                            {g.unit} — {fractionLabel(g.fraction)}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                    {group && (
                      <>
                        <Typography color="text.primary" variant="body2">
                          {group.unit} · {fractionLabel(group.fraction)}.
                          Comparação com:{' '}
                          {group.criteria.map((c) => c.label).join(', ')}.
                        </Typography>
                        {!!existing.length &&
                        !existing.every(
                          (r) =>
                            props.measurementChanges[r.result.criterion.id],
                        ) ? (
                          <SActionButton onClick={() => setChoosing(true)}>
                            Escolher correção ou nova medição
                          </SActionButton>
                        ) : (
                          <>
                            <Controller
                              name="chemicalSample.value"
                              control={control}
                              defaultValue=""
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  value={field.value || ''}
                                  label="Resultado da amostra (obrigatório)"
                                  fullWidth
                                  inputProps={{
                                    inputMode: 'decimal',
                                    maxLength: 80,
                                  }}
                                  helperText={`Unidade: ${group.unit}`}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    props.clearMeasurementError();
                                  }}
                                />
                              )}
                            />
                            <Controller
                              name="chemicalSample.evidence"
                              control={control}
                              defaultValue=""
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  value={field.value || ''}
                                  label="Referência da amostragem ou do laudo (opcional)"
                                  fullWidth
                                  inputProps={{ maxLength: 2000 }}
                                />
                              )}
                            />
                            <Controller
                              name="measuredOn"
                              control={control}
                              render={({ field }) => (
                                <SstDateField
                                  value={field.value || ''}
                                  onChange={field.onChange}
                                  onValidityChange={dateFieldValidity(
                                    'measuredOn',
                                  )}
                                  label="Data da medição (opcional)"
                                />
                              )}
                            />
                            <Controller
                              name="selectionReason"
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  value={field.value || ''}
                                  label="Observações gerais da avaliação (opcional)"
                                  fullWidth
                                  multiline
                                  minRows={2}
                                />
                              )}
                            />
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
                {stage.id === 'journey' && section === 'references' && (
                  <Stack spacing={5}>
                    <Typography color="text.primary" variant="body2">
                      O ajuste de jornada utiliza o menor fator diário/semanal
                      de Brief &amp; Scala, sem aumentar o LT. A base adotada é
                      8 h/dia e 48 h/semana; teto e VMP permanecem
                      independentes.
                    </Typography>
                    {ANNEX11_JOURNEY_SOURCES.map((s) => (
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
                )}
                {editing &&
                  (stage.id === 'journey' ||
                    (!!group &&
                      sampleAffectsNr15Journey(
                        data.risk,
                        Object.fromEntries(
                          group.criteria.map((c) => [
                            c.id,
                            { criterion: c, value: '0', evidence: '' },
                          ]),
                        ),
                      ))) && (
                    <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 6 }}>
                      <Typography
                        color="text.primary"
                        sx={{ mb: 4, fontWeight: 600 }}
                      >
                        Jornada aplicável ao resultado
                      </Typography>
                      <Annex11JourneyPanel
                        compact
                        groupId={data.homogeneousGroupId}
                        initial={props.initialAnnex11Journey}
                        onChange={props.setJourney}
                      />
                    </Box>
                  )}
                {section === 'history' && (
                  <>
                    {activeGroups
                      .flatMap((g) => g.criteria)
                      .map((c) => {
                        const entry =
                          data.chemicalMeasurementTimeline?.criteria?.[c.id];
                        return (
                          <Box key={c.id}>
                            <Typography
                              color="text.primary"
                              sx={{ fontWeight: 600 }}
                            >
                              {c.label} · {c.unit}
                            </Typography>
                            {!entry?.history?.length &&
                              !entry?.corrections?.length && (
                                <Typography
                                  color="text.primary"
                                  variant="body2"
                                >
                                  Sem versões anteriores.
                                </Typography>
                              )}
                            {entry?.history?.map((r, i) => (
                              <Typography color="text.primary" key={'h' + i}>
                                {r.result.value} {c.unit} —{' '}
                                {r.effectiveFrom
                                  ? civilDateDisplay(r.effectiveFrom)
                                  : 'início não informado'}{' '}
                                até {civilDateDisplay(r.effectiveThrough)}.{' '}
                                {r.reason}
                              </Typography>
                            ))}
                            {entry?.corrections?.map((r, i) => (
                              <Typography color="text.primary" key={'c' + i}>
                                Versão corrigida: {r.result.value} {c.unit}.{' '}
                                {r.reason}
                              </Typography>
                            ))}
                          </Box>
                        );
                      })}
                  </>
                )}
                {(section === 'normative' || section === 'preventive') && (
                  <>
                    {activeGroups
                      .flatMap((g) => g.criteria)
                      .filter(
                        (c) =>
                          (c.source === 'NR-15') === (section === 'normative'),
                      )
                      .map((c) => (
                        <Box key={c.id}>
                          <Typography
                            color="text.primary"
                            sx={{ fontWeight: 600 }}
                          >
                            {c.label} · {fractionLabel(c.fraction)}
                          </Typography>
                          <Typography color="text.primary">
                            Limite cadastrado: {c.limit} {c.unit}.
                          </Typography>
                          {c.notes && (
                            <Typography
                              color="text.primary"
                              variant="body2"
                              sx={{ mt: 4, whiteSpace: 'pre-line' }}
                            >
                              {c.notes}
                            </Typography>
                          )}
                        </Box>
                      ))}
                    {section === 'normative' &&
                      activeGroups.some((g) =>
                        g.criteria.some((c) => c.source === 'NR-15'),
                      ) && (
                        <Link
                          href="/biblioteca/nr15-anexo-11-oficial.pdf#page=1"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          NR-15, Anexo 11 — critérios de avaliação e valor
                          máximo (PDF p. 1)
                        </Link>
                      )}
                    {!activeGroups.some((g) =>
                      g.criteria.some(
                        (c) =>
                          (c.source === 'NR-15') === (section === 'normative'),
                      ),
                    ) && (
                      <Typography color="text.primary" variant="body2">
                        Não há referência{' '}
                        {section === 'normative'
                          ? 'da NR-15'
                          : 'preventiva adicional'}{' '}
                        cadastrada para este tipo de amostra.
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {section === 'preventive'
                        ? 'Referências preventivas independentes. Não substituem o critério de insalubridade da NR-15.'
                        : 'Teto e VMP são critérios independentes da média da jornada. O VMP é aplicado somente aos agentes sem valor teto da NR-15.'}
                    </Typography>
                  </>
                )}
              </>
            )}
          </Stack>
        </Stack>
      </Box>
      {!!props.measurementError && (
        <Alert severity="error" sx={{ my: 4 }}>
          {props.measurementError}
        </Alert>
      )}
      <SModalButtons
        loading={props.loading}
        sx={{ flexShrink: 0 }}
        buttons={
          editing
            ? [
                {
                  text: 'Cancelar edição',
                  appearance: 'brand-light',
                  onClick: cancelDraft,
                  disabled: props.loading,
                },
                {
                  text: 'Salvar medição',
                  type: 'submit',
                  disabled:
                    props.loading ||
                    props.catalogLoading ||
                    !datesValid ||
                    (stage.id !== 'journey' &&
                      (!group || resultNumber(value || '') === null)),
                },
              ]
            : [{ text: 'Fechar', onClick: props.onClose }]
        }
      />
      {choosing && latest && (
        <MeasurementChangeDialog
          current={latest}
          related={existing.map(
            (r) =>
              `${r.result.criterion.label}: ${r.result.value} ${r.result.criterion.unit}`,
          )}
          onClose={() => setChoosing(false)}
          onChoose={(change) => {
            for (const r of existing)
              props.chooseMeasurementChange(r.result.criterion.id, change);
            setValue(
              'chemicalSample.value',
              change.intent === 'CORRECTION' &&
                new Set(existing.map((r) => r.result.value)).size === 1
                ? existing[0].result.value
                : '',
            );
            setValue('chemicalSample.evidence', '');
            setChoosing(false);
          }}
        />
      )}
    </SModalPaper>
  );
}
