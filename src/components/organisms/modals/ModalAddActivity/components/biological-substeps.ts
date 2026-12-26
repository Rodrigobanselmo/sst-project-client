import {
  biologicalPreview,
  biologicalEffectiveHypothesis,
  biologicalReviewAccepted,
  biologicalCodes,
  biologicalEpiEvidence,
  biologicalNeutralizationSignature,
  biologicalProfessionalDiverges,
} from 'core/utils/biological-annex14';
import { Annex13Substep } from './annex13-substeps';
export function biologicalSubsteps(
  risk: any,
  row: any,
  value: any,
  dirty: boolean,
): Annex13Substep[][] {
  const c = value.biologicalConditions;
  const selected = (value.activities || []).filter(
    (a: any) =>
      a.activityType === 'INSALUBRIDADE' &&
      biologicalCodes(risk).includes(a.normativeCode),
  );
  const result = biologicalPreview(risk, {
    ...row,
    exposure: value.biologicalExposure,
    activities: value,
  });
  const resolved = ['CHARACTERIZED', 'NOT_CHARACTERIZED'].includes(
    result.status,
  );
  const factsReady =
    selected.length > 0 &&
    selected.every((a: any) => {
      const o = c?.operations?.find((o: any) => o.code === a.normativeCode);
      if (!o) return false;
      if (
        result.operations.find((o) => o.code === biologicalEffectiveHypothesis(a.normativeCode,c,risk)?.code)?.status ===
        'NOT_CHARACTERIZED'
      )
        return true;
      if (!['YES', 'NO'].includes(o.contactConfirmed)) return false;
      if (
        c.version === 1 &&
        !['activityConfirmed', 'settingConfirmed'].every((k) =>
          ['YES', 'NO'].includes(o[k]),
        )
      )
        return false;
      if (!o.neutralization || o.neutralization === 'CLAIMED') return false;
      if (
        o.neutralization === 'ESTABLISHED' &&
        (!biologicalEpiEvidence(row).eligible ||
          o.neutralizationEpiSignature !==
            biologicalNeutralizationSignature(row, o) ||
          !o.neutralizationBasis?.trim())
      )
        return false;
      if (['NR15_14_04', 'NR15_14_SANITARY_448_II'].includes(o.code) && !o.kind)
        return false;
      if (o.kind === 'SANITARY')
        return (
          [
            'cleaningConfirmed',
            'wasteCollectionConfirmed',
            'publicCollective',
            'largeCirculation',
          ].every((k) => ['YES', 'NO'].includes(o[k])) &&
          (o.circulationBasisSource !== 'CUSTOM' ||
            !!o.circulationBasis?.trim())
        );
      return (
        (biologicalEffectiveHypothesis(o.code,c,risk)?.code === 'NR15_14_01' && risk.grauInsalubridade === 'MAX') ||
        ['YES', 'NO'].includes(o.specificConfirmed)
      );
    });
  const sanitary = c?.operations?.some(
    (o: any) =>
      selected.some((a: any) => a.normativeCode === o.code) &&
      o.kind === 'SANITARY',
  );
  const criterionReady =
    c?.conclusionMode &&
    ['HP', 'HI', 'O'].includes(value.biologicalExposure) &&
    selected.every((a: any) =>
      ['CONTINUOUS', 'INTERMITTENT', 'EVENTUAL'].includes(
        c.operations?.find((o: any) => o.code === a.normativeCode)?.routine,
      ),
    ) &&
    (!sanitary ||
      (c.conclusionMode === 'PROFESSIONAL'
        ? c.professionalSanitaryInterpretation
        : c.interpretation)) &&
    (c.conclusionMode !== 'PROFESSIONAL' ||
      (c.professionalResult &&
        c.professionalBasis?.trim() &&
        c.professionalConclusion?.trim() &&
        (!biologicalProfessionalDiverges(
          risk,
          { ...row, exposure: value.biologicalExposure, activities: value },
          c.professionalResult,
        ) ||
          c.professionalDivergenceBasis?.trim())));
  const done = (v: unknown): 'complete' | 'pending' =>
    v ? 'complete' : 'pending';
  return [
    [
      {
        id: 'activity',
        title: 'Descrever atividade',
        state: done(
          value.realActivity?.trim() && value.realActivity.length <= 8000,
        ),
        help: 'Descreva o trabalho observado.',
      },
      {
        id: 'suggestion',
        title: 'Apoio da IA',
        state: 'optional',
        help: 'Recurso opcional. Revise e use ou ignore a sugestão gerada.',
      },
    ],
    [
      {
        id: 'selection',
        title: 'Selecionar hipótese',
        state: done(selected.length),
        help: 'Relacione a atividade à hipótese do Anexo 14.',
      },
      {
        id: 'hypothesis-ai',
        title: 'Apoio da IA à hipótese',
        state: 'optional',
        help: 'Gere uma sugestão e depois revise, adicione à seleção ou ignore.',
      },
      {
        id: 'references',
        title: 'Consultar referências',
        state: 'complete',
        statusLabel: 'Disponível — consulta opcional',
        help: 'Consulta opcional das hipóteses selecionadas.',
      },
    ],
    [
      {
        id: 'exposure',
        title: 'Apoio à análise (opcional)',
        state: 'info',
        help: 'Dados disponíveis da caracterização. Disponibilidade não representa confirmação de contato ou neutralização.',
      },
      {
        id: 'conditions',
        title: 'Contato e controles',
        state: done(factsReady),
        help: 'Confira contato, condições específicas e avaliação de eliminação ou neutralização. As regras do Anexo 14 permanecem aplicáveis.',
      },
      {
        id: 'criterion',
        title: 'Frequência e critério',
        state: done(criterionReady),
        help: 'Revise habitualidade, critério e, quando aplicável, interpretação dos sanitários e posicionamento próprio.',
      },
      {
        id: 'notes',
        title: 'Complementos documentais',
        state: 'optional',
        help: 'Observações e referências documentais são opcionais.',
      },
      {
        id: 'consent',
        title: 'Confirmação profissional',
        state: done(
          resolved &&
            biologicalReviewAccepted(risk, {
              ...row,
              exposure: value.biologicalExposure,
              activities: value,
            }),
        ),
        help: 'Revise o resultado e confirme que adota a avaliação para este cenário. Mudanças exigem novo aceite.',
      },
    ],
    [
      {
        id: 'conclusion',
        title: 'Resultado e fundamentação',
        state: done(
          resolved &&
            biologicalReviewAccepted(risk, {
              ...row,
              exposure: value.biologicalExposure,
              activities: value,
            }),
        ),
        help: resolved
          ? 'Confira a conclusão calculada pelas regras existentes.'
          : result.pending.join(' ') || result.headline,
      },
      {
        id: 'saving',
        title: 'Conferir e salvar',
        state: 'info',
        statusLabel: dirty ? 'Alterações não salvas' : 'Avaliação salva',
        help: dirty
          ? 'Há alterações nesta avaliação ainda não salvas. Use Salvar avaliação.'
          : 'Sem alterações locais.',
      },
    ],
  ];
}
