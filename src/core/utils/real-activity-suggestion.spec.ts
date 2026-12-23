import { expect, it } from '@jest/globals';
import { realActivitySuggestion } from './real-activity-suggestion';

const risk = { name: 'Benzeno e seus compostos tóxicos.' };
const row = () => ({
  exposure: 'O',
  activities: { realActivity: 'Texto do profissional preservado.' },
  generateSources: [{ name: 'Abertura de ponto de coleta com vapores' }],
  engs: [{ medName: 'LDAR', engsRiskData: { efficientlyCheck: true } }],
  adms: [{ medName: 'Restrição de acesso' }],
  epis: [{ equipment: 'Respirador', ca: '123' }],
  recs: [{ recName: 'Implantar circuito fechado' }],
});
it('usa somente os fatos cadastrados e preserva integralmente o registro de entrada', () => {
  const value = row();
  const before = JSON.stringify(value);
  const p = realActivitySuggestion(risk, value);
  expect(p.text).toContain('Abertura de ponto de coleta com vapores');
  expect(p.text).toContain('LDAR');
  expect(p.text).toContain('Restrição de acesso');
  expect(p.text).toContain('Respirador');
  expect(p.text).toContain('ocasional');
  expect(p.text).not.toMatch(
    /Implantar circuito fechado|eficaz|neutraliz|grau máximo|40%|15 minutos|duas vezes|inspeção realizada|Texto do profissional/,
  );
  expect(JSON.stringify(value)).toBe(before);
});
it.each([
  ['HP', 'habitual/permanente'],
  ['HI', 'habitual/intermitente'],
  ['O', 'ocasional'],
])(
  'usa a frequência atual explícita %s sem alterar a do registro',
  (exposure, label) => {
    const value = row();
    expect(realActivitySuggestion(risk, value, exposure).text).toContain(label);
    expect(value.exposure).toBe('O');
  },
);
it('não presume frequência ou controles ausentes e não usa recomendações como fonte', () => {
  const p = realActivitySuggestion(risk, {
    generateSources: [{ name: 'Fonte informada' }],
    recs: [{ recName: 'Nova engenharia' }],
  });
  expect(p.text).not.toMatch(
    /A exposição está|existentes|Nova engenharia|neutraliz/,
  );
});
it('sem fonte oferece orientação em vez de inventar atividade', () => {
  const p = realActivitySuggestion(risk, { engs: [{ medName: 'Controle' }] });
  expect(p.text).toBe('');
  expect(p.missing).toContain('Cadastre a fonte geradora');
});
it('remove duplicatas e marcadores de controle não implantado', () => {
  const value = row();
  value.engs = [
    { medName: 'LDAR', engsRiskData: { efficientlyCheck: true } },
    { medName: 'LDAR', engsRiskData: { efficientlyCheck: false } },
    { medName: 'Não implementada', engsRiskData: { efficientlyCheck: false } },
  ];
  const p = realActivitySuggestion(risk, value);
  expect(p.text.match(/LDAR/g)).toHaveLength(1);
  expect(p.text).not.toContain('Não implementada');
});
it('suporta os nomes do modelo documental sem inferir eficácia', () => {
  const p = realActivitySuggestion(risk, {
    generateSources: [{ name: 'Fonte' }],
    engineeringMeasures: [{ name: 'Controle', efficientlyCheck: true }],
    administrativeMeasures: [{ name: 'Treinamento' }],
    epis: [],
  });
  expect(p.text).toContain('Controle');
  expect(p.text).toContain('Treinamento');
  expect(p.text).not.toMatch(/eficaz|neutraliz/);
});
it('não trunca silenciosamente dados extensos', () => {
  expect(
    realActivitySuggestion(risk, {
      generateSources: [{ name: 'a'.repeat(8100) }],
    }).text.length,
  ).toBeGreaterThan(8000);
});

it('normaliza pontuação das listas sem duplicar pontos finais', () => {
  const p = realActivitySuggestion(risk, {
    generateSources: [{ name: 'Fonte cadastrada.' }],
    engs: [{ medName: 'Controle.' }],
  });
  expect(p.text).not.toContain('..');
  expect(p.text).toContain('Fonte cadastrada.');
});

it('frequência explicitamente removida não recupera silenciosamente a anterior', () => {
  expect(realActivitySuggestion(risk, row(), null).text).not.toContain(
    'A exposição está registrada',
  );
});
