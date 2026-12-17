import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { getRecordPageNavigationItems } from './record-page-navigation-items';

const pages = [
  { option: { label: 'Fatores de Riscos' }, index: 4 },
  { option: { label: 'Dados' }, index: 0 },
  { option: { label: 'Cargos', disabled: true }, index: 1 },
];

test('an element picker preserves original wizard indices independently of display order', () => {
  const calls: number[] = [];
  const items = getRecordPageNavigationItems({
    pages,
    activeStep: 4,
    loading: false,
    goToStep: (step) => calls.push(step),
  });
  assert.deepEqual(
    items.map((item) => item.id),
    ['4', '0', '1'],
  );
  assert.deepEqual(calls, []);
  items[1].onClick?.();
  assert.deepEqual(calls, [0]);
});

test('current, disabled and loading pages cannot switch the element editor', () => {
  const calls: number[] = [];
  const args = {
    pages,
    activeStep: 4,
    goToStep: (step: number) => calls.push(step),
  };
  const items = getRecordPageNavigationItems({ ...args, loading: false });
  items[0].onClick?.();
  items[2].onClick?.();
  assert.equal(items[2].disabled, true);
  const loading = getRecordPageNavigationItems({ ...args, loading: true });
  loading.forEach((item) => {
    assert.equal(item.disabled, true);
    item.onClick?.();
  });
  assert.deepEqual(calls, []);
});
