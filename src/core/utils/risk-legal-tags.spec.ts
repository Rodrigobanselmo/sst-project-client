import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ActivityTypeEnum } from 'core/interfaces/api/IRiskFactors';
import { riskLegalTags } from './risk-legal-tags';

test('identifica vínculos independentes e permite múltiplas tags', () => {
  assert.deepEqual(riskLegalTags({ otherAppendix: 'NR 16 Anexo 4' }), [
    'Periculosidade',
  ]);
  assert.deepEqual(
    riskLegalTags({
      grauInsalubridade: 'MED' as any,
      esocialCode: '02.01.001',
    }),
    ['Insalubridade · 20%', 'Nocividade previdenciária'],
  );
});
test('identifica critérios vinculados à atividade sem depender de grau fixo', () => {
  assert.deepEqual(
    riskLegalTags({
      activities: [
        {
          description: 'Operação enquadrada',
          activityType: ActivityTypeEnum.INSALUBRIDADE,
        },
      ],
    }),
    ['Insalubridade'],
  );
});
test('não trata códigos de ausência e decisão judicial como agentes nocivos', () => {
  for (const esocialCode of ['09.01.001', '05.01.001', '', 'inválido'])
    assert.deepEqual(riskLegalTags({ esocialCode }), []);
});
test('não cria classificação sem vínculo cadastrado', () => {
  assert.deepEqual(riskLegalTags({}), []);
});

test('o percentual da tag segue o cadastro, preservando vínculos sem grau', () => {
  for (const [grau, percent] of [
    ['MIN', '10%'],
    ['MED', '20%'],
    ['MAX', '40%'],
  ])
    assert.deepEqual(riskLegalTags({ grauInsalubridade: grau as any }), [
      `Insalubridade · ${percent}`,
    ]);
  assert.deepEqual(riskLegalTags({ esocialCode: '03.01.001' }), [
    'Nocividade previdenciária',
  ]);
});
