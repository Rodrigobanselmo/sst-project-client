const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.resolve(__dirname, '../../src/@v2/pages/companies/action-plan/components/ActionPlanViewModal/helpers/format-effectiveness-report.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loaded = { exports: {} };
new Function('exports', 'module', compiled)(loaded.exports, loaded);
const { formatEffectivenessReport: format } = loaded.exports;
const first = '487dbd8b-fb25-55b3-addb-d4c404f0bdb1';
const second = 'aea39f6c-73c0-495f-be2b-9c70f08f4f21';
const photo = '96b2677a-06ad-4b93-9698-810d773d5e41';
const evidence = [{ id: first, label: 'Comentário de 2026-12-03' }, { id: second, label: 'Comentário de 2026-12-03' }, { id: photo, label: 'Caracterização: AGE — Ambiente' }];
test('uses the identical dated reference in text and evidence list and disambiguates the same date', () => {
  const value = format(`O comentário ${first} menciona um projeto. O comentário de ${second} registra DONE.`, evidence);
  assert.equal(value.text, 'O Comentário de 03/12/2026 — 1 menciona um projeto. O Comentário de 03/12/2026 — 2 registra Concluído.');
  assert.equal(value.evidenceLabel(first), 'Comentário de 03/12/2026 — 1');
  assert.equal(value.evidenceLabel(second), 'Comentário de 03/12/2026 — 2');
});
test('replaces bare and bracketed references, including characterization IDs', () => {
  const value = format(`[${first}] e a observação visual de ${photo}.`, evidence);
  assert.equal(value.text, '[Comentário de 03/12/2026 — 1] e a observação visual de Caracterização: AGE — Ambiente.');
  assert.ok(!value.text.includes(first)); assert.equal(value.evidenceLabel(photo), 'Caracterização: AGE — Ambiente');
});
test('translates full technical status tokens without altering unrelated words', () => {
  const value = format('NOT_EVALUATED PARTIALLY_EFFECTIVE INEFFECTIVE EFFECTIVE NOT_APPLICABLE PENDING PROGRESS DONE CANCELED REJECTED DONE_EXTRA', []);
  assert.equal(value.text, 'Não avaliada Parcialmente eficaz Ineficaz Eficaz Não aplicável Pendente Iniciado Concluído Cancelado Rejeitado DONE_EXTRA');
});
test('keeps a unique date unnumbered and handles already Brazilian labels', () => {
  assert.equal(format(first, [evidence[0]]).text, 'Comentário de 03/12/2026');
  assert.equal(format(first, [{ id: first, label: 'Comentário de 03/12/2026' }]).text, 'Comentário de 03/12/2026');
});
test('preserves source objects and raw identifiers for validation and saving', () => {
  const original = JSON.stringify(evidence); const text = `${first} NOT_EVALUATED`;
  format(text, evidence); assert.equal(JSON.stringify(evidence), original); assert.equal(text, `${first} NOT_EVALUATED`);
});
test('does not duplicate numbering for repeated evidence and never reinterprets file names as codes', () => {
  const value = format(`${first} e ${photo}`, [...evidence, evidence[0], { id: 'file', label: 'DONE.pdf' }]);
  assert.equal(value.evidenceLabel(first), 'Comentário de 03/12/2026 — 1');
  assert.equal(format('file', [{ id: 'file', label: 'DONE.pdf' }]).text, 'DONE.pdf');
});
