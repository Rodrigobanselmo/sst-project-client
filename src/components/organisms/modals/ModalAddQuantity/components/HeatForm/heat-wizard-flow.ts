import { heatMeasurementChanges } from 'core/utils/heat-measurement-history';
import {
  calculateHeat,
  heatNumber,
  heatCount,
  HeatAssessment,
} from 'core/utils/heat-assessment';
import type { Annex13Substep } from '../../../ModalAddActivity/components/annex13-substeps';

export const HEAT_WIZARD_STEPS = [
  { label: 'Coleta' },
  { label: 'Contexto técnico' },
  { label: 'Resultados' },
  { label: 'Revisão' },
] as const;
export function heatFieldTarget(field: string): {
  step: number;
  section: string;
} {
  if (field.startsWith('situations.'))
    return {
      step: 0,
      section: /\.(minutes|location)$/.test(field)
        ? 'planning'
        : /\.(task|activityId)$/.test(field)
          ? 'activities'
          : 'readings',
    };
  if (field === 'situations') return { step: 0, section: 'planning' };
  if (['instrument', 'calibration'].includes(field))
    return { step: 1, section: 'equipment' };
  if (['clothing', 'hood', 'acclimatization'].includes(field))
    return { step: 1, section: 'clothing' };
  if (['representative', 'stabilized'].includes(field))
    return { step: 1, section: 'procedure' };
  if (['measuredOn', 'selectionReason'].includes(field))
    return { step: 0, section: 'identification' };
  return { step: 1, section: 'environment' };
}
export function heatPlanning(rows: HeatAssessment['situations']) {
  const times = rows.map((s) => heatNumber(s.minutes));
  const total = times.reduce<number>((sum, v) => sum + (v ?? 0), 0);
  const gap = 60 - total;
  const invalid = times.findIndex((v) => v === null || v <= 0 || v > 60);
  const missing = rows.findIndex((s) => !s.location.trim());
  const format = (n: number) =>
    n.toLocaleString('pt-BR', { maximumFractionDigits: 8 });
  const issue =
    invalid >= 0
      ? 'Informe uma permanência maior que zero e de até 60 min na situação ' +
        (invalid + 1) +
        '.'
      : Math.abs(gap) > 1e-7
        ? gap > 0
          ? 'Faltam ' + format(gap) + ' min.'
          : 'Excesso de ' + format(-gap) + ' min.'
        : missing >= 0
          ? 'Informe o local da situação ' + (missing + 1) + '.'
          : '';
  const suggestion = (index: number) => {
    if (
      rows.length < 2 ||
      times.some((v, k) => k !== index && (v === null || v <= 0 || v > 60))
    )
      return '';
    const remaining = gap + (times[index] ?? 0);
    return remaining > 1e-7 && remaining <= 60 && Math.abs(gap) > 1e-7
      ? format(remaining)
      : '';
  };
  return { issue, suggestion };
}

export function heatNavigationIssues(
  sections: Annex13Substep[][],
  result: ReturnType<typeof calculateHeat> | null,
  assessment?: HeatAssessment,
) {
  return sections.slice(0, 2).flatMap((items, step) =>
    items.flatMap((item, index) => {
      if (item.state !== 'pending') return [];
      const reasons = (result?.missing || [])
        .filter(issue => heatFieldTarget(issue.field).section === item.id)
        .map(issue => issue.message);
      if (item.id === 'environment') reasons.push(...(result?.nr15.scopeMissing || []));
      if (item.id === 'clothing' && assessment?.acclimatization === 'UNKNOWN')
        reasons.push('Informe a aclimatização para a comparação preventiva.');
      if (!reasons.length && item.statusLabel) reasons.push(item.statusLabel);
      return [{
        step, index, id: item.id, title: item.title,
        reasons: [...new Set(reasons)],
        key: JSON.stringify([item.id, ...reasons.sort()]),
      }];
    }),
  );
}

export function heatWarningsBefore(
  issues: ReturnType<typeof heatNavigationIssues>,
  acknowledged: Set<string>,
  from: number, to: number, destinationStep: number, destinationIndex: number,
  readOnly: boolean,
) {
  if (readOnly || to <= from) return [];
  return issues.filter(issue =>
    (issue.step < destinationStep ||
      (issue.step === destinationStep && issue.index < destinationIndex)) &&
    !acknowledged.has(issue.key));
}

