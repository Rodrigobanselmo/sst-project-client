import assert from 'node:assert/strict';
import { test } from 'node:test';
import { probabilityContentIsVertical } from './probability-content-orientation';
test('probability numbers retain the configured orientation', () => {
  for (const text of ['1', '2', '3', '4', '5']) {
    assert.equal(probabilityContentIsVertical(text, false), false);
    assert.equal(probabilityContentIsVertical(text, true), true);
  }
});
test('all textual probability states override horizontal configuration', () => {
  for (const text of [
    'Critério quantitativo — Probabilidade 3',
    'Critério quantitativo — Sem correspondência na matriz',
    'Critério quantitativo — Risco grave e iminente',
    'Sem correspondência',
    'Risco grave e iminente',
    'Interromper atividades',
    '!',
    'Revisar avaliação',
  ])
    assert.equal(probabilityContentIsVertical(text, false), true);
});
test('empty markers stay compact and do not become vertical warnings', () => {
  for (const text of ['', ' ', '-', '—', '–'])
    assert.equal(probabilityContentIsVertical(text, false), false);
});
