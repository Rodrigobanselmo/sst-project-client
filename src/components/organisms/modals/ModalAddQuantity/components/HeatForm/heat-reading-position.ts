export type HeatReadingPosition = {
  step: number;
  section: string;
  detail: string;
  expanded: boolean;
  label: string;
  top: number;
  disclosures: Map<string, boolean>;
};

function disclosures(root: HTMLElement) {
  const seen = new Map<string, number>();
  return Array.from(root.querySelectorAll('section details')).map((node) => {
    const title = node.querySelector('summary')?.textContent ?? '';
    const occurrence = seen.get(title) ?? 0;
    seen.set(title, occurrence + 1);
    return {
      key: title + ':' + occurrence,
      element: node as HTMLDetailsElement,
    };
  });
}

export function rememberHeatView(root: HTMLElement) {
  return {
    top: root.scrollTop,
    disclosures: new Map(
      disclosures(root).map(({ key, element }) => [key, element.open]),
    ),
  };
}

export function restoreHeatView(root: HTMLElement, saved: HeatReadingPosition) {
  for (const { key, element } of disclosures(root)) {
    const open = saved.disclosures.get(key);
    if (open !== undefined) element.open = open;
  }
  root.scrollTop = saved.top;
}

export function heatImpactLinks(fields: string[]) {
  const links = new Map<string, { step: number; id: string; label: string }>();
  const add = (step: number, id: string, label: string) =>
    links.set(id, { step, id, label });
  const has = (pattern: RegExp) => fields.some((field) => pattern.test(field));
  const readings = has(
    /^heatAssessment\.situations\.\d+\.(minutes|activityId|mode|directValue|readings|sensors|solar|samples|interval|variable)/,
  );
  const adjustment = has(/^heatAssessment\.(clothing|hood)$/);
  const scope = has(/^heatAssessment\.(environment|artificialSource|routine)$/);
  const preventive = has(
    /^heatAssessment\.(acclimatization|measurementUncertainty|uncertaintySource)$/,
  );
  const routine = fields.includes('heatAssessment.routine');
  if (has(/^(measuredOn|heatAssessment\.(instrument|calibration))$/))
    add(1, 'equipment', '2.1 Certificado e data da coleta');
  if (
    readings ||
    has(
      /^heatAssessment\.situations\.\d+\.(time|endTime|nextDay|stabilizationMinutes|declared)$/,
    )
  )
    add(1, 'procedure', '2.4 Conferência técnica');
  if (readings || adjustment) add(2, 'calculation', '3.1 Memória de cálculo');
  if (
    readings ||
    adjustment ||
    scope ||
    has(/^heatAssessment\.situations\.\d+\.(task|location)$/)
  )
    add(2, 'nr15', '3.2 NR-15');
  if (readings || adjustment || preventive) add(2, 'nr9', '3.3 NR-9');
  if (readings || adjustment || preventive || routine)
    add(2, 'nho06', '3.4 NHO 06');
  if (readings || adjustment || preventive || scope)
    add(2, 'comparison', '3.5 Comparação dos critérios');
  if (
    has(
      /^(measuredOn|heatBindingIds|heatJobEdits|heatAdoptions|heatWithdrawals)(\.|$)/,
    )
  )
    add(3, 'binding', '4.3 Vínculos e abrangência');
  return [...links.values()];
}