export function heatWizardSections(
  assessment?: HeatAssessment,
  sheetName?: string,
  dateValid = true,
  { hasBinding = false, hasDate = false, historyViewed = false, reviewPending = false } = {},
): Annex13Substep[][] {
  const result = assessment ? calculateHeat(assessment) : null;
  const planIssue = assessment && heatPlanning(assessment.situations).issue;
  const pending = (id: string) =>
    !!result?.missing.some(
      (item) => heatFieldTarget(item.field).section === id,
    ) ||
    (id === 'environment' && !!result?.nr15.scopeMissing.length);
  const readingIssue = result?.missing.find(
    (item) => heatFieldTarget(item.field).section === 'readings',
  )?.message;
  const readingLabel = assessment?.situations.length === 1
    ? readingIssue?.replace(/^Situação 1: /, '')
    : readingIssue;
  const identified = !!sheetName?.trim() && dateValid;
  const ready =
    !!result && identified && result.valid && !result.nr15.scopeMissing.length;
  const reviewed =
    !!assessment?.reviewed &&
    identified &&
    (result?.nr15.outOfScope || (ready && hasDate));
  const calculated = (
    available: boolean,
    partial = false,
  ): Pick<Annex13Substep, 'state' | 'statusLabel'> =>
    available
      ? { state: 'complete', statusLabel: 'Disponível' }
      : {
          state: 'info',
          statusLabel: partial ? 'Resultado preliminar' : assessment ? 'Aguardando dados' : 'Consulta',
        };
  const compared = (band?: string) =>
    !!band && !['INCONCLUSIVE', 'ACCLIMATIZATION_REQUIRED'].includes(band);
  const section = (
    id: string,
    title: string,
    help: string,
  ): Annex13Substep => ({
    id,
    title,
    help,
    state: assessment ? (pending(id) ? 'pending' : 'complete') : 'info',
    statusLabel: assessment
      ? pending(id)
        ? id === 'readings' && readingLabel
          ? readingLabel
          : 'Necessário para concluir'
        : 'Preenchido'
      : 'Resultado anterior — consulta',
  });
  return [
    [
      {
        id: 'identification',
        title: 'Identificação da ficha',
        state: !assessment ? 'info' : identified ? 'complete' : 'pending',
        statusLabel: !assessment
          ? 'Resultado anterior — consulta'
          : identified
            ? 'Preenchido'
            : !sheetName?.trim()
              ? 'Informe o nome da ficha'
              : 'Verifique a data da coleta',
        help: 'Você pode salvar a ficha sem vínculo e vincular a ficha depois.',
      },
      {
        ...section(
          'planning',
          'Planejamento da coleta',
          'Distribua os 60 minutos consecutivos mais desfavoráveis entre as situações térmicas.',
        ),
        ...(assessment
          ? {
              state: planIssue ? ('pending' as const) : ('complete' as const),
              statusLabel: planIssue || 'Preenchido',
            }
          : {}),
      },
      section(
        'readings',
        'Estabilização e medições',
        'Indique como avaliou cada situação. A visualização resumida preserva as leituras originais.',
      ),
      section(
        'activities',
        'Atividades e taxas metabólicas',
        'Para cada situação, indique a atividade observada, a atividade análoga e o tempo de permanência.',
      ),
    ],
    [
      section(
        'equipment',
        'Equipamento e calibração',
        'Identifique o medidor e o certificado de calibração.',
      ),
      section(
        'environment',
        'Condições do ambiente',
        'Informe as condições observadas durante a coleta.',
      ),
      {
        ...section(
          'clothing',
          'Vestimenta e aclimatização',
          'Selecione a vestimenta usada durante a exposição.',
        ),
        state:
          assessment && assessment.acclimatization === 'UNKNOWN'
            ? 'pending'
            : section('clothing', '', '').state,
        statusLabel:
          assessment?.acclimatization === 'UNKNOWN'
            ? 'Necessário para comparação preventiva'
            : section('clothing', '', '').statusLabel,
      },
      section(
        'procedure',
        'Conferência técnica da coleta',
        'O resumo mostra o que foi verificado na coleta. Confira abaixo as duas declarações do avaliador.',
      ),
    ],
    [
      {
        id: 'calculation',
        title: 'Memória de cálculo',
        ...calculated(ready && result?.value != null && result.metabolism != null, result?.raw != null || result?.metabolism != null),
        help: '',
      },
      {
        id: 'nr15',
        title: 'Resultado NR-15',
        ...calculated(
          !!result &&
            (result.nr15.outOfScope ||
              (result.valid &&
                !result.nr15.scopeMissing.length &&
                !!result.nr15.relation)),
        ),
        help: 'Critério legal do Anexo 3 da NR-15.',
      },
      {
        id: 'nr9',
        title: 'Resultado preventivo NR-9',
        ...calculated(compared(result?.nr9.band)),
        help: '',
      },
      {
        id: 'nho06',
        title: 'Resultado NHO 06',
        ...calculated(compared(result?.nho06.band)),
        help: 'NHO 06, 3ª edição. Confira o teto de cada situação térmica.',
      },
    ],
    [
      {
        id: 'pending',
        title: 'Pendências da ficha',
        state: !result ? 'info' : ready ? 'complete' : 'pending',
        statusLabel: !result
          ? 'Consulta'
          : ready
            ? 'Sem pendências'
            : 'Não impede salvar',
        help: 'Selecione uma pendência para ir ao campo correspondente.',
      },
      {
        id: 'consent',
        title: 'Revisão profissional',
        state: reviewed ? 'complete' : 'optional',
        statusLabel: reviewed && reviewPending ? 'Marcada para salvar' : reviewed ? 'Revisão adotada' : 'Aguardando confirmação',
        help: '',
      },
      {
        id: 'binding',
        title: 'Vínculos da coleta',
        state: hasBinding ? 'complete' : 'optional',
        statusLabel: hasBinding ? 'Vinculada' : 'Opcional',
        help: 'Vincular a ficha não transfere o resultado para a avaliação de risco.',
      },
      {
        id: 'summary',
        title: 'Conferência final',
        state: reviewed && reviewPending ? 'pending' : reviewed ? 'complete' : 'info',
        statusLabel: reviewed && reviewPending ? 'Falta salvar a revisão' : reviewed ? 'Revisão confirmada' : 'Informativo',
        help: '',
      },
      {
        id: 'history',
        title: 'Histórico e correções',
        state: historyViewed ? 'complete' : 'info',
        statusLabel: historyViewed ? 'Consultado' : 'Informativo',
        help: '',
      },
    ],
  ];
}
export function heatStepCompletion(sections: Annex13Substep[][]) {
  return sections.map((items) => {
    const summary = items.find((item) => item.id === 'summary');
    return summary
      ? summary.state === 'complete' &&
          !items.some((item) => item.state === 'pending')
      : items.every((item) => item.state === 'complete');
  });
}
export function heatDraftAssessment(assessment: HeatAssessment) {
  return { ...assessment, reviewed: false };
}

