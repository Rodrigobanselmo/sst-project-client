const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const path = require('node:path');
function load(file) {
  const source = fs.readFileSync(file, 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const result = { exports: {} };
  new Function('exports', 'module', 'require', code)(
    result.exports,
    result,
    (name) => load(path.resolve(path.dirname(file), name + '.ts')),
  );
  return result.exports;
}
const { pasteReadings, nextReadingCell } = load(
  'src/core/utils/heat-reading-grid.ts',
);
const rows = Array.from({ length: 3 }, () =>
  Object.freeze({ tbn: '20', tg: '30', tbs: '22' }),
);
const keys = ['tbn', 'tg'];
test('Excel preserves hidden sensors and rows outside the selection', () => {
  const block = pasteReadings(rows, keys, 1, 0, '24,1\t32.1\r\n25\t33,8\r\n');
  assert.deepEqual(block.rows, [
    rows[0],
    { tbn: '24,1', tg: '32,1', tbs: '22' },
    { tbn: '25', tg: '33,8', tbs: '22' },
  ]);
  assert.deepEqual(
    pasteReadings(rows, [...keys, 'tbs'], 0, 1, '31\t23').rows[0],
    { tbn: '20', tg: '31', tbs: '23' },
  );
});
test('invalid, ragged, empty or oversized blocks are rejected in full', () => {
  for (const text of [
    '1\t2\n3\tx',
    '1\t2\n3',
    '1\t',
    '1\t2\t3',
    '1\n2\n3\n4',
    '1'.repeat(31),
  ]) {
    const block = pasteReadings(rows, keys, 0, 0, text);
    assert.ok(block.error);
    assert.equal(block.rows, undefined);
  }
});
test('Tab moves across sensors and Enter stays in the column', () => {
  assert.equal(nextReadingCell(1, 2, 3, 'Tab', false), 2);
  assert.equal(nextReadingCell(2, 2, 3, 'Tab', true), 1);
  assert.equal(nextReadingCell(1, 3, 3, 'Enter', false), 4);
  assert.equal(nextReadingCell(4, 3, 3, 'Enter', true), 1);
  assert.equal(nextReadingCell(5, 2, 3, 'Tab', false), null);
  assert.equal(nextReadingCell(4, 2, 3, 'Enter', false), null);
});
