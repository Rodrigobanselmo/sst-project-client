import { annex13ConclusionPresentation } from './annex13-conclusion-presentation';
import { resolveDisplayedOccupationalRisk } from './helpers/matriz';

/** Advisory only: current risk and a positive legal conclusion remain independent. */
export function annex13CoherenceAlert(risk: any, row: any) {
  const conclusion = annex13ConclusionPresentation(risk, row);
  if (conclusion.pending || !conclusion.headline.startsWith('Caracterizada a insalubridade em grau ')) return null;
  const classification = resolveDisplayedOccupationalRisk({
    ...row,
    severity: risk.severity ?? row?.evaluatedSeverity,
  });
  if (!classification || ![1, 2, 3].includes(classification.level)) return null;
  const label = classification.label.replace(/\s+/g, ' ').trim();
  const degree = conclusion.headline.replace('Caracterizada a insalubridade em grau ', '').replace(/\.$/, '');
  return {
    title: 'Atenção à coerência da fundamentação',
    message: `A avaliação apresenta risco ocupacional “${label}” e caracteriza insalubridade em grau ${degree}. Esses resultados decorrem de critérios distintos e podem coexistir. Revise se a probabilidade atribuída, a exposição caracterizada e a avaliação da eficácia dos controles sustentam ambos os resultados. A fundamentação deve esclarecer essa relação para evitar ambiguidade na interpretação do laudo.`,
  };
}
