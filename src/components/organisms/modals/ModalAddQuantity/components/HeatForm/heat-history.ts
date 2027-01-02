import { measurementLabel } from './heat-revision-labels';
import { HEAT_ACTIVITIES } from 'core/utils/heat-tables';
import { HEAT_CLOTHING, heatNumber } from 'core/utils/heat-assessment';
import { heatMeasurementChanges } from 'core/utils/heat-measurement-history';
import { historyQuantity, type IndependentHeatSheet } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
export const localDate = (v: string) =>
  v?.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1') || 'Não informada';
export const changeLabel = (field: string) => {
  const labels: Record<string, string> = {
    ibtug: 'IBTG sem ajuste',
    mw: 'Metabolismo médio',
    clothesType: 'Ajuste de roupa',
    isAcclimatized: 'Aclimatização',
    measuredOn: 'Data da medição',
    selectedMeasurement: 'Resultado selecionado',
    selectionReason: 'Observações',
    environment: 'Ambiente',
    artificialSource: 'Fonte artificial',
    routine: 'Rotina',
    acclimatization: 'Aclimatização',
    clothing: 'Vestimenta',
    hood: 'Capuz',
    instrument: 'Medidor',
    calibration: 'Calibração',
    measurementUncertainty: 'Incerteza expandida do IBUTG',
    uncertaintySource: 'Fonte da incerteza',
    representative: 'Representatividade',
    stabilized: 'Procedimento das leituras',
    reviewed: 'Revisão profissional',
    location: 'Local',
    task: 'Atividade real',
    activityId: 'Atividade análoga',
    minutes: 'Permanência',
    time: 'Início',
    endTime: 'Fim',
    nextDay: 'Início no dia seguinte',
    solar: 'Carga solar direta',
    sensors: 'Leitura',
    mode: 'Modo de leitura',
    directValue: 'IBTG do equipamento',
    declared: 'Estabilização declarada',
    samples: 'Amostras em intervalos fixos',
    interval: 'Intervalo de amostragem',
    variableConfirmed: 'Análise das variações',
    tbn: 'Bulbo úmido natural',
    tg: 'Globo',
    tbs: 'Bulbo seco',
    periodRationale: 'Justificativa da representatividade do período',
    stabilizationMinutes: 'Tempo de estabilização (min)',
    version: 'Versão',
  };
  const parts = field.split('.');
  if (parts[0] === 'heatAssessment') parts.shift();
  return parts
    .map((v: string, i: number) =>
      v === 'situations'
        ? 'Situação'
        : v === 'readings'
          ? 'Leitura'
          : /^\d+$/.test(v)
            ? String(Number(v) + 1)
            : labels[v] || 'Outro dado da coleta',
    )
    .join(' · ')
    .replace(/ · (\d+)/g, ' $1');
};
export const changeValue = (field: string, value: any) => {
  if (value === null || value === undefined || value === '')
    return 'não informado';
  if (field === 'measuredOn' || field.endsWith('.calibration'))
    return localDate(value);
  const unit =
    /(^ibtug$|^clothesType$|\.(tbn|tbs|tg|directValue|readings\.\d+)$)/.test(
      field,
    )
      ? '°C'
      : field === 'mw'
        ? 'W'
        : /\.(minutes|interval|stabilizationMinutes)$/.test(field)
          ? 'min'
          : '';
  if (unit && heatNumber(value) != null)
    return (
      heatNumber(value)!.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) +
      ' ' +
      unit
    );
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (field.endsWith('activityId'))
    return HEAT_ACTIVITIES.find((v) => v.id === value)?.label || String(value);
  if (field.endsWith('clothing'))
    return HEAT_CLOTHING.find((v) => v.id === value)?.label || String(value);
  return (
    (
      {
        YES: 'Sim',
        NO: 'Não',
        UNKNOWN: 'A definir',
        CLOSED: 'Fechado',
        SIMPLE: 'Simplificado · Série de IBTGs',
        DIRECT: 'Simplificado · IBTG representativo',
        VARIABLE: 'Variações térmicas significativas',
        DETAILED: 'Detalhado',
        OPEN: 'A céu aberto',
        DAILY: 'Rotina diária',
        NON_ROUTINE: 'Eventual / não rotineira',
      } as Record<string, string>
    )[value] || String(value)
  );
};
export type Revisions = IndependentHeatSheet['revisions'];
export type Diff = [string, string, string];
export const collectors = (q: any) =>
  q?.heatCollectors?.map((p: { name: string }) => p.name).join(' · ') ||
  'Não informado';
