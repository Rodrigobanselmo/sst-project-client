import { calculateHeat, HeatAssessment } from 'core/utils/heat-assessment';
import { reviewNotices } from './heat-review';
import { heatFieldTarget, heatPlanning } from './heat-wizard-flow';

export function procedureSummary(
  a: HeatAssessment,
  result: ReturnType<typeof calculateHeat>,
  collection?: string,
) {
  const issue = (section: string) =>
    result.missing.find((m) => heatFieldTarget(m.field).section === section)
      ?.message;
  const plan = heatPlanning(a.situations).issue || issue('planning');
  const readings = a.situations.map((s, i) => {
    const failure = result.missing.find(
      (m) =>
        m.field.startsWith('situations.' + i + '.') &&
        heatFieldTarget(m.field).section === 'readings',
    );
    const method =
      s.mode === 'VARIABLE'
        ? 'Variações térmicas'
        : s.mode === 'DETAILED'
          ? 'Sensores'
          : s.mode === 'DIRECT'
            ? 'IBUTG do equipamento'
            : 'Leituras de IBUTG';
    const status =
      s.mode === 'VARIABLE'
        ? s.variableConfirmed
          ? 'Série confirmada pelo avaliador'
          : 'Série a confirmar'
        : s.mode === 'DETAILED'
          ? 'Estabilização verificada nas leituras'
          : s.declared
            ? 'Estabilização declarada em campo'
            : 'Leituras preenchidas';
    return (
      'Situação ' +
      (i + 1) +
      ' · ' +
      method +
      ' — ' +
      (failure?.message.replace(/^Situação \d+: /, '') || status)
    );
  });
  const { calibration, calibrationInfo, attention } = reviewNotices(a, result, collection);
  const environment = [a.environment, a.artificialSource, a.routine].includes(
    'UNKNOWN',
  )
    ? 'Há condições a definir'
    : a.environment === 'OPEN' && a.artificialSource === 'NO'
      ? 'A céu aberto sem fonte artificial · conferir abrangência da NR-15'
      : a.routine === 'NON_ROUTINE'
        ? 'Exposição sem rotina diária · conferir representatividade'
        : '';
  const clothing =
    issue('clothing') ||
    (a.acclimatization === 'UNKNOWN'
      ? 'Aclimatização a definir'
      : a.routine === 'NON_ROUTINE' && a.acclimatization === 'YES'
        ? 'Confira a aclimatização para exposição sem rotina diária'
        : result.nr9.clothingPending
          ? 'Ajuste da vestimenta requer análise específica'
          : result.nr15.reviewPending
            ? 'Revise o ajuste da vestimenta'
            : '');
  const rows = [
    {
      label: '1.2 Planejamento da coleta',
      field: 'situations',
      alert: !!plan,
      details: [plan || '60 de 60 min'],
    },
    {
      label: '1.3 Estabilização e medições',
      field: 'situations.0.readings',
      alert: !!issue('readings') || !readings.length,
      details: readings.length ? readings : ['Sem situações térmicas'],
    },
    {
      label: '1.4 Atividades e taxas metabólicas',
      field: 'situations.0.task',
      alert: !!issue('activities'),
      details: [issue('activities') || 'Preenchidas'],
    },
    {
      label: '2.1 Equipamento e calibração',
      field: 'instrument',
      alert: !!issue('equipment') || calibration.status === 'warning',
      informational: !issue('equipment') && !!calibrationInfo,
      details: [
        issue('equipment') ||
          (calibration.status === 'success'
            ? 'Datas compatíveis'
            : calibration.status === 'warning'
              ? 'Datas incompatíveis · ' + calibration.message
              : calibrationInfo || calibration.message),
      ],
    },
    {
      label: '2.2 Condições do ambiente',
      field: 'environment',
      alert: !!environment,
      details: [environment || 'Preenchidas'],
    },
    {
      label: '2.3 Vestimenta e aclimatização',
      field: 'clothing',
      alert: !!clothing,
      details: [clothing || 'Preenchidas'],
    },
  ];
  const pending = Number(!a.stabilized) + Number(!a.representative);
  return {
    rows,
    heading: [
      rows.length + ' itens verificados',
      attention,
      pending === 1
        ? '1 confirmação pendente'
        : pending === 0
          ? '2 confirmações concluídas'
          : '2 confirmações pendentes',
    ].join(' · '),
  };
}
