import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collapseBlockedCatalogueOptions } from './collapse-blocked-catalogue-options';

const option = (id: string, name: string, type = 'ADM') => ({
  id, medName: name, recName: name, medType: type, recType: type,
  locked: true, lockedLabel: 'Já vinculado no outro lado deste fator.',
});

test('quatro recomendações com versões locais e globais aparecem como quatro bloqueios', () => {
  const rows = ['Rodízio', 'Treinamento', 'Comunicação', 'AEP'].flatMap((name, i) => [
    option(`local-${i}`, name), option(`global-${i}`, name),
  ]);
  for (const role of ['measure', 'recommendation'] as const) {
    const result = collapseBlockedCatalogueOptions(rows, role);
    assert.equal(result.length, 4);
    assert.ok(result.every(row => row.locked));
    assert.equal(rows.length, 8);
  }
});

test('mantém classificações, descrições e motivos de bloqueio diferentes', () => {
  const rows = [option('1', 'Treinamento'), option('2', 'Treinamento', 'ENG'),
    option('3', 'Outro treinamento'), {...option('4', 'Treinamento'), lockedLabel: 'Outro motivo'}];
  assert.deepEqual(collapseBlockedCatalogueOptions(rows, 'measure'), rows);
});

test('preserva IDs selecionados e opções disponíveis mesmo com descrição igual', () => {
  const rows = [option('1', 'Treinamento'), option('2', 'Treinamento'),
    {...option('3', 'Treinamento'), locked: false}, {...option('4', 'Treinamento'), lockedLabel: undefined}];
  assert.deepEqual(collapseBlockedCatalogueOptions(rows, 'measure', ['1','2']), rows);
});
