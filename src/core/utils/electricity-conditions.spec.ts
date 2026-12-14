import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isElectricalPericulosidadeRisk,
  normalizeElectricityConditionsDraft as normalize,
} from './electricity-conditions';
const activity = (code: string) => [
  { activityType: 'PERICULOSIDADE', normativeCode: code },
];
test('preserva respostas incompletas e descarta condições de hipóteses ocultas', () => {
  const result = normalize(
    {
      voltageV: '23000',
      current: 'AC',
      energy: '',
      exposureNature: 'EVENTUAL',
      proximity: { distanceM: '1,2', entryConfirmed: '' },
      lowVoltage: { protectionCompliance: 'COMPLIANT' },
      sep: { group: 'I' },
    },
    activity('NR16_IV_1b'),
    'HP',
  )!;
  assert.equal(result.voltageV, 23000);
  assert.equal(result.proximity?.distanceM, 1.2);
  assert.equal(result.energy, undefined);
  assert.equal(result.exposureNature, undefined);
  assert.equal(result.lowVoltage, undefined);
  assert.equal(result.sep, undefined);
  assert.equal(result.proximity?.entryConfirmed, undefined);
});
test('valida números e não reaproveita dados condicionais de outra seleção', () => {
  assert.throws(() => normalize({ voltageV: 'abc' }, activity('NR16_IV_1b')));
  assert.throws(() =>
    normalize({ proximity: { distanceM: '-1' } }, activity('NR16_IV_1b')),
  );
  const result = normalize(
    { lowVoltage: { elementaryOperation: 'NO', equipmentCompliant: 'YES' } },
    activity('NR16_IV_1c'),
  )!;
  assert.equal(result.lowVoltage?.equipmentCompliant, undefined);
  assert.deepEqual(normalize({ version: 1 }, activity('NR16_IV_1a')), {
    version: 1,
  });
  const high = normalize(
    {
      voltageV: '23000',
      current: 'AC',
      energy: 'ENERGIZED',
      proximity: { distanceM: 1 },
    },
    activity('NR16_IV_1a'),
  )!;
  assert.equal(high.voltageV, 23000);
  assert.equal(high.current, 'AC');
  assert.equal(high.proximity, undefined);
  assert.equal(
    normalize(
      { sep: { group: 'II', area: 'área de outro grupo' } },
      activity('NR16_IV_1d'),
    )?.sep?.area,
    undefined,
  );
});

test('descarta a pergunta antiga e utiliza somente a exposição da avaliação', () => {
  for (const exposureNature of ['ROUTINE', 'EVENTUAL', 'UNKNOWN']) {
    assert.equal(
      normalize({ exposureNature }, activity('NR16_IV_1a'), 'O')
        ?.exposureNature,
      undefined,
    );
    assert.equal(
      normalize({ exposureNature }, activity('NR16_IV_1b'), 'O')
        ?.exposureNature,
      undefined,
    );
  }
});

test('reconhece a referência elétrica quando a projeção omite o campo do anexo', () => {
  assert.equal(
    isElectricalPericulosidadeRisk({
      activities: [
        {
          activityType: 'PERICULOSIDADE',
          description: 'NR 16 Anexo 4 — Item 1',
        },
      ],
    }),
    true,
  );
  assert.equal(
    isElectricalPericulosidadeRisk({
      otherAppendix: 'NR 16 Anexo 2',
      activities: [],
    }),
    false,
  );
  assert.equal(
    isElectricalPericulosidadeRisk({
      activities: [
        { activityType: 'INSALUBRIDADE', description: 'NR 15 Anexo 14' },
      ],
    }),
    false,
  );
});
