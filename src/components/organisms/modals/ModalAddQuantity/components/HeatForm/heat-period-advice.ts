import type { HeatAssessment, HeatSituation } from 'core/utils/heat-assessment';

export function heatPeriodAdvice(a: HeatAssessment, s: HeatSituation) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)) return null;
  const [hour, minute] = s.time.split(':').map(Number);
  const start = 60 * hour + minute;
  if (start >= 570 && start <= 900) return null;
  const night = start < 360 || start >= 1080;
  const solar =
    (s.mode === 'DETAILED' || s.mode === 'VARIABLE') && s.solar === 'YES';
  const paragraphs = [
    'A NHO 06 estabelece que a avaliação deve considerar os 60 minutos corridos mais desfavoráveis da jornada de trabalho.',
    night
      ? 'Medições realizadas no período noturno podem subestimar a exposição ocupacional ao calor quando houver influência significativa das condições climáticas diurnas.'
      : 'Medições realizadas fora do período de maior influência do calor ambiental podem subestimar a exposição ocupacional ao calor.',
    'Entretanto, fontes artificiais de calor, características do processo produtivo e atividades de maior demanda metabólica podem determinar condições mais críticas durante ' +
      (night ? 'a noite.' : 'o período escolhido.'),
    'Verifique se o período avaliado representa efetivamente a condição mais desfavorável de exposição do trabalhador.',
  ];
  const lines: string[] = [];
  if (solar)
    lines.push(
      night
        ? 'Confira se havia carga solar direta nesse horário.'
        : 'Compare a incidência solar com a dos demais períodos de trabalho.',
    );
  if (a.environment === 'OPEN')
    lines.push(
      'A céu aberto, a coleta pode subestimar a exposição se o trabalhador também atua em condições climáticas mais severas.',
    );
  if (a.artificialSource === 'YES')
    lines.push(
      'O pico de operação das fontes artificiais pode tornar esse período o mais crítico, inclusive à noite.',
    );
  if (a.environment === 'CLOSED')
    lines.push(
      'Em ambiente fechado, considere a ventilação, o acúmulo de calor e os ciclos de produção.',
    );
  if (a.artificialSource === 'UNKNOWN')
    lines.push(
      'Verifique se fontes artificiais de calor influenciam a exposição neste turno.',
    );
  return { paragraphs, context: lines.join(' ') };
}
