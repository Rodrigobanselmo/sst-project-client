import { planDecisions, type DecisionAudit } from './impact-decisions';
import { DecisionComparison, DecisionHistory } from './ImpactDecisionDetails';
import {
  type ImpactEntry as Entry,
  openChecks,
  decide,
  invalidate,
  restoreChecks,
  sameSample,
} from './impact-review-state';
import { ImpactProfessionalReview } from './ImpactProfessionalReview';
import { Explain } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatExplanation';
import {
  FieldResultTable,
  fieldGroupSx,
  fieldContentSx,
} from './FieldResultTable';
import { useFieldSubitems } from './FieldSubitems';
import { impactShortcutField } from './impact-navigation';
import { fieldNavigation } from './FieldNavigation';
import { ImpactReview } from './ImpactReview';
import { impactReview, impactNavigation } from './impact-navigation';
import {
  ImpactGuide,
  ImpactSummary,
  relevant,
  numberOf,
} from './ImpactPresentation';
import { HeatResultShortcut as Shortcut } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatResultShortcut';
import { ImpactPlots } from './ImpactPlots';
import { useState } from 'react';
import { useQuery } from 'react-query';
import {
  Alert,
  Box,
  Divider,
  Stack,
  TextField,
  MenuItem,
  Typography,
  Switch,
  FormControlLabel,
  Checkbox,
  ButtonBase,
} from '@mui/material';
import Add from '@mui/icons-material/Add';
import Refresh from '@mui/icons-material/Refresh';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Circle from '@mui/icons-material/RadioButtonUnchecked';
import Checked from '@mui/icons-material/RadioButtonChecked';
import { SActionButton as Button } from '@v2/components/atoms/SActionButton/SActionButton';
import { FieldAssessmentModal } from './FieldAssessmentModal';
import { api } from 'core/services/apiClient';
import {
  assess,
  Sample,
  Fields,
  Mode,
  count,
  fmt,
  note,
  grades,
  policies,
  num,
} from 'core/utils/impact-assessment';
import { equipmentUrl, loadEquipment, br, expires } from './equipment';
import { ImpactSpecs, defaults } from './ImpactSpecs';

