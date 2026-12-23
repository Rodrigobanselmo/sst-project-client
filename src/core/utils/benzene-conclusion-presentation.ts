import {
  BENZENE_OTHER,
  benzeneCurrentLevel,
  benzeneSelections,
  evaluateBenzene,
} from './benzene-assessment';

/** Report prose only: classification and validity remain owned by evaluateBenzene. */
export function benzeneConclusionPresentation(risk: any, row: any) {
  const value = row?.activities;
  const diagnostic = evaluateBenzene(value, risk, row);
  const professional = benzeneSelections(value).some(
    (activity) => activity.normativeCode === BENZENE_OTHER,
  );
  const assessment = value?.benzeneAssessment;
  const activity =
    typeof value?.realActivity === 'string' ? value.realActivity.trim() : '';
  const justification =
    typeof assessment?.justification === 'string'
      ? assessment.justification.trim()
      : '';
  const paragraphs: string[] = [];
  let headline: string;
  if (diagnostic.status === 'CHARACTERIZED') {
    headline = 'Insalubridade caracterizada em grau máximo (40%).';
    if (activity) paragraphs.push(activity);
    if (professional) {
      const level = benzeneCurrentLevel(risk, row);
      const currentRisk = level === 5 ? 'muito alto' : 'alto';
      paragraphs.push(
        `Diante das condições observadas, a exposição ao benzeno permanece associada às fontes geradoras da atividade, apesar dos controles existentes avaliados. O risco ocupacional atual é classificado como ${currentRisk}, e não foi estabelecida a neutralização da exposição. A análise considera, em conjunto, o caráter cancerígeno do benzeno, as condições de exposição e a insuficiência dos controles para estabelecer sua neutralização. Embora a atividade descrita não corresponda literalmente a uma das operações enumeradas, nesta avaliação ela é enquadrada por afinidade com as situações de grau máximo da seção “Hidrocarbonetos e outros compostos de carbono” do Anexo 13 da NR-15. Essa fundamentação sustenta a conclusão em grau máximo (40%) para o cenário avaliado.`,
      );
    } else {
      paragraphs.push(
        'Nas condições observadas, as evidências da caracterização indicam exposição ao benzeno comprovada e não eliminada pelos controles. À luz do Anexo 13, esses elementos fundamentam a caracterização da insalubridade em grau máximo (40%), restrita à atividade e ao cenário avaliados.',
      );
    }
  } else if (diagnostic.status === 'NOT_CHARACTERIZED') {
    headline = 'Insalubridade não caracterizada nas condições avaliadas.';
    if (activity) paragraphs.push(activity);
    if (!professional) {
      paragraphs.push(
        'A avaliação registra ausência de exposição ao benzeno neste cenário. Por isso, a presença do agente na descrição da atividade, isoladamente, não fundamenta a caracterização da insalubridade. A conclusão está limitada às condições observadas na caracterização da atividade.',
      );
    } else if (
      assessment?.neutralization &&
      assessment.neutralization !== 'NOT_ESTABLISHED'
    ) {
      paragraphs.push(
        'Para as condições atuais da atividade, a neutralização da exposição foi tecnicamente confirmada, apoiada na avaliação dos controles existentes e nas evidências registradas.',
      );
      if (assessment.neutralizationBasis?.trim()) {
        paragraphs.push(assessment.neutralizationBasis.trim());
      }
    } else {
      paragraphs.push(
        'Nas condições observadas, a avaliação das fontes de exposição e dos controles existentes resultou em risco ocupacional atual muito baixo, baixo ou moderado, sem caracterização de insalubridade nesta avaliação. Esse resultado não constitui declaração de neutralização nem uma regra normativa geral.',
      );
    }
  } else {
    headline = 'Conclusão de insalubridade pendente de revisão.';
    paragraphs.push(diagnostic.text);
  }
  const basis = 'Referência de enquadramento: NR-15, Anexo 13, seção “Hidrocarbonetos e outros compostos de carbono”. A conclusão limita-se às condições de exposição e aos controles avaliados para a atividade descrita. A análise de eliminação ou neutralização refere-se aos controles existentes e às evidências avaliadas.';
  return { headline, paragraphs, basis, justification, diagnostic };
}