/** A regular save cannot grant review to new or modified measurements. */
export function heatAssessmentForSave(
  assessment: HeatAssessment,
  previous: any,
  measurement: any,
) {
  if (!previous?.heatReviewAudit || !previous.heatAssessment?.reviewed)
    return heatDraftAssessment(assessment);
  const candidate = { ...assessment, reviewed: true };
  const changes = heatMeasurementChanges(previous, {
    ...measurement,
    heatAssessment: candidate,
  });
  return changes.length ? heatDraftAssessment(assessment) : candidate;
}


// A change to the thermal readings alone does not change the exposure window.
export function reconcileHeatChecks(previous: HeatAssessment, next: HeatAssessment): HeatAssessment {
  const window = (a: HeatAssessment) => a.situations.map(s => [
    s.id, s.location, s.minutes, s.time, !!s.nextDay, s.endTime, s.interval ?? 1, heatCount(s),
  ]);
  const readings = (a: HeatAssessment) => a.situations.map(s => [
    s.mode, s.declared, s.variableConfirmed, s.directValue, s.samples, s.sensors,
    s.readings, s.solar, s.stabilizationMinutes, s.periodRationale,
  ]);
  const tasks = (a: HeatAssessment) => a.situations.map(s => [s.task, s.activityId]);
  const changed = (project: (a: HeatAssessment) => unknown) =>
    JSON.stringify(project(previous)) !== JSON.stringify(project(next));
  const periodChanged = changed(window);
  return {
    ...next,
    stabilized: next.stabilized && !periodChanged && !changed(readings) &&
      previous.instrument === next.instrument && previous.calibration === next.calibration,
    representative: next.representative && !periodChanged && !changed(tasks),
  };
}