type Sheet = {
  id: string;
  revision: number;
  name: string;
  quantity: {
    draft?: { index: number; sample: Sample; links: string[] };
    measurements: Entry[];
    links: string[];
  };
  revisions: {
    createdAt: string;
    action: string;
    actor: { name: string };
    snapshot: {
      professionalDecisions?: DecisionAudit;
      index: number;
      rev: number;
      reason: string;
      writes: { name: string; intent: string; reason: string }[];
    };
  }[];
};
type Target = {
  id: string;
  stamp: string;
  name: string;
  current: string;
  start?: string;
  jobs: { name: string; sector: string }[];
};
type Context = {
  sheets: Sheet[];
  targets: Target[];
  policy: { mode: Mode; revision: number };
};
const sections = [
  [
    'Identificação',
    'Responsáveis',
    'Equipamentos e calibração',
    'Caracterização temporal',
    'Critérios de avaliação',
    'Situações de exposição e medições',
    'Verificação final',
  ],
  [
    'Condições de exposição e representatividade',
    'Medidas de prevenção e proteção',
  ],
  [
    'Memória de cálculo',
    'NR-15 · Anexo 2',
    'NHO 01',
    'Comparação dos critérios',
    'Classificação do risco ocupacional · PGR',
  ],
  [
    'Pendências e pontos de atenção',
    'Revisão profissional',
    'Vínculos e abrangência da coleta',
    'Conferência final',
    'Histórico e correções',
  ],
];
const titles = ['Coleta', 'Contexto técnico', 'Resultados', 'Revisão'];
const line = {
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  flexWrap: 'wrap',
};
const card = {
  p: 5,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 3,
};
const grid = {
  display: 'grid',
  gap: 5,
  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
};
function situationTitle(name: string | undefined, index: number) {
  const prefix = 'Situação ' + (index + 1);
  return name?.trim() && name.trim() !== prefix
    ? prefix + ' — ' + name.trim()
    : prefix;
}
function Result({ entry: e }: { entry: Entry }) {
  const f = e.sample.fields,
    r = e.result;
  return (
    <Stack spacing={3}>
      <Typography>
        {f.task} · {f.operator}
      </Typography>
      {f.nr === '1' && (
        <Typography>
          NR-15 · {fmt(r.a)}{' '}
          {f.circuit === 'FAST_C' ? 'dB(C) Fast' : 'dB Linear Impacto'} · LT{' '}
          {r.lt} dB · {grades[r.na]}
        </Typography>
      )}
      {f.nho === '1' && (
        <Typography>
          NHO 01* · {fmt(r.b)} dB Linear Peak · {fmt(r.n)} impactos · Np{' '}
          {fmt(r.np)} dB · {grades[r.nb]}
        </Typography>
      )}
      <Typography>
        PGR · {grades[r.level]} · {r.source} ·{' '}
        {e.adopt
          ? 'Conclusão da NR-15 adotada'
          : 'Sem adoção da conclusão da NR-15'}
      </Typography>
      {r.alerts.map((v) => (
        <Alert key={v} severity={r.hold ? 'error' : 'warning'}>
          {v}
        </Alert>
      ))}
      <Typography variant="caption">{note}</Typography>
    </Stack>
  );
}
function Fold({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, toggle] = useState(false);
  return (
    <Box sx={card}>
      <ButtonBase aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? (
          <ExpandMore color="primary" />
        ) : (
          <ChevronRight color="primary" />
        )}
        <strong>{title}</strong>
      </ButtonBase>
      {open && <Box mt={5}>{children}</Box>}
    </Box>
  );
}
export function ImpactMonitoring({
  company,
  workspace,
}: {
  company: string;
  workspace: string;
}) {
  const eqUrl = equipmentUrl(company, workspace),
    url = eqUrl.replace(/equipment$/, 'impact');
  const ctx = useQuery(
    ['impact', company, workspace],
    async () => (await api.get<Context>(url)).data,
  );
  const eq = useQuery(['ho-equipment', company, workspace], () =>
    loadEquipment(eqUrl),
  );
  const [dialog, setDialog] = useState<{
    sheet?: Sheet;
    index: number;
    context: Context;
    id: string;
    entry?: Entry;
    readonly: boolean;
    scope: string;
  } | null>(null);
  const [s, set] = useState<Sample>({ fields: {}, rows: [] }),
    [page, go] = useState(11),
    [links, link] = useState<string[]>([]),
    [send, apply] = useState<Record<string, Fields>>({});
  const [error, fail] = useState(''),
    [busy, wait] = useState(false),
    [checksState, setChecks] = useState(() => openChecks()),
    [reason, justify] = useState(''),
    [search, filter] = useState('');

  const dirty = checksState.origin !== 'official';
  const [notice, message] = useState('');
  const subitems = useFieldSubitems(page, busy, go);
  const data = dialog?.context || ctx.data;
  if (!data)
    return (
      <Alert severity={ctx.isError ? 'error' : 'info'}>
        {ctx.isError
          ? 'Não foi possível consultar as avaliações de impacto.'
          : 'Carregando avaliações…'}
        <Button onClick={() => ctx.refetch()}>Atualizar</Button>
      </Alert>
    );
  const { policy, targets } = data;
  const open = (
    sheet?: Sheet,
    index = 0,
    start = 11,
    official = false,
    readonly = false,
  ) => {
    const q = sheet?.quantity,
      entry = q?.measurements[index],
      draft = !official && q?.draft?.index === index ? q.draft.sample : null;
    const fresh = {
      fields: {
        name: sheet?.name || '',
        task: q?.measurements[0]?.sample.fields.task || '',
      },
      rows: [{ name: 'Situação 1' }],
    };
    set(draft || entry?.sample || fresh);
    setDialog({
      sheet,
      index,
      id: sheet?.id || crypto.randomUUID(),
      context: data,
      entry,
      readonly,
      scope: url,
    });
    link((draft && q?.draft?.links) || q?.links || []);
    apply({});
    setChecks(openChecks(entry, !!draft));
    justify('');
    fail('');
    message('');
    subitems.select(String(start));
  };
  const f = s.fields,
    rows = s.rows,
    nr = f.nr === '1',
    nho = f.nho === '1',
    r = assess(s, policy.mode),
    official = !!dialog?.entry && !dirty;
  const plan = planDecisions(
    checksState,
    dialog?.entry,
    dialog?.index ?? 0,
    s,
    policy,
    r,
  );
  const { review, adopt } = plan;
  const info = {
    plan,
    official,
    entry: dialog?.entry,
    events: dialog?.sheet?.revisions ?? [],
  };
  function reconcile(
    next: typeof checksState,
    sample: Sample,
    nextLinks = links,
    nextSend = send,
    nextReason = reason,
  ) {
    if (
      next.origin !== 'invalidated' ||
      !dialog?.sheet ||
      dialog.readonly ||
      dialog.scope !== url ||
      !ctx.data ||
      ctx.isError ||
      eq.isError
    ) {
      setChecks(next);
      return;
    }
    setChecks(
      restoreChecks(next, {
        original: dialog.sheet,
        current: ctx.data.sheets.find((sheet) => sheet.id === dialog.id),
        index: dialog.index,
        policy: ctx.data.policy,
        devices: eq.data,
        sample,
        result: assess(sample, ctx.data.policy.mode),
        links: nextLinks,
        applying: Object.keys(nextSend).length > 0,
        reason: nextReason,
      }),
    );
  }
  const change = (patch: Fields, updated = rows) => {
    const next = { fields: { ...f, ...patch }, rows: updated };
    if (sameSample(s, next)) return;
    set(next);
    reconcile(invalidate(checksState), next);
  };
  function updateDestinations(
    nextLinks: string[],
    nextSend: Record<string, Fields>,
  ) {
    link(nextLinks);
    apply(nextSend);
    if (checksState.origin === 'invalidated')
      reconcile(checksState, s, nextLinks, nextSend);
  }
  const field = (
    key: string,
    label: string,
    type = 'text',
    options?: string[],
  ) => (
    <TextField
      fullWidth
      key={key}
      data-field-key={key}
      data-field-part={key === 'comments' ? undefined : label}
      select={!!options}
      type={type}
      multiline={type === 'textarea'}
      minRows={type === 'textarea' ? 2 : undefined}
      InputLabelProps={{ shrink: true }}
      label={label}
      value={f[key] || ''}
      onChange={(e) => change({ [key]: e.target.value })}
    >
      {options?.map((o) => (
        <MenuItem key={o} value={o}>
          {o}
        </MenuItem>
      ))}
    </TextField>
  );
  const toggle = (key: string, label: string, disabled = false) => (
    <FormControlLabel
      data-field-key={key}
      data-field-part={
        (
          {
            integrity: 'Bateria e integridade',
            noImpact: 'Disponibilidade do medidor',
            representative: 'Representatividade da amostra',
          } as Fields
        )[key] || label
      }
      label={label}
      control={
        <Switch
          checked={f[key] === '1'}
          disabled={disabled}
          onChange={(_, v) => change({ [key]: v ? '1' : '0' })}
        />
      }
    />
  );
  const selected = targets.filter((t) => links.includes(t.id));
  const jobCount = new Set(
    selected.flatMap((t) => t.jobs.map((j) => j.name + ' · ' + j.sector)),
  ).size;
  const decisions = selected
    .filter((t) => send[t.id])
    .map((t) => ({ ...send[t.id], id: t.id, stamp: t.stamp }));
  const save = async (action: string) => {
    if (!dialog || busy) return;
    if (action === 'SAVE' && !plan.command) {
      fail('Confira as decisões profissionais em 4.2.');
      return;
    }
    wait(true);
    fail('');
    try {
      await api.post(url, {
        id: dialog.id,
        version: dialog.sheet?.revision || 0,
        policyRevision: policy.revision,
        index: dialog.index,
        action,
        sample:
          action === 'SAVE' &&
          dialog.entry &&
          sameSample(s, dialog.entry.sample)
            ? dialog.entry.sample
            : s,
        ...(action === 'SAVE' ? { decisions: plan.command } : {}),
        review,
        adopt,
        reason,
        links,
        send: decisions,
      });
      setDialog(null);
      message(
        action === 'DRAFT'
          ? 'Rascunho salvo.'
          : action === 'DISCARD'
            ? 'Rascunho descartado.'
            : decisions.length
              ? 'Resultados aplicados.'
              : 'Alterações salvas.',
      );
      await ctx.refetch();
    } catch (e: any) {
      fail(
        String(
          e.response?.data?.message ||
            'Não foi possível salvar. Confira os dados.',
        ),
      );
    } finally {
      wait(false);
    }
  };
  const choose = (key: string, id: string, items = eq.data || []) => {
    const item = items.find((v) => v.id === id),
      specs: Fields = {};
    if (key === 'instrument')
      for (const k of Object.keys(defaults))
        specs[k] = (item?.details as Fields)?.[k] || '';
    change({
      ...specs,
      [key]: id,
      [key + 'Version']: String(item?.revision || ''),
    });
  };
  const saveSpecs = async () => {
    const item = eq.data?.find((x) => x.id === f.instrument);
    if (!item) return;
    wait(true);
    fail('');
    try {
      const patch = Object.fromEntries(
        Object.keys(defaults).map((k) => [k, f[k] || '']),
      );
      const res = await api.post(eqUrl, {
        id: item.id,
        revision: item.revision,
        item: { ...item.details, ...patch },
      });
      await eq.refetch();
      choose('instrument', item.id, res.data);
    } catch (e: any) {
      fail(e.response?.data?.message || 'Confira o equipamento.');
    } finally {
      wait(false);
    }
  };
  const step = Math.floor(page / 10);
  const equipmentIssues = ['instrument', 'calibrator'].flatMap((k) => {
    if (!f[k] || dialog?.readonly || official) return [];
    const device = k === 'instrument' ? 'Medidor' : 'Calibrador';
    const e = eq.data?.find((x) => x.id === f[k]);
    if (!e || String(e.revision) !== f[k + 'Version'])
      return [device + ' · Atualize a seleção em 1.3.'];
    if (
      f.day &&
      (f.day < e.details.data ||
        f.day > expires(e.details).split('/').reverse().join('-'))
    )
      return [
        device +
          ' · Certificado fora da validade na data da coleta · ' +
          e.details.serie,
      ];
    if (
      k === 'instrument' &&
      Object.keys(defaults).some((key) => f[key] !== (e.details as Fields)[key])
    )
      return ['Salve as características do medidor em 1.3.'];
    return [];
  });
  const groups = impactNavigation(
    sections,
    s,
    r,
    equipmentIssues,
    review,
    !!dialog?.entry && !official && !reason.trim(),
    links.length,
    !!decisions.length,
    official,
    plan.needsChoice,
  );
  const summary = impactReview(groups, r);
  const visibleProblems = r.problems.filter((msg) => relevant(page, msg));
  const checks = (
    <>
      {equipmentIssues.map((v, i) => (
        <Alert
          data-field-part={'Equipamento · ' + (i + 1)}
          severity="warning"
          key={i}
        >
          {v}
        </Alert>
      ))}
      {!equipmentIssues.length && !r.problems.length && !r.alerts.length && (
        <Alert data-field-part="Conferência" severity="success">
          Sem pendências identificadas.
        </Alert>
      )}
      {!!visibleProblems.length && (
        <Alert data-field-part="Pendências da avaliação" severity="warning">
          <strong>Confira a coleta e o contexto técnico</strong>
          <div>{visibleProblems.join(' · ')}</div>
        </Alert>
      )}
      {r.alerts
        .filter((msg) => relevant(page, msg))
        .map((p) => (
          <Alert
            data-field-key={'alert-' + r.alerts.indexOf(p)}
            data-field-part={
              (summary.alerts.find((a) => a.message === p)?.kind ??
                'Alerta técnico') +
              ' ' +
              (r.alerts.indexOf(p) + 1)
            }
            key={p}
            severity={
              summary.alerts.some((a) => a.message === p && a.critical)
                ? 'error'
                : 'warning'
            }
          >
            {p}
          </Alert>
        ))}
    </>
  );
  const nrUnit = f.circuit === 'FAST_C' ? 'dB(C)' : 'dB';
  const reading = (value: number, unit: string) =>
    Number.isFinite(value) ? fmt(value) + ' ' + unit : undefined;
  const difference = (value: number, limit: number) =>
    value === limit
      ? 'Igual ao limite'
      : fmt(Math.abs(value - limit)) +
        ' dB ' +
        (value > limit ? 'acima' : 'abaixo');
  const comparison = (
    <>
      {nr && page !== 33 && (
        <FieldResultTable
          part={page === 42 ? undefined : 'Resultado NR-15'}
          title={page === 32 ? undefined : 'NR-15 · Anexo 2'}
          rows={[
            [
              'Circuito de medição',
              f.circuit === 'FAST_C'
                ? 'Fast C'
                : f.circuit === 'LINEAR'
                  ? 'Linear Impacto'
                  : 'Pendente',
            ],
            ['Maior nível medido', reading(r.a, nrUnit), true],
            ['Limite de tolerância', reading(r.lt, nrUnit), true],
            ['Diferença', r.na ? difference(r.a, r.lt) : 'Pendente'],
            [
              'Patamar de risco grave e iminente sem proteção adequada',
              'Acima de ' + reading(r.lt + 10, nrUnit),
            ],
          ]}
        />
      )}
      {nho && page !== 32 && (
        <FieldResultTable
          part={page === 42 ? undefined : 'Resultado NHO 01'}
          title={page === 33 ? undefined : 'NHO 01*'}
          rows={[
            ['Circuito de medição', 'Linear Peak'],
            ['Impactos por jornada', fmt(r.n)],
            ['Nível de pico medido', reading(r.b, 'dB(Lin)'), true],
            ['Nível de ação', reading(r.np - 3, 'dB'), true],
            ['Limite de exposição', reading(r.np, 'dB'), true],
            ['Diferença', r.nb ? difference(r.b, r.np) : 'Comparação pendente'],
            ['Valor teto', '140 dB'],
          ]}
        />
      )}
    </>
  );
  const pgr = (
    <Stack
      data-field-part={page === 42 ? undefined : 'Classificação do PGR'}
      spacing={2}
    >
      <FieldResultTable
        title={'PGR · ' + grades[r.level]}
        rows={[
          ['Política da empresa', policies[policy.mode]],
          ['Critério utilizado', r.source],
          ['NR-15', grades[r.na]],
          ['NHO 01*', grades[r.nb]],
        ]}
      />
      <Typography variant="body2">
        A probabilidade depende da severidade do fator de risco no destino.
      </Typography>
    </Stack>
  );
  const declarations = [
    'Revisei a coleta, as condições de exposição, a memória de cálculo e os resultados da avaliação preventiva.',
    'Revisei os elementos da avaliação e adoto a conclusão sobre insalubridade por ruído de impacto nos termos do Anexo 2 da NR-15.',
  ].map((label, i) => (
    <FormControlLabel
      data-field-key={i ? 'adopt' : 'review'}
      data-field-part={
        page === 42
          ? undefined
          : i
            ? 'Adoção da conclusão da NR-15'
            : 'Revisão profissional'
      }
      key={label}
      label={label}
      control={
        <Checkbox
          icon={<Circle />}
          checkedIcon={<Checked />}
          disabled={!!i && !r.na}
          checked={i ? adopt : review}
          onChange={(_, v) => {
            setChecks(decide(checksState, i ? 'adopt' : 'review', v));
          }}
        />
      }
    />
  ));
  const withdrawalControl =
    !official && dialog?.entry?.adopt && !adopt ? (
      <FormControlLabel
        label="Retirar voluntariamente a adoção anterior da NR-15"
        control={
          <Checkbox
            checked={plan.withdrawal}
            onChange={(_, withdrawn) =>
              setChecks({ ...checksState, origin: 'manual', withdrawn })
            }
          />
        }
      />
    ) : null;
  const close = () => {
    if (!busy) setDialog(null);
  };
  function shortcutField(id: string, msg: string) {
    if (['32', '33', '35'].includes(id) && r.alerts.includes(msg))
      return 'alert-' + r.alerts.indexOf(msg);
    if (id === '16') {
      const key = msg.includes('NR-15')
        ? 'nr'
        : msg.includes('Linear Peak')
          ? 'peak'
          : msg.includes('contagem') || msg.includes('10.000')
            ? 'count'
            : 'name';
      const index = Math.max(
        0,
        rows.findIndex((row) =>
          key === 'count'
            ? !Number.isFinite(count(row))
            : key === 'name'
              ? !row.name?.trim()
              : !(num(row[key]) > 0),
        ),
      );
      return (
        'row-' +
        index +
        '-' +
        (key === 'count'
          ? rows[index]?.auto === '1'
            ? 'observed'
            : 'total'
          : key)
      );
    }
    return impactShortcutField(id, msg);
  }
  const navigation =
    dialog &&
    fieldNavigation(
      'ruído de impacto',
      titles,
      groups,
      String(page),
      busy,
      subitems.select,
      subitems.details,
      shortcutField,
    );
  const blocked =
    (!official &&
      (!plan.command ||
        !!r.problems.length ||
        !!equipmentIssues.length ||
        (!!dialog?.entry && !reason.trim()))) ||
    (!!decisions.length && !r.level);
  const event = dialog?.entry
    ? dialog.sheet?.revisions.find(
        (v) =>
          v.action === 'SAVE' &&
          v.snapshot.index === dialog.index &&
          v.snapshot.rev === dialog.entry?.rev,
      )
    : undefined;
  const actions = dialog?.readonly
    ? [{ text: 'Fechar', onClick: close }]
    : [
        ...(dialog?.sheet?.quantity.draft?.index === dialog?.index &&
        dialog?.sheet?.quantity.measurements.length
          ? [
              {
                text: 'Descartar rascunho',
                onClick: () => {
                  if (window.confirm('Descartar o rascunho desta medição?'))
                    save('DISCARD');
                },
              },
            ]
          : []),
        { text: 'Fechar', onClick: close },

        ...(!official
          ? [
              {
                text: 'Salvar rascunho',
                disabled: !f.name?.trim(),
                onClick: () => save('DRAFT'),
              },
            ]
          : []),
        ...(page === 43 && official
          ? [
              {
                disabled: !!decisions.length && !r.level,
                text: decisions.length
                  ? 'Aplicar resultados à empresa'
                  : 'Salvar vínculos',
                onClick: () => save('LINK'),
              },
            ]
          : page === 44
            ? [
                {
                  disabled: blocked,
                  text: official
                    ? decisions.length
                      ? 'Aplicar resultados à empresa'
                      : 'Salvar vínculos'
                    : 'Salvar avaliação revisada',
                  onClick: () => save(official ? 'LINK' : 'SAVE'),
                },
              ]
            : []),
      ];
  return (
    <Stack spacing={6}>
      <Typography variant="h6">Ruído de impacto · Anexo 2</Typography>
      <Box sx={line}>
        <TextField
          label="Pesquisar avaliações de campo"
          value={search}
          onChange={(e) => filter(e.target.value)}
          sx={{ flex: 1 }}
        />
        <Button appearance="command" startIcon={<Add />} onClick={() => open()}>
          Adicionar avaliação de campo
        </Button>
        <Button
          appearance="command"
          startIcon={<Refresh />}
          onClick={() => ctx.refetch()}
        >
          Atualizar
        </Button>
      </Box>
      {notice && <Alert severity="success">{notice}</Alert>}
      {!data.sheets.length && (
        <Typography>
          Nenhuma avaliação de ruído de impacto neste estabelecimento.
        </Typography>
      )}
      {data.sheets
        .filter((v) => v.name.toLowerCase().includes(search.toLowerCase()))
        .map((sheet) => {
          const q = sheet.quantity,
            last = q.measurements.length - 1;
          return (
            <Box key={sheet.id} sx={card}>
              <Box sx={line}>
                <Box flex={1}>
                  <Typography fontWeight={700}>{sheet.name}</Typography>
                  <Typography>
                    {last < 0 && q.draft ? (
                      'Medição 1 · Rascunho em edição'
                    ) : (
                      <>
                        {last + 1} {last === 0 ? 'medição' : 'medições'} ·{' '}
                        {q.links.length}{' '}
                        {q.links.length === 1 ? 'vínculo' : 'vínculos'}{' '}
                        {q.draft ? '· Rascunho em edição' : ''}
                      </>
                    )}
                  </Typography>
                </Box>
                {q.draft ? (
                  <Button onClick={() => open(sheet, q.draft!.index)}>
                    Continuar rascunho
                  </Button>
                ) : (
                  <Button onClick={() => open(sheet, last + 1)}>
                    Nova medição
                  </Button>
                )}
                {last >= 0 && (
                  <Button onClick={() => open(sheet, last, 45, true)}>
                    Histórico
                  </Button>
                )}
              </Box>
              {q.measurements.map((e, i) => (
                <Fold
                  key={i}
                  title={
                    'Medição ' +
                    (i + 1) +
                    ' · ' +
                    br(e.sample.fields.day) +
                    ' · Rev. ' +
                    e.rev +
                    ' · ' +
                    grades[e.result.level]
                  }
                >
                  <Result entry={e} />
                  <Box sx={line}>
                    <Button onClick={() => open(sheet, i, 11, true, true)}>
                      Consultar
                    </Button>
                    {!q.draft && (
                      <Button onClick={() => open(sheet, i, 11, true)}>
                        Corrigir
                      </Button>
                    )}
                    <Button onClick={() => open(sheet, i, 43, true)}>
                      Revisar vínculos
                    </Button>
                  </Box>
                </Fold>
              ))}
            </Box>
          );
        })}
      <Typography variant="body2">
        Política da empresa · {policies[policy.mode]}
      </Typography>
      <Typography variant="caption">{note}</Typography>
      {dialog && navigation && (
        <FieldAssessmentModal
          title={`Ruído de impacto · ${f.name || 'Nova avaliação'}`}
          subtitle={
            <>
              Medição {dialog.index + 1} · {f.day ? br(f.day) : 'Sem data'}
              {dialog.entry && ' · Revisão oficial ' + dialog.entry.rev}
              {dirty &&
                (dialog.entry ? ' · Correção em edição' : ' · Rascunho')}
            </>
          }
          onClose={close}
          busy={busy}
          actions={actions}
          feedback={
            error && (
              <Alert severity="error" onClose={() => fail('')}>
                {error}
              </Alert>
            )
          }
          navigation={navigation.top}
          arrows={navigation.arrows}
          page={page}
        >
          <Box ref={subitems.ref} sx={subitems.sx}>
            {subitems.lines}
            {navigation.side}
            <Stack
              component="section"
              key={page}
              spacing={5}
              sx={fieldContentSx}
            >
              <Typography data-heat-target="0" variant="h6" fontWeight={700}>
                {step}.{page % 10} {sections[step - 1][(page % 10) - 1]}
              </Typography>
              {subitems.previous && (
                <Shortcut
                  label={
                    'Voltar para ' +
                    numberOf(subitems.previous) +
                    ' · ' +
                    sections[Math.floor(subitems.previous / 10) - 1][
                      (subitems.previous % 10) - 1
                    ]
                  }
                  onClick={subitems.back}
                />
              )}
              {page === 41 && (
                <ImpactReview
                  summary={summary}
                  compact={false}
                  applying={!!decisions.length}
                  official={official}
                  jump={(id, msg, origin) =>
                    subitems.jump(id, shortcutField(String(id), msg), origin)
                  }
                />
              )}
              <fieldset
                disabled={dialog.readonly}
                style={{
                  border: 0,
                  padding: 0,
                  marginInline: 0,
                  minWidth: 0,
                }}
              >
                <Stack spacing={5}>
                  <ImpactSummary
                    page={page}
                    r={r}
                    nr={nr}
                    nho={nho}
                    unit={nrUnit}
                    pending={!!(equipmentIssues.length || r.problems.length)}
                    review={review}
                    adopt={adopt}
                    adoptionPreview={
                      dialog.entry && !official
                        ? plan.preview('adopt')
                        : undefined
                    }
                    official={official}
                  />
                  {page === 11 && (
                    <>
                      {field('name', 'Identificação da avaliação')}
                      {field('day', 'Data da coleta', 'date')}
                      {field(
                        'task',
                        'Atividade real e fonte dos impactos',
                        'textarea',
                      )}
                      {field('place', 'Local / setor')}
                    </>
                  )}
                  {page === 12 && (
                    <>
                      {field('operator', 'Responsável pela coleta')}
                      {field('worker', 'Trabalhador ou grupo avaliado')}
                      {field('assistant', 'Acompanhante (opcional)')}
                    </>
                  )}
                  {page === 13 && (
                    <>
                      {['instrument', 'calibrator'].map((k, i) => {
                        const items = (eq.data || []).filter((x) =>
                          i
                            ? x.details.tipo === 'Calibrador acústico'
                            : ['Dosímetro', 'Medidor de nível sonoro'].includes(
                                x.details.tipo,
                              ),
                        );
                        const chosen = items.find((x) => x.id === f[k]);
                        return (
                          <Stack spacing={3} key={k}>
                            <TextField
                              data-field-key={k}
                              data-field-part={
                                i
                                  ? 'Calibrador acústico'
                                  : 'Medidor de nível sonoro'
                              }
                              label={
                                i
                                  ? 'Calibrador acústico'
                                  : 'Medidor de nível sonoro / dosímetro'
                              }
                              select
                              value={f[k] || ''}
                              onChange={(e) => choose(k, e.target.value)}
                            >
                              {items.map((x) => (
                                <MenuItem key={x.id} value={x.id}>
                                  {x.details.descricao} · {x.details.modelo} ·
                                  Série {x.details.serie}
                                </MenuItem>
                              ))}
                            </TextField>
                            {chosen && (
                              <FieldResultTable
                                rows={[
                                  ['Certificado', chosen.details.certificado],
                                  ['Vencimento', expires(chosen.details)],
                                ]}
                              />
                            )}
                            {!i && chosen && (
                              <>
                                <Box data-field-part="Características do instrumento">
                                  <ImpactSpecs
                                    value={Object.fromEntries(
                                      Object.keys(defaults).map((k) => [
                                        k,
                                        f[k] || '',
                                      ]),
                                    )}
                                    change={change}
                                  />
                                </Box>
                                <Button disabled={busy} onClick={saveSpecs}>
                                  Salvar características no cadastro do medidor
                                </Button>
                              </>
                            )}
                          </Stack>
                        );
                      })}
                      <Typography variant="body2">
                        Cadastre os instrumentos em Monitoramento de HO ›
                        Equipamentos › Inventário. Salve as características do
                        medidor uma vez para reutilizá-las.
                      </Typography>
                      {field('before', 'Verificação inicial (dB)')}
                    </>
                  )}
                  {page === 14 && (
                    <>
                      <Box sx={{ ...grid, gridTemplateColumns: '1fr' }}>
                        {field('duration', 'Duração do pico (s)')}
                        {field('interval', 'Intervalo entre picos (s)')}
                        {field('shift', 'Jornada (h)')}
                        {field('position', 'Posição do microfone', 'text', [
                          'Próximo ao ouvido',
                          'Outra',
                        ])}
                      </Box>
                      <Typography>
                        Picos de duração inferior a 1 segundo, separados por
                        intervalos superiores a 1 segundo.
                      </Typography>
                    </>
                  )}
                  {page === 15 && (
                    <>
                      {toggle(
                        'nr',
                        'NR-15 · Anexo 2',
                        f.linear !== '1' && f.fast !== '1' && !nr,
                      )}
                      {nr && (
                        <>
                          <TextField
                            select
                            data-field-part="Circuito de medição"
                            data-field-key="circuit"
                            label="Circuito de medição"
                            value={f.circuit || ''}
                            onChange={(e) =>
                              change({
                                circuit: e.target.value,
                                noImpact: '0',
                              })
                            }
                          >
                            <MenuItem
                              value="LINEAR"
                              disabled={f.linear !== '1'}
                            >
                              Linear · Resposta para impacto · 130 dB
                            </MenuItem>
                            <MenuItem value="FAST_C" disabled={f.fast !== '1'}>
                              Compensação C · Fast · 120 dB(C)
                            </MenuItem>
                          </TextField>
                          {f.circuit === 'FAST_C' &&
                            toggle(
                              'noImpact',
                              'Não havia medidor com resposta específica para impacto disponível.',
                            )}
                        </>
                      )}
                      {toggle(
                        'nho',
                        'NHO 01* · Linear · Peak',
                        !nho &&
                          !(
                            f.peak === '1' &&
                            ['1', '2'].includes(f.class) &&
                            num(f.min) <= 100 &&
                            num(f.max) >= 150
                          ),
                      )}
                      <Typography>
                        As opções dependem da classe, da faixa e dos circuitos
                        do medidor em 1.3. Para NHO 01, utilize Linear Peak,
                        tipo 1 ou 2, com faixa que cubra 100 a 150 dB.
                      </Typography>
                      <Typography>
                        Política da empresa · {policies[policy.mode]}
                      </Typography>
                    </>
                  )}
                  {page === 16 && (
                    <>
                      {!nr && !nho && (
                        <Alert severity="info">
                          Selecione os critérios disponíveis em 1.5.
                        </Alert>
                      )}
                      {rows.map((x, i) => {
                        const edit = (k: string, v: string) =>
                          change(
                            {},
                            rows.map((a, j) =>
                              j === i ? { ...a, [k]: v } : a,
                            ),
                          );
                        const input = (k: string, label: string) => (
                          <TextField
                            data-field-key={'row-' + i + '-' + k}
                            fullWidth
                            label={label}
                            value={x[k] || ''}
                            onChange={(e) => edit(k, e.target.value)}
                          />
                        );
                        return (
                          <Stack
                            key={i}
                            data-field-key="situation"
                            data-field-part={situationTitle(x.name, i)}
                            spacing={5}
                            sx={fieldGroupSx}
                          >
                            <Typography component="h3" fontWeight={700}>
                              Situação {i + 1}
                            </Typography>
                            {input('name', 'Situação de exposição')}
                            {nr &&
                              input(
                                'nr',
                                f.circuit === 'FAST_C'
                                  ? 'NR-15 · Máximo Fast C (dB(C))'
                                  : 'NR-15 · Máximo Linear Impacto (dB)',
                              )}
                            {nho && (
                              <>
                                {input(
                                  'peak',
                                  'NHO 01 · Pico máximo Linear Peak (dB)',
                                )}
                                <FormControlLabel
                                  label="Já conhece o total diário de impactos desta situação?"
                                  control={
                                    <Switch
                                      checked={x.auto !== '1'}
                                      onChange={(_, v) =>
                                        edit('auto', v ? '0' : '1')
                                      }
                                    />
                                  }
                                />
                                {x.auto === '1' ? (
                                  <>
                                    <Box sx={grid}>
                                      {input('observed', 'Impactos na amostra')}
                                      {input(
                                        'minutes',
                                        'Tempo observado (min)',
                                      )}
                                      {input(
                                        'daily',
                                        'Tempo diário da atividade (min)',
                                      )}
                                    </Box>
                                    <Typography>
                                      Estimativa · {fmt(count(x))} impactos/dia.
                                      Use apenas amostras representativas.
                                    </Typography>
                                  </>
                                ) : (
                                  input('total', 'Impactos por jornada')
                                )}
                              </>
                            )}
                            {rows.length > 1 && (
                              <Button
                                onClick={() =>
                                  change(
                                    {},
                                    rows.filter((_, j) => j !== i),
                                  )
                                }
                              >
                                Excluir situação
                              </Button>
                            )}
                          </Stack>
                        );
                      })}
                      <Button
                        onClick={() =>
                          change({}, [
                            ...rows,
                            { name: 'Situação ' + (rows.length + 1) },
                          ])
                        }
                      >
                        Adicionar situação de exposição
                      </Button>
                      {nho && (
                        <Typography>
                          Somente períodos distintos, sem duplicar impactos ·
                          Total diário {fmt(r.n)}
                        </Typography>
                      )}
                    </>
                  )}
                  {page === 17 && (
                    <>
                      {field('after', 'Verificação final (dB)')}
                      <FieldResultTable
                        rows={[
                          [
                            'Variação',
                            reading(num(f.after) - num(f.before), 'dB'),
                            true,
                          ],
                        ]}
                      />
                      {toggle(
                        'integrity',
                        'Bateria, integridade do equipamento e ausência de sobrecarga verificadas.',
                      )}
                    </>
                  )}
                  {page === 21 && (
                    <>
                      <FieldResultTable
                        rows={[['Atividade real e fonte dos impactos', f.task]]}
                      />
                      {field('frequency', 'Frequência', 'text', [
                        'Habitual e permanente',
                        'Habitual e intermitente',
                        'Ocasional',
                      ])}
                      {field(
                        'concurrent',
                        'Há ruído contínuo ou intermitente entre impactos?',
                        'text',
                        ['Sim', 'Não'],
                      )}
                      {toggle(
                        'representative',
                        'A amostra representa as condições e a repetição da atividade na jornada.',
                      )}
                      {field(
                        'limitations',
                        'Condições específicas e limitações (opcional)',
                        'textarea',
                      )}
                    </>
                  )}
                  {page === 22 && (
                    <>
                      {field(
                        'controls',
                        'Medidas existentes (se houver)',
                        'textarea',
                      )}
                      {field('protection', 'Proteção contra impactos', 'text', [
                        'Não avaliada',
                        'Ausente',
                        'Adequação não demonstrada',
                        'Inadequada',
                        'Adequada comprovada',
                      ])}
                      {f.protection === 'Adequada comprovada' &&
                        field(
                          'proof',
                          'Evidência técnica da adequação da proteção',
                          'textarea',
                        )}
                    </>
                  )}
                  {page === 31 && (
                    <>
                      {rows.map((x, i) => (
                        <Box
                          key={i}
                          data-field-part={situationTitle(x.name, i)}
                          sx={fieldGroupSx}
                        >
                          <FieldResultTable
                            title={situationTitle(x.name, i)}
                            rows={[
                              nr && ['NR-15', reading(num(x.nr), nrUnit), true],
                              nho && [
                                'Linear Peak',
                                reading(num(x.peak), 'dB(Lin)'),
                                true,
                              ],
                              nho &&
                                x.auto === '1' && [
                                  'Estimativa de impactos',
                                  x.observed +
                                    ' × ' +
                                    x.daily +
                                    ' / ' +
                                    x.minutes +
                                    ' ≈ ' +
                                    fmt(count(x)),
                                ],
                              nho && ['Impactos por jornada', fmt(count(x))],
                            ]}
                          />
                        </Box>
                      ))}
                      <Typography data-field-part="Cálculo por circuito">
                        Maior leitura por circuito.{' '}
                        {nho &&
                          'Np = mínimo entre 140 e 160 − 10 log₁₀(' +
                            fmt(r.n) +
                            ') = ' +
                            fmt(r.np) +
                            ' dB. Nível de ação = Np − 3 dB.'}
                      </Typography>
                    </>
                  )}
                  {[32, 33, 34, 44].includes(page) && comparison}
                  {[32, 33, 34].includes(page) && (
                    <ImpactPlots
                      page={page}
                      r={r}
                      circuit={f.circuit}
                      nr={nr}
                      nho={nho}
                    />
                  )}
                  {[35, 44].includes(page) && pgr}
                  {[31, 32, 33, 34, 35].includes(page) && checks}
                  {page === 44 && (
                    <ImpactReview
                      summary={summary}
                      compact={page === 44}
                      applying={!!decisions.length}
                      official={official}
                      jump={(id, msg, origin) =>
                        subitems.jump(
                          id,
                          shortcutField(String(id), msg),
                          origin,
                        )
                      }
                    />
                  )}
                  {page === 42 && (
                    <>
                      <Explain title="Conferir os dados e a classificação do PGR">
                        <Stack spacing={3}>
                          {comparison}
                          {pgr}
                        </Stack>
                      </Explain>
                      <ImpactProfessionalReview
                        entry={dialog.entry}
                        event={event}
                        info={info}
                        withdrawalControl={withdrawalControl}
                        official={official}
                        readonly={dialog.readonly}
                        review={review}
                        adopt={adopt}
                        eligible={!!r.na}
                        blocked={blocked}
                        applying={!!decisions.length}
                        summary={summary}
                        declarations={declarations}
                        comments={field(
                          'comments',
                          'Observações do responsável técnico (opcional)',
                          'textarea',
                        )}
                      />
                    </>
                  )}
                  {page === 43 && official && (
                    <>
                      {pgr}
                      {checks}
                    </>
                  )}
                  {page === 43 && (
                    <>
                      <FieldResultTable
                        part="Abrangência da coleta"
                        rows={[
                          ['Elementos selecionados', selected.length],
                          ['Cargos abrangidos', jobCount],
                        ]}
                      />
                      <Typography>
                        Vincular associa a ficha ao elemento. Ative a aplicação
                        somente nos destinos que devem receber esta medição.
                      </Typography>
                      {!targets.length && (
                        <Alert severity="info">
                          Nenhum elemento com ruído de impacto neste
                          estabelecimento.
                        </Alert>
                      )}
                      {targets.map((t) => {
                        const on = links.includes(t.id),
                          d = send[t.id];
                        const patch = (a: Fields) =>
                          apply({ ...send, [t.id]: { ...d, ...a } });
                        const off = (nextLinks = links) => {
                          const copy = { ...send };
                          delete copy[t.id];
                          updateDestinations(nextLinks, copy);
                        };
                        return (
                          <Stack
                            data-field-part={t.name}
                            key={t.id}
                            spacing={4}
                            sx={fieldGroupSx}
                          >
                            <FormControlLabel
                              label={t.name}
                              control={
                                <Switch
                                  checked={on}
                                  onChange={(_, v) => {
                                    if (v)
                                      updateDestinations(
                                        [...links, t.id],
                                        send,
                                      );
                                    else off(links.filter((k) => k !== t.id));
                                  }}
                                />
                              }
                            />
                            <details>
                              <summary style={{ cursor: 'pointer' }}>
                                Cargos abrangidos · {t.jobs.length}
                              </summary>
                              <Typography>
                                {t.jobs
                                  .map((j) => j.name + ' · ' + j.sector)
                                  .join(', ') || 'Sem cargos identificados'}
                              </Typography>
                            </details>
                            {t.current && (
                              <Typography>
                                Medição atual · {t.current}
                              </Typography>
                            )}
                            <FormControlLabel
                              label="Aplicar resultados à empresa"
                              control={
                                <Switch
                                  checked={!!d}
                                  onChange={(_, v) => {
                                    if (v) {
                                      updateDestinations(
                                        on ? links : [...links, t.id],
                                        {
                                          ...send,
                                          [t.id]: {
                                            ...d,
                                            intent: t.current ? '' : 'FIRST',
                                          },
                                        },
                                      );
                                    } else off();
                                  }}
                                />
                              }
                            />
                            {d && t.current && (
                              <>
                                <TextField
                                  select
                                  label="Operação"
                                  value={d.intent}
                                  onChange={(e) =>
                                    patch({ intent: e.target.value })
                                  }
                                >
                                  <MenuItem value="NEW">
                                    Adicionar nova medição e manter histórico
                                  </MenuItem>
                                  <MenuItem value="REPLACE">
                                    Substituir a medição atual
                                  </MenuItem>
                                </TextField>
                                {d.intent === 'NEW' && (
                                  <TextField
                                    label="Último dia da medição atual"
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    value={d.end || ''}
                                    onChange={(e) =>
                                      patch({ end: e.target.value })
                                    }
                                  />
                                )}
                                <TextField
                                  label="Justificativa"
                                  value={d.reason || ''}
                                  onChange={(e) =>
                                    patch({ reason: e.target.value })
                                  }
                                />
                              </>
                            )}
                          </Stack>
                        );
                      })}
                      {official && (
                        <Alert severity="info">
                          O envio utiliza a revisão oficial {dialog.entry?.rev}{' '}
                          e preserva o rascunho. Não cria outra revisão.
                        </Alert>
                      )}
                    </>
                  )}
                  {page === 44 && (
                    <>
                      <FieldResultTable
                        part="Síntese da coleta"
                        title="Síntese da coleta"
                        rows={[
                          ['Atividade', f.task],
                          ['Responsável pela coleta', f.operator],
                          ['Frequência', f.frequency],
                          ['Proteção', f.protection],
                        ]}
                      />
                      <FieldResultTable
                        part="Vínculos e aplicações"
                        rows={[
                          ['Vínculos', selected.length],
                          ['Aplicações', decisions.length],
                        ]}
                      />
                      {selected.map((t) => (
                        <Typography key={t.id}>
                          {t.name} ·{' '}
                          {send[t.id]
                            ? send[t.id].intent === 'REPLACE'
                              ? 'Substituir'
                              : send[t.id].intent === 'NEW'
                                ? 'Manter histórico até ' +
                                  br(send[t.id].end || '')
                                : 'Aplicar'
                            : 'Somente vínculo'}
                        </Typography>
                      ))}
                    </>
                  )}
                  {page === 44 && (
                    <>
                      <Typography fontWeight={700}>
                        Declarações independentes
                      </Typography>
                      <DecisionComparison info={info} />
                      {declarations}
                      {withdrawalControl}
                    </>
                  )}
                  {page === 44 && !official && (
                    <>
                      {dialog.entry && (
                        <TextField
                          data-field-key="reason"
                          data-field-part="Justificativa da correção"
                          label="Justificativa da correção"
                          value={reason}
                          onChange={(e) => {
                            justify(e.target.value);
                            if (checksState.origin === 'invalidated')
                              reconcile(
                                checksState,
                                s,
                                links,
                                send,
                                e.target.value,
                              );
                          }}
                        />
                      )}
                      <Alert severity="info">
                        Salvar avaliação revisada criará a Rev.{' '}
                        {(dialog.entry?.rev || 0) + 1}. Salvar rascunho não
                        formaliza declarações nem aplica resultados.
                      </Alert>
                    </>
                  )}
                  {page === 45 && (
                    <>
                      {!dialog.sheet && (
                        <Typography data-field-part="Histórico da ficha">
                          Sem histórico anterior.
                        </Typography>
                      )}
                      {dialog.sheet?.revisions.map((v, i) => (
                        <Box
                          data-field-part={`Medição ${v.snapshot.index + 1} · ${new Date(v.createdAt).toLocaleString('pt-BR')}`}
                          sx={fieldGroupSx}
                          key={i}
                        >
                          <strong>
                            {new Date(v.createdAt).toLocaleString('pt-BR')} ·{' '}
                            {v.action === 'SAVE' ? 'Oficialização por ' : ''}
                            {v.actor?.name || 'Responsável indisponível'}
                          </strong>
                          <Typography>
                            Medição {v.snapshot.index + 1} ·{' '}
                            {
                              (
                                {
                                  SAVE:
                                    v.snapshot.rev === 1
                                      ? 'Primeira oficialização'
                                      : 'Correção oficial',
                                  DRAFT: 'Rascunho',
                                  LINK: 'Vínculos e aplicações',
                                  DISCARD: 'Descarte do rascunho',
                                } as Fields
                              )[v.action]
                            }{' '}
                            {v.snapshot.rev &&
                              (v.action === 'SAVE'
                                ? '· Rev. '
                                : '· Revisão de referência ') +
                                v.snapshot.rev}{' '}
                            {v.snapshot.reason}
                          </Typography>
                          <DecisionHistory event={v} events={info.events} />
                          {v.snapshot.writes?.map((w, j) => (
                            <Typography key={j}>
                              {w.name} ·{' '}
                              {w.intent === 'REPLACE'
                                ? 'Substituição'
                                : 'Nova aplicação'}{' '}
                              · {w.reason}
                            </Typography>
                          ))}
                        </Box>
                      ))}
                    </>
                  )}
                  {nho && [15, 16, 31, 33, 34, 35, 42, 44].includes(page) && (
                    <Typography variant="caption">{note}</Typography>
                  )}
                </Stack>
              </fieldset>
              <ImpactGuide page={page} nr={nr} nho={nho} jump={subitems.jump} />
            </Stack>
          </Box>
        </FieldAssessmentModal>
      )}
    </Stack>
  );
}
