import assert from 'node:assert/strict';
import { modalActionAppearance as resolve } from './appearance';
assert.equal(resolve({ text: 'Cancelar', primary: false }), 'brand-light');
assert.equal(resolve({ text: 'Cancelar', primary: true }), 'brand-light');
assert.equal(resolve({ text: 'Voltar', primary: false }), 'brand-light');
assert.equal(
  resolve({ text: 'Anterior', arrowBack: true, primary: false }),
  'brand-light',
);
assert.equal(resolve({ text: 'Fechar', primary: true }), 'glass');
assert.equal(resolve({ text: 'Salvar', primary: true }), 'brand-heavy');
assert.equal(resolve({ text: 'Criar', primary: true }), 'brand-heavy');
assert.equal(resolve({ text: 'Consultar', primary: false }), 'glass');
assert.equal(
  resolve({ text: 'Abrir', primary: false, appearance: 'brand-light' }),
  'brand-light',
);
console.log('Modal action appearance policy OK');
