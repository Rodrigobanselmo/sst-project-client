import type { Annex13Substep } from 'components/organisms/modals/ModalAddActivity/components/annex13-substeps';
export const ANNEX11_ASSESSMENT_STEPS = [
  { label: 'Caracterização e exposição' },
  { label: 'Fundamentação' },
  { label: 'Revisão final' },
] as const;
/** Navigation states are consultative; they introduce no new technical requirements. */
export function annex11AssessmentSections(
  status: string | undefined,
  _accepted: boolean,
  editing: boolean,
  criteria?: { complete: boolean; dirty: boolean },
): Annex13Substep[][] {
  const confirmed =
    !editing && ['DECLARED', 'DEMONSTRATED'].includes(status || '');
  const sections: Annex13Substep[][] = [
    [
      {
        id: 'characterization',
        title: 'Caracterização existente',
        state: 'info',
        help: 'Consulte a descrição, os processos e os controles existentes. Esta consulta não cria requisitos nem altera a avaliação.',
      },
    ],
    [
      {
        id: 'quantitative',
        title: 'Enquadramento quantitativo',
        state: 'info',
        help: 'Confira os resultados e a fundamentação da avaliação salva. As medições continuam no campo Quantitativo.',
      },
      {
        id: 'neutralization',
        title: 'Neutralização por EPI',
        state: confirmed
          ? 'complete'
          : ['PENDING', 'REVIEW'].includes(status || '') || editing
            ? 'pending'
            : 'info',
        help: 'Avalie a neutralização por checklist declaratório ou registro de evidências, preservando os critérios próprios do Anexo 11.',
      },
      {
        id: 'basis',
        title: 'Base técnica e legal',
        state: 'info',
        help: 'Consulte os requisitos aplicáveis, as fontes e a rastreabilidade das revisões.',
      },
    ],
    [
      {
        id: 'result',
        title: 'Resultado e fundamentação',
        state: 'info',
        help: 'Confira a conclusão atual e os cargos abrangidos. A confirmação da neutralização é feita na própria etapa de neutralização por EPI.',
      },
    ],
  ];
  if (criteria)
    sections[1].splice(1, 0, {
      id: 'identification',
      title: 'Critérios específicos do agente',
      state: criteria.complete && !criteria.dirty ? 'complete' : 'pending',
      help: 'Preserve a identificação, o método e a correspondência próprios do agente. Salve as alterações específicas antes de confirmar neutralização.',
    });
  return sections;
}
export function nextAnnex11AssessmentLocation(
  step: number,
  active: string,
  direction: -1 | 1,
  criteria = false,
) {
  const ids = [
    ['characterization'],
    [
      'quantitative',
      ...(criteria ? ['identification'] : []),
      'neutralization',
      'basis',
    ],
    ['result'],
  ];
  const index = ids[step].indexOf(active);
  if (direction === 1 && index < ids[step].length - 1)
    return { step, active: ids[step][index + 1] };
  if (direction === -1 && index > 0)
    return { step, active: ids[step][index - 1] };
  const next = Math.max(0, Math.min(2, step + direction));
  if (next === step) return { step, active: ids[step][Math.max(0, index)] };
  return {
    step: next,
    active: direction === 1 ? ids[next][0] : ids[next][ids[next].length - 1],
  };
}

/** After a server-confirmed write, preserve content for consultation without reusing professional acceptance. */
export function annex11SavedNeutralization(previous: any, response: any) {
  const proof = response.proof || previous;
  return {
    mode: proof.mode,
    kind: proof.kind,
    epiIds: proof.epiIds || [],
    declarations: proof.declarations || {},
    evidence: proof.evidence || {},
    basis: proof.basis || '',
    reviewDate: proof.reviewDate || '',
    validUntil: proof.validUntil || '',
    accepted: false,
  };
}

/** Consultation changes visibility only; it does not discard an edited proof. */
export function annex11NeutralizationDirty(initial: unknown, draft: unknown): boolean {
  return !!initial && !!draft && JSON.stringify(initial) !== JSON.stringify(draft);
}