const job = (j: { name: string; sector?: string }) =>
  [j.name, j.sector].filter(Boolean).join(' · ');
const bindings = (s: any): string[] =>
  [s?.riskDataId, ...(s?.quantity?.additionalRiskIds ?? [])].filter(Boolean);

type FrozenRow = { label: string; before: string; after: string };
const frozenRows = (rows: FrozenRow[]): Diff[] =>
  rows.map(({label, before, after}) => [label, before, after]);

// Never rerun today's engine to explain an earlier change.
function engineHistory(snapshot: any, old: any, current: any, action: string) {
  if (action !== 'CORRECTION') return null;
  const audit = snapshot.engineAudit;
  const from = old.heatMeasurementTimeline?.revision;
  const to = current.heatMeasurementTimeline?.revision;
  const before = audit?.fromEngine ?? old.heatResult?.version;
  const after = audit?.toEngine ?? current.heatResult?.version;
  if (!before || !after || before === after || !from || !to || from === to) return null;
  return {
    date: measurementLabel(current.measuredOn),
    heading: 'Rev. ' + from + ' → Rev. ' + to,
    versions: [['Motor de cálculo', before, after]] as Diff[],
    reason: audit?.engine?.reason ?? 'O motivo da mudança não foi registrado nesta revisão.',
    context: audit?.engine?.context,
    rows: frozenRows(audit?.engine?.rows ?? []),
    savedRows: audit?.savedRows ? frozenRows(audit.savedRows) : null,
  };
}

