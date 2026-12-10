import palette from 'configs/theme/palette';
import { CharacterizationBrowseResultModel } from '@v2/models/security/models/characterization/characterization-browse-result.model';

const STAGE_TONE_COLOR = {
  gray: palette.graph.gray,
  blue: palette.graph.blue,
  yellow: palette.graph.yellow,
  red: palette.graph.red,
  orange: palette.graph.orange,
  green: palette.graph.green,
} as const;

export const RISKS_WITHOUT_OFFICES_MESSAGE =
  'Há fatores de risco sem cargo efetivamente abrangido.';

const TECHNICAL_PENDENCIES = [
  { field: 'hasDescription', label: 'Descrição', participle: 'preenchida' },
  {
    field: 'hasProcesses',
    label: 'Processos de Trabalho',
    participle: 'preenchidos',
  },
  {
    field: 'hasConsiderations',
    label: 'Considerações',
    participle: 'preenchidas',
  },
] as const;

const WAIVED_FIELD = {
  hasDescription: 'DESCRIPTION',
  hasProcesses: 'PROCESSES',
  hasConsiderations: 'CONSIDERATIONS',
} as const;

function technicalPendencyMessage(
  row: Pick<
    CharacterizationBrowseResultModel,
    'hasDescription' | 'hasProcesses' | 'hasConsiderations'
  > &
    Partial<Pick<CharacterizationBrowseResultModel, 'waivedTargets'>>,
): string | undefined {
  const waived = new Set(row.waivedTargets ?? []);
  const missing = TECHNICAL_PENDENCIES.filter(
    (item) => row[item.field] === false && !waived.has(WAIVED_FIELD[item.field]),
  );
  if (missing.length === 0) return undefined;
  if (missing.length === 1) {
    return `Pendência essencial: ${missing[0].label} não ${missing[0].participle}.`;
  }
  const labels = missing.map((item) => item.label);
  const listed =
    labels.length === 2
      ? `${labels[0]} e ${labels[1]}`
      : `${labels.slice(0, -1).join(', ')} e ${labels[labels.length - 1]}`;
  return `Pendências essenciais: ${listed} não preenchidos.`;
}

export function characterizationStagePresentation(
  row: Pick<
    CharacterizationBrowseResultModel,
    | 'stage'
    | 'stageSource'
    | 'automaticStage'
    | 'essentialPendencies'
    | 'risksWithoutEffectiveOffices'
    | 'hasDescription'
    | 'hasProcesses'
    | 'hasConsiderations'
  > &
    Partial<
      Pick<
        CharacterizationBrowseResultModel,
        | 'developmentWaiverCaveat'
        | 'waivedPendencyLabels'
        | 'waivedTargets'
        | 'activeDevelopmentWaiverCount'
        | 'openPendencyCount'
      >
    >,
) {
  const automaticStage =
    row.stageSource !== 'MANUAL' ? row.automaticStage : undefined;
  const label = automaticStage ? automaticStage.label : row.stage?.name || '-';
  const color = automaticStage
    ? STAGE_TONE_COLOR[automaticStage.tone]
    : row.stage?.color;
  const notes = [
    automaticStage
      ? `Etapa automática: ${label}`
      : `Etapa personalizada: ${label}`,
  ];
  const pendingAnalysis = automaticStage?.key === 'ANALISE_COM_PENDENCIAS';
  const officesWaived = (row.waivedTargets ?? []).includes('EFFECTIVE_OFFICES');
  const missingOffices =
    pendingAnalysis &&
    row.essentialPendencies.includes('OCCUPATIONAL_COVERAGE') &&
    !officesWaived;

  if (pendingAnalysis) {
    const technical = technicalPendencyMessage(row);
    if (technical) notes.push(technical);
    if (missingOffices) {
      notes.push('Pendência essencial: nenhum cargo efetivamente abrangido.');
    }
  }
  if (row.risksWithoutEffectiveOffices && !missingOffices) {
    notes.push(RISKS_WITHOUT_OFFICES_MESSAGE);
  }
  const waivedLabels = row.waivedPendencyLabels ?? [];
  if (automaticStage && waivedLabels.length) {
    notes.push(`Pendências dispensadas: ${waivedLabels.join('; ')}.`);
    if ((row.waivedTargets ?? []).includes('DIRECT_RISK_REGISTRATION')) {
      notes.push(
        'A dispensa do cadastramento direto não declara inexistência de riscos ocupacionais. Ela registra a decisão técnica de não cadastrar fatores de risco nesta origem.',
      );
    }
    if (automaticStage.key === 'ANALISE_CONCLUIDA') {
      notes.push(
        'Conclusão mediante dispensa. A ressalva não altera o risco, as medidas de prevenção nem as obrigações legais.',
      );
    }
  }
  if (!automaticStage && (row.activeDevelopmentWaiverCount ?? 0) > 0) {
    notes.push(
      'Dispensas vigentes permanecem armazenadas e só voltam a influenciar a classificação quando a etapa automática for selecionada.',
    );
  }

  const showCaveat = !!(automaticStage && row.developmentWaiverCaveat);
  const openPendencyCount = row.openPendencyCount ?? 0;

  return {
    label,
    color,
    tooltip: notes.join(' '),
    showCaveat,
    caveatLabels: showCaveat ? waivedLabels : [],
    showOpenPendencies: openPendencyCount > 0,
    openPendencyCount,
  };
}

