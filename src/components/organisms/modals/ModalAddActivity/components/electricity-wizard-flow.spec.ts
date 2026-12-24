import { electricityWizardStepError as guard } from './electricity-wizard-flow';
import {
  evaluateElectricalConditions,
  SEP_AREAS,
} from 'core/utils/electricity-evaluation';
import { isElectricalPericulosidadeRisk } from 'core/utils/electricity-conditions';
const activity = {
  activityType: 'PERICULOSIDADE',
  normativeCode: 'NR16_IV_1d',
};
const draft = () => ({
  realActivity: 'Inspeção em subestações — hipótese de treinamento.',
  activities: [activity],
  electricityConditions: {
    version: 1,
    voltageV: '23000',
    current: 'AC',
    energy: 'ENERGIZED',
    system: 'SEP',
    sep: {
      group: 'II',
      area: SEP_AREAS.II[2],
      areaPosition: 'INSIDE',
      operationMatches: 'YES',
    },
    basis: 'Premissas hipotéticas.',
  },
});
it('limits the wizard to electricity catalogue scope', () => {
  expect(isElectricalPericulosidadeRisk({ activities: [activity] })).toBe(true);
  expect(
    isElectricalPericulosidadeRisk({ otherAppendix: 'NR 16 Anexo 2' }),
  ).toBe(false);
});
it('requires an adopted electrical reference, not another risk or a suggestion', () => {
  for (const activities of [
    [],
    [{ activityType: 'INSALUBRIDADE' }],
    [{ activityType: 'PERICULOSIDADE', normativeCode: 'NR16_II' }],
  ])
    expect(guard(1, { activities })).toContain('Adicione');
  expect(guard(1, draft())).toBeUndefined();
});
it('keeps pending conditions navigable without inventing voltage or contact', () => {
  const value = { activities: [activity] };
  expect(guard(2, value)).toBeUndefined();
  const result = evaluateElectricalConditions([activity], undefined, 'HI');
  expect(result[0].status).toBe('PENDING');
  expect(result[0].pending.join(' ')).toContain('tensão nominal');
});
it('blocks invalid typed values without mutating hidden drafts', () => {
  const value = draft();
  value.electricityConditions.voltageV = 'abc';
  const before = JSON.stringify(value);
  expect(guard(2, value)).toContain('tensão válida');
  expect(JSON.stringify(value)).toBe(before);
  value.electricityConditions.voltageV = '23000';
  (value.electricityConditions as any).proximity = { distanceM: '-1' };
  expect(guard(2, value)).toBeUndefined();
});
it('preserves the selected SEP fields through back and forward validation', () => {
  const value = draft(),
    before = JSON.stringify(value);
  for (const step of [0, 1, 2, 1, 0, 2])
    expect(guard(step, value)).toBeUndefined();
  expect(JSON.stringify(value)).toBe(before);
});
it('retains normative intermitttency and excludes occasional exposure in the existing evaluator', () => {
  const c = { ...draft().electricityConditions, voltageV: 23000 };
  expect(evaluateElectricalConditions([activity], c, 'HI')[0].status).toBe(
    'CHARACTERIZED',
  );
  expect(evaluateElectricalConditions([activity], c, 'O')[0].status).toBe(
    'NOT_CHARACTERIZED',
  );
});
it('mirrors the API pure evaluator without changing its rules', () => {
  const fs = require('fs'),
    path = require('path');
  const api = path.resolve(
    process.cwd(),
    '../api/src/modules/sst/shared/electricity-conditions.ts',
  );
  if (fs.existsSync(api)) {
    const source = fs.readFileSync(api, 'utf8');
    const pure =
      source.slice(
        source.indexOf('export type ElectricityConditions'),
        source.indexOf('@ValidatorConstraint'),
      ) + source.slice(source.indexOf('/** Composes declared facts only;'));
    expect(
      fs.readFileSync(
        path.resolve(process.cwd(), 'src/core/utils/electricity-evaluation.ts'),
        'utf8',
      ),
    ).toBe(
      '// Pure evaluator mirrored from API electricity-conditions.ts; parity checked by tests.\n' +
        pure,
    );
  }
});
