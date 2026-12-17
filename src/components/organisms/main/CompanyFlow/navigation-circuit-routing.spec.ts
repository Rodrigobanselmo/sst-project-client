import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { circuitGroupTracks, CircuitNode } from './navigation-circuit-routing';

const node = (left: number, right: number, top: number): CircuitNode => ({
  left,
  right,
  top,
  bottom: top + 28,
  y: top + 14,
});

test('GSE branches to both pages from one rail above them', () => {
  assert.deepEqual(
    circuitGroupTracks(node(100, 140, 0), [
      node(120, 240, 40),
      node(250, 400, 40),
    ]),
    ['M 120 30 V 34', 'M 120 34 H 325', 'M 180 34 V 38', 'M 325 34 V 38'],
  );
});

test('a long record branches above all three pages without circling its name', () => {
  assert.deepEqual(
    circuitGroupTracks(node(100, 900, 0), [
      node(144, 264, 40),
      node(272, 322, 40),
      node(330, 390, 40),
    ]),
    [
      'M 500 30 V 34',
      'M 204 34 H 500',
      'M 204 34 V 38',
      'M 297 34 V 38',
      'M 360 34 V 38',
    ],
  );
});

test('same-line and upward navigation retain a short step between the items', () => {
  assert.deepEqual(circuitGroupTracks(node(0, 100, 60), [node(140, 180, 0)]), [
    'M 103 74 H 120 V 14 H 137',
  ]);
  assert.deepEqual(circuitGroupTracks(node(0, 100, 0), [node(140, 180, 0)]), [
    'M 103 14 H 137',
  ]);
});

test('wrapped children receive a separate rail approached from outside the rows', () => {
  const paths = circuitGroupTracks(node(100, 200, 0), [
    node(120, 240, 40),
    node(120, 240, 80),
  ]);
  assert.ok(paths.includes('M 97 14 H 92 V 74'));
  assert.ok(paths.includes('M 180 74 V 78'));
});

test('children beside GSE receive a rail above them reached from its right side', () => {
  assert.deepEqual(
    circuitGroupTracks(node(100, 140, 0), [
      node(164, 284, 0),
      node(292, 442, 0),
    ]),
    ['M 143 14 H 148 V -6', 'M 148 -6 H 367', 'M 224 -6 V -2', 'M 367 -6 V -2'],
  );
});
