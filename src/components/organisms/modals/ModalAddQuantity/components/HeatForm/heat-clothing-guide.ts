import { HEAT_CLOTHING, HeatAssessment } from 'core/utils/heat-assessment';

export function degrees(value: number) {
  return (value >= 0 ? '+' : '') + value.toLocaleString('pt-BR') + ' °C';
}

export function clothingAdjustment(
  item: (typeof HEAT_CLOTHING)[number],
  hood: boolean,
) {
  const extra = hood ? 1 : 0;
  const nho = degrees(item.nho + extra);
  if (item.nr9 === item.nho && item.nr15 === item.nho) return nho;
  const regulatory =
    item.nr9 === null ? 'sem ajuste tabelado' : degrees(item.nr9 + extra);
  return 'NHO 06 (2025) ' + nho + ' · NR-9 e NR-15 ' + regulatory;
}

export const questions = [
  'Está iniciando o trabalho com exposição ao calor?',
  'Passou a trabalhar em condições de calor mais severas e ainda precisa de adaptação adicional?',
  'Está retornando após mais de sete dias afastado dessa exposição?',
  'A exposição é eventual ou periódica, sem ocorrer diariamente?',
  'Há confirmação de adaptação à sobrecarga térmica atual, conforme avaliação e plano sob supervisão médica?',
];

export type Answer = HeatAssessment['acclimatization'];
export function guidance(
  routine: HeatAssessment['routine'],
  answers: Answer[],
): Answer {
  if (routine === 'NON_ROUTINE' || answers.slice(0, 4).includes('YES'))
    return 'NO';
  if (
    questions.slice(0, 4).every((_, i) => answers[i] === 'NO') &&
    answers[4] === 'YES'
  )
    return 'YES';
  return 'UNKNOWN';
}
