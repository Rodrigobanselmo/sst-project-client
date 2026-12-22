import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { RiskDeclarationPanel } from './RiskDeclarationPanel';

const base = { companyId: 'example', riskId: 'risk', assessmentId: 'assessment', onSave: async () => { throw Error('READ_ONLY_TEST_MUST_NOT_SAVE'); } };
test('noneligible ordinary and exceptional paths produce no empty eSocial controls', () => {
  for (const code of [undefined, '03.01.007', '05.01.001'])
    assert.equal(renderToStaticMarkup(<RiskDeclarationPanel {...base} code={code} json={{}} serviceEnabled={false} />), '');
});
test('enabled service retains the no-code decision path and normal coded conditions', () => {
  const exceptional = renderToStaticMarkup(<RiskDeclarationPanel {...base} json={{}} serviceEnabled />);
  assert(exceptional.includes('05.01.001'));
  const specific = renderToStaticMarkup(<RiskDeclarationPanel {...base} code="03.01.007" json={{}} serviceEnabled />);
  assert(specific.includes('Condições para o eSocial'));
  assert(!specific.includes('inclusão por decisão'));
});
test('saved exception is consultable without new-decision or save actions when the service is disabled', () => {
  const json = { sstDeclaration: { agentDescription: 'Exemplo ilustrativo', exceptionalInclusion: { kind: 'ADMINISTRATIVE', processNumber: '12345678901234567', authority: 'Autoridade ilustrativa', decisionReference: 'Documento de exemplo', effectiveFrom: '2026-12-21', workerScope: 'ALL_ASSESSED', scopeJustification: 'Premissa ilustrativa', confirmed: true } } };
  const before = JSON.stringify(json);
  const html = renderToStaticMarkup(<RiskDeclarationPanel {...base} json={json} serviceEnabled={false} />);
  for (const text of ['Registros anteriores do eSocial', 'Autoridade ilustrativa', '12345678901234567', '21/12/2026', 'somente para leitura']) assert(html.includes(text));
  assert(!html.includes('Salvar decisão na avaliação'));
  assert(!html.includes('Salvar condições da avaliação'));
  assert(!html.includes('Conferi que a decisão determina'));
  assert.equal(JSON.stringify(json), before);
});