export function historyEvents(revisions: Revisions) {
  return revisions
    .map((entry, index) => {
      const s = entry.snapshot,
        prev = revisions[index - 1]?.snapshot;
      const q = historyQuantity(s, s.collectionRevision),
        old = historyQuantity(prev, s.collectionRevision);
      const groups = new Set<string>(),
        titles = new Set<string>(),
        details: string[] = [],
        changes: Diff[] = [];
      const mark = (group: string, title: string) => {
        groups.add(group);
        titles.add(title);
      };
      const collect = (title: string) => mark('Coleta', title);
      const link = (title: string) => mark('Vínculos e aplicações', title);
      const review = (title: string) => mark('Revisão profissional', title);
      const add = (label: string, b: string, a: string) => {
        if (b !== a) changes.push([label, b, a]);
      };
      const application: string[] = [], professional: string[] = [];
      if (s.draftSave || s.draftDiscarded) groups.add('Rascunhos');
      if (s.draftDiscarded) {
        const title = s.draftSlot === 'new' ? 'Rascunho de nova medição descartado' : 'Rascunho descartado';
        mark('Coleta', title);
        details.push('Revisão oficial e vínculos preservados.');
        return {entry, groups, application, professional, context:details, engine: undefined, preview: measurementLabel(q.measuredOn) + ' · Mantida',
          title, details, changes, compare: false, prior: undefined, current: undefined};
      }
      if (s.draftSave) {
        const draft = s.quantity.heatDrafts?.[s.draftSlot] ?? s.quantity;
        const baseline = prev?.quantity?.heatDrafts?.[s.draftSlot] ?? (s.draftSlot === 'new' ? {} : old);
        for (const c of heatMeasurementChanges(baseline, draft)) {
          if (c.field === 'heatAssessment.reviewed') continue;
          add(changeLabel(c.field), changeValue(c.field,c.before), changeValue(c.field,c.after));
        }
        mark('Coleta', 'Rascunho salvo');
        details.push('Sem criação de revisão oficial ou aplicação de resultados.', 'Execução · ' + collectors(draft));
        return {entry, groups, application, professional, context:details, engine: undefined, preview: measurementLabel(draft.measuredOn),
          title: 'Rascunho salvo', details, changes, compare: false, prior: undefined, current: undefined};
      }
      // The audit sequence includes drafts and links. Only the measurement timeline
      // identifies a transition to an official revision.
      const from = old.heatMeasurementTimeline?.revision;
      const to = q.heatMeasurementTimeline?.revision;
      const firstOfficial = to === 1 && s.collectionRevision == null && (
        (entry.action === 'CREATE' && entry.revision === 1 && !prev) ||
        (entry.action === 'CORRECTION' && (from === 0 || (from == null && old.draftOnly === true)))
      );
      const corrected = entry.action === 'CORRECTION' && Number.isInteger(from) &&
        from > 0 && Number.isInteger(to) && to > from;
      if (firstOfficial) {
        groups.add('Oficializações');
        groups.add('Coleta');
      }
      if (corrected) groups.add('Correções');
      if (s.collectionRevision != null) details.push(measurementLabel(q.measuredOn) + ' · Revisão de origem ' + s.collectionRevision);
      if (entry.action === 'NEW_MEASUREMENT') { groups.add('Novas medições'); collect('Nova medição'); }
      if (!prev) {
        collect(
          entry.action === 'CREATE'
            ? 'Criação da ficha'
            : 'Primeira versão disponível',
        );
        details.push(
          s.name,
          measurementLabel(q.measuredOn),
          'Execução · ' + collectors(q),
        );
      } else {
        if (prev.name !== s.name) {
          collect('Alteração do nome da ficha');
          add('Nome da ficha', prev.name, s.name);
        }
        if (collectors(old) !== collectors(q)) {
          collect('Alteração dos profissionais da coleta');
          add('Execução da coleta', collectors(old), collectors(q));
        }
      }
      const linkStart = details.length;
      const before = bindings(prev),
        after = bindings(s);
      const plus = after.filter((id) => !before.includes(id)).length,
        minus = before.filter((id) => !after.includes(id)).length;
      if (plus || minus) {
        if (prev) link('Alteração de vínculos');
        else groups.add('Vínculos e aplicações');
        details.push(
          'Vínculos incluídos · ' + plus + '  |  Removidos · ' + minus,
        );
      }
      if (s.adoptions?.length) {
        link('Aplicação dos resultados');
        details.push(
          s.adoptions.length === 1
            ? 'Resultado aplicado a 1 vínculo.'
            : 'Resultado aplicado a ' + s.adoptions.length + ' vínculos.',
        );
        for (const scope of s.adoptionScopes ?? []) {
          if (scope.intent) details.push(
            (scope.intent === 'CORRECTION' ? 'Correção sem mudança de vigência' : scope.intent === 'FIRST' ? 'Primeira aplicação' : 'Nova medição') +
            (scope.previousEndOn ? ' · Anterior até ' + localDate(scope.previousEndOn) : '') +
            (scope.effectiveFrom ? ' · Início em ' + localDate(scope.effectiveFrom) : '') +
            (scope.reason ? ' · ' + scope.reason : '')
          );
          if (scope.jobs?.length)
            details.push(
              'Cargos abrangidos · ' + scope.jobs.map(job).join(', '),
            );
          if (scope.excluded?.length)
            details.push(
              'Fora desta aplicação · ' + scope.excluded.map(job).join(', '),
            );
        }
      }
      if (s.withdrawn?.length) {
        link('Retirada da aplicação');
        details.push('Aplicações retiradas · ' + s.withdrawn.length);
      }
      for (const c of s.jobChanges ?? []) {
        link('Alteração dos cargos');
        details.push((c.include ? 'Inclusão · ' : 'Exclusão · ') + job(c.job));
      }
      for (const c of s.restored ?? []) {
        link('Transferência de cobertura');
        details.push('Cargo mantido por outro vínculo · ' + job(c.job));
      }
      if (
        !s.adoptions?.length &&
        JSON.stringify(q.adoptionDraft) !== JSON.stringify(old.adoptionDraft)
      ) {
        link(
          q.adoptionDraft
            ? 'Seleção de aplicação salva em rascunho'
            : 'Fim do rascunho de aplicação',
        );
        if (q.adoptionDraft)
          details.push(
            'Seleção para ' +
              q.adoptionDraft.items.length +
              (q.adoptionDraft.items.length === 1 ? ' vínculo' : ' vínculos') +
              ', sem aplicação aos cargos nesta versão.',
          );
      }
      application.push(...details.slice(linkStart));
      const reviewStart = details.length;
      for (const [label, a, b] of [
        ['Conclusão da NR-15', q.heatReviewAudit, old.heatReviewAudit],
        [
          'Revisão técnica · NR-9 e NHO 06',
          q.professionalReview?.audit,
          old.professionalReview?.audit,
        ],
      ]) {
        if (a?.reviewedAt !== b?.reviewedAt) {
          review('Revisão profissional');
          details.push(
            label +
              ' · ' +
              (a
                ? b
                  ? 'Nova confirmação'
                  : 'Confirmação'
                : 'Confirmação sem validade nesta versão'),
          );
        }
      }
      if (
        (q.professionalReview?.notes ?? '') !==
        (old.professionalReview?.notes ?? '')
      ) {
        review('Observações da revisão');
        add(
          'Observações do responsável técnico',
          old.professionalReview?.notes || '—',
          q.professionalReview?.notes || '—',
        );
      }
      professional.push(...details.slice(reviewStart));
      const contextStart = details.length;
      const timeline = q.heatMeasurementTimeline;
      const times = (timeline?.timeAdjustments ?? []).slice(
        old.heatMeasurementTimeline?.timeAdjustments?.length ?? 0,
      );
      for (const e of times) {
        collect('Ajuste de horários');
        details.push(
          (e.mode === 'MANUAL'
            ? 'Ajuste manual'
            : e.mode === 'BATCH'
              ? 'Ajuste coletivo'
              : 'Ajuste individual') +
            (e.confirmedAt
              ? ' · Confirmação no dispositivo em ' +
                new Date(e.confirmedAt).toLocaleString('pt-BR')
              : ''),
        );
        for (const c of e.changes) {
          const label = 'Situação ' + (c.index + 1);
          add(label + ' · Horário', c.before, c.after);
          if (c.reason) details.push(label + ' · ' + c.reason);
        }
      }
      const engine = engineHistory(s, old, q, entry.action);
      if (engine) collect('Mudança do motor de cálculo · ' + engine.heading);
      const start = changes.length;
      if (prev)
        for (const c of heatMeasurementChanges(old, q)) {
          if (/\.(id|version)$|^heatScenarioContext$/.test(c.field)) continue;
          if (c.field === 'heatAssessment.reviewed') {
            if (!groups.has('Revisão profissional'))
              review('Revisão profissional');
            add(
              'Conclusão da NR-15',
              c.before ? 'Adotada' : 'Sem adoção',
              c.after ? 'Adotada' : 'Sem adoção',
            );
            continue;
          }
          if (c.field === 'isAcclimatized' && q.heatAssessment) continue;
          const b = changeValue(c.field, c.before),
            a = changeValue(c.field, c.after);
          if (b === a) continue;
          if (entry.action !== 'NEW_MEASUREMENT') collect(corrected ? 'Correção da coleta' : 'Alterações da coleta');
          add(changeLabel(c.field), b, a);
        }
      if (entry.action !== 'NEW_MEASUREMENT' && !firstOfficial &&
          (s.adoptionScopes?.some((scope:any) => scope.intent === 'CORRECTION') ||
           (times.length && entry.action === 'CORRECTION' && !prev?.draftSave)))
        groups.add('Correções');
      const fields = changes
        .slice(start)
        .map(([label]) =>
          label.replace(
            /^Situação (\d+) · Leitura \d+.*/,
            'Leituras da situação $1',
          ),
        );
      const summary = [...new Set(fields)];
      const heading = firstOfficial
        ? 'Primeira oficialização da medição · Revisão 1'
        : corrected ? 'Correção da medição · Revisão ' + to : undefined;
      if (!titles.size && !heading) {
        mark(
          entry.action === 'LINK' ? 'Vínculos e aplicações' : 'Coleta',
          'Atualização da ficha',
        );
        details.push('Sem diferenças visíveis nos campos comparáveis.');
      }
      return {
        entry,
        groups,
        engine,
        preview: engine?.rows.length ? engine.rows.map(([label,b,a]) => label + ' · ' + b + ' → ' + a).slice(0,2).join(' · ') : summary.length
          ? summary.slice(0, 3).join(' · ') + (summary.length > 3 ? ' …' : '')
          : details[0] || changes[0]?.[0],
        title: heading ? heading + (s.adoptions?.length ? ' · Aplicação dos resultados' : '') : [...titles].join(' · '),
        details,
        application, professional,
        context: [...(heading ? [...titles] : []), ...details.slice(0,linkStart), ...details.slice(contextStart)],
        changes,
        compare: changes.length > start || times.length > 0,
        prior: old.heatResult,
        current: q.heatResult,
      };
    })
    .reverse();
}

export function historyRuns(events: ReturnType<typeof historyEvents>) {
  const runs: (typeof events)[] = [];
  for (const event of events) {
    const last = runs[runs.length - 1];
    if (event.entry.snapshot.draftSave && last?.[0].entry.snapshot.draftSave &&
        event.entry.snapshot.draftSlot === last[0].entry.snapshot.draftSlot)
      last.push(event);
    else runs.push([event]);
  }
  return runs;
}