export function gseStagePresentation(row: {
  stage?: { name?: string | null; color?: string | null } | null;
  stageSource?: 'MANUAL' | 'AUTOMATIC';
  automaticStage?: {
    key: string;
    label: string;
    tone: keyof typeof STAGE_TONE_COLOR;
  } | null;
  developmentStage?: {
    key: string;
    label: string;
    tone: keyof typeof STAGE_TONE_COLOR;
  } | null;
  essentialPendencies?: Array<'TECHNICAL_CONTENT' | 'OCCUPATIONAL_COVERAGE'>;
  risksWithoutEffectiveOffices?: boolean;
  hasDescription?: boolean;
  developmentWaiverCaveat?: boolean;
  waivedPendencyLabels?: string[];
  waivedTargets?: string[];
  activeDevelopmentWaiverCount?: number;
  openPendencyCount?: number;
}) {
  const automaticStage = row.automaticStage ?? row.developmentStage;
  if (!automaticStage && row.stageSource !== 'MANUAL') {
    return {
      label: '-',
      color: undefined as string | undefined,
      tooltip: '',
      showCaveat: false,
      caveatLabels: [] as string[],
      showOpenPendencies: false,
      openPendencyCount: 0,
    };
  }
  return characterizationStagePresentation({
    stage: row.stage?.name
      ? { name: row.stage.name, color: row.stage.color ?? undefined }
      : undefined,
    stageSource: row.stageSource ?? 'AUTOMATIC',
    automaticStage: automaticStage ?? undefined,
    essentialPendencies: row.essentialPendencies ?? [],
    risksWithoutEffectiveOffices: row.risksWithoutEffectiveOffices === true,
    hasDescription: row.hasDescription === true,
    hasProcesses: true,
    hasConsiderations: true,
    developmentWaiverCaveat: row.developmentWaiverCaveat,
    waivedPendencyLabels: row.waivedPendencyLabels,
    waivedTargets: row.waivedTargets,
    activeDevelopmentWaiverCount: row.activeDevelopmentWaiverCount,
    openPendencyCount: row.openPendencyCount,
  });
}

export function developmentOpenPendencyTooltip(count: number) {
  const intro =
    count === 1
      ? 'Esta etapa possui 1 pendência não resolvida.'
      : `Esta etapa possui ${count} pendências não resolvidas.`;
  return {
    intro,
    action: 'Clique para consultar as pendências.',
  };
}

export function developmentWaiverCaveatTooltip(labels: string[]) {
  return {
    intro: 'Esta etapa possui pendências dispensadas.',
    items: labels.map((label) => label.replace(/\.+$/, '')),
    action: 'Clique para consultar as dispensas.',
  };
}
