import { annex13DeclarationReviewed } from 'core/utils/annex13-declaration';
import { coalPermanenceAssessment, isCoalAnnex13Operation, isCoalTstOccasionalNegative } from 'core/utils/coal-permanence';
import { isZeroExposureRegime, zeroExposureEvidenceError, zeroExposureEvidenceReviewContext } from 'core/utils/zero-exposure-hold';
import { annex13ConclusionPresentation } from 'core/utils/annex13-conclusion-presentation';
export type Annex13Substep = { number?: string; depth?: number; id: string; title: string; state: 'complete' | 'pending' | 'info' | 'optional'; help: string; statusLabel?: string };
/** Status follows existing evidence and adoption, never a click/visit or an absent optional control. */
export function annex13Substeps(risk: any, row: any, value: any, dirty: boolean): Annex13Substep[][] {
  const exposure = row?.exposure;
  const coal = isCoalAnnex13Operation(value,risk);
  const policy = coalPermanenceAssessment(value,exposure,risk);
  const negative = isCoalTstOccasionalNegative(value, exposure, risk);
  const declaration = value?.annex13Declaration;
  const reviewed = annex13DeclarationReviewed(risk,value) && (!coal || declaration?.coalPermanence?.exposure === exposure);
  const zero = isZeroExposureRegime(risk);
  const evidence = declaration?.zeroExposureEvidence;
  const evidenceReady = zero && !zeroExposureEvidenceError(value) && evidence?.validated && evidence.reviewContext === zeroExposureEvidenceReviewContext(risk,{...row,activities:value});
  const result = annex13ConclusionPresentation(risk,{...row,activities:value});
  const done = (condition: unknown): 'complete' | 'pending' => condition ? 'complete' : 'pending';
  return [
    [
      {id:'activity',title:'Descrever atividade',state:done(value?.realActivity?.trim() && value.realActivity.length <= 8000),help:'Descreva tarefa, material e forma de execução.'},
      {id:'suggestion',title:'Apoio da IA',state:'optional',help:'Use somente se precisar de ajuda para redigir. Revise antes de adotar.'},
    ],
    [
      {id:'selection',title:'Selecionar operação',state:done(value?.activities?.some((a:any)=>a.activityType==='INSALUBRIDADE')),help:'Relacione a atividade à operação prevista na norma.'},
      {id:'hypothesis-ai',title:'Apoio da IA',state:'optional',help:'Gere uma sugestão se precisar. Revise e decida usar ou ignorar; sem correspondência, conclua a revisão sem alterar a seleção.'},
      {id:'references',title:'Consultar referências',state:'info',help:'Confira o texto e o grau das operações selecionadas.'},
    ],
    [
      {id:'exposure',title:'Apoio à análise (opcional)',state:'info',help:'Dados da caracterização disponíveis para apoiar a análise. O check indica disponibilidade, sem representar validação ou aceite técnico. Não há preenchimento ou confirmação nesta subetapa.'},
      ...(coal ? [{id:'criterion',title:'Critério da conclusão',state:done(['NR15_LITERAL','TST','PROFESSIONAL'].includes(declaration?.coalPermanence?.mode)),help:'Escolha expressamente um critério. O check confirma somente a escolha; fundamentação, resultado e aceite são verificados separadamente.'} as Annex13Substep] : []),
      {id:'statement',title:'Caracterização técnica',state:negative ? 'optional' : done(declaration?.statement?.trim()),help:negative ? 'Complemento opcional: a operação, a exposição ocasional e o critério escolhido já determinam o resultado negativo.' : 'Fundamente a relação entre o agente e a operação examinada.'},
      ...(coal && declaration?.coalPermanence?.mode==='PROFESSIONAL' ? [{id:'position',title:'Fundamentação e resultado próprios',state:done(!policy?.message),help:policy?.message || 'Confira a fundamentação, o resultado e a conclusão do posicionamento próprio.'} as Annex13Substep] : []),
      {id:'product',title:'Produto vinculado',statusLabel:declaration?.productId ? 'Produto vinculado' : declaration?.productWaived ? 'Sem vínculo — dispensado' : 'Opcional',state:declaration?.productId || declaration?.productWaived ? 'complete' : 'optional',help:'Produto e FDS são complementares; a ausência não impede a conclusão.'},
      ...(zero ? [{id:'evidence',title:'Comprovação de hermetização',state:done(evidenceReady),help:'Identifique e valide as três evidências para demonstrar o atendimento ao regime de nenhuma exposição.'} as Annex13Substep] : []),
      {id:'consent',title:'Confirmação profissional',state:done(reviewed),help:reviewed ? 'Aceite válido para a atividade e a fundamentação atuais.' : 'Revise a fundamentação e confirme o aceite. Alterações podem exigir nova confirmação.'},
    ],
    [
      {id:'conclusion',title:'Resultado e fundamentação',state:done(!result.pending),help:result.pending ? 'Consulte os pontos que mantêm a conclusão pendente.' : 'Confira o texto que será apresentado em Diagnósticos e no relatório.'},
      {id:'saving',title:'Conferir e salvar',state:done(!dirty && !result.pending),help:dirty ? 'Existem alterações locais. Salve a avaliação no rodapé.' : result.pending ? 'A avaliação possui pendências técnicas; confira o resultado antes de encerrar.' : 'Avaliação salva, sem alterações locais.'},
    ],
  ];
}

/** Opening target excludes optional/read-only support and unsaved-form bookkeeping. */
export function annex13OpeningTarget(sections: Annex13Substep[][]): {step:number;id:string} {
  for (let step=0;step<3;step++) {
    const pending=sections[step].find(item=>item.state==='pending');
    if (pending) return {step,id:pending.id};
  }
  return {step:3,id:'conclusion'};
}
