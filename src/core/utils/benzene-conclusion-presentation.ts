import {
  BENZENE_OTHER,
  benzeneCurrentLevel,
  benzeneSelections,
  evaluateBenzene,
} from './benzene-assessment';
import { annex13ExposureNarrative } from './annex13-exposure-narrative';
import { annex13ControlsNarrative } from './annex13-scenario-narrative';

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
    const level = benzeneCurrentLevel(risk, row);
    const classification = row?.matrixSource === 'CUSTOM' && row?.matrixVersionId
      ? row.resolvedLabel
      : ({ 1: 'Muito Baixo', 2: 'Baixo', 3: 'Moderado', 4: 'Alto', 5: 'Muito Alto' } as Record<number, string>)[level ?? 0];
    if (professional) {
      paragraphs.push(
        `${activity ? activity + ' ' : ''}Embora não corresponda literalmente a uma das operações enumeradas, a atividade é enquadrada nesta avaliação por afinidade com as situações de grau máximo da seção “Hidrocarbonetos e outros compostos de carbono” do Anexo 13 da NR-15.`,
      );
    } else {
      paragraphs.push(
        `${activity ? activity + ' ' : ''}A operação examinada atende à hipótese de grau máximo do Anexo 13, consideradas a exposição ao benzeno caracterizada e sua não eliminação pelos controles.`,
      );
    }
    paragraphs.push([
      annex13ExposureNarrative(row?.exposure, classification),
      annex13ControlsNarrative(row, ''),
      'Diante das condições observadas, o caráter cancerígeno do benzeno e a exposição caracterizada, sem neutralização estabelecida, sustentam a conclusão em grau máximo (40%) para a atividade avaliada.',
    ].filter(Boolean).join(' '));
  } else if (diagnostic.status === 'NOT_CHARACTERIZED') {
    headline = 'Insalubridade não caracterizada nas condições avaliadas.';
    if (activity) paragraphs.push(activity);
    if (!professional) {
      paragraphs.push(
        'Nas condições avaliadas, não foi caracterizada exposição ao benzeno. Por isso, a presença do agente na descrição da atividade, isoladamente, não fundamenta a caracterização da insalubridade. A conclusão está limitada às condições observadas na caracterização da atividade.',
      );
    } else if (
      assessment?.neutralization &&
      assessment.neutralization !== 'NOT_ESTABLISHED'
    ) {
      paragraphs.push(
        'Para as condições atuais da atividade, a neutralização da exposição foi tecnicamente confirmada, apoiada na avaliação dos controles existentes e nas evidências avaliadas.',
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
    headline = 'Conclusão de insalubridade pendente de revisão profissional.';
    paragraphs.push(diagnostic.text);
  }
  const basis = 'Referência de enquadramento: NR-15, Anexo 13, seção “Hidrocarbonetos e outros compostos de carbono”. A conclusão limita-se às condições de exposição e aos controles avaliados para a atividade descrita. A análise de eliminação ou neutralização refere-se aos controles existentes e às evidências avaliadas.';
  return { headline, paragraphs, basis, justification, diagnostic };
}
