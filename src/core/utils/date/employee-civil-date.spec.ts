import assert from 'node:assert/strict';
import { employeeCalendarFields, employeeCivilDate, employeeHistoryCalendarFields, employeeCalendarPayload } from './employee-civil-date';
for (const zone of ['America/Bahia', 'America/Sao_Paulo', 'UTC', 'Pacific/Honolulu', 'Pacific/Auckland']) {
  process.env.TZ = zone;
  for (const [raw, year, month, day] of [
    ['2017-11-29T02:00:00.000Z', 2017, 11, 29],
    ['2017-01-01T02:00:00.000Z', 2017, 1, 1],
    ['2004-01-12T02:00:00.000Z', 2004, 1, 12],
    ['1994-10-30T02:00:00.000Z', 1994, 10, 30],
    ['2026-12-15', 2026, 12, 15],
    ['2000-02-29T00:00:00Z', 2000, 2, 29],
  ] as const) {
    const date = employeeCivilDate(raw) as unknown as Date;
    assert.equal((employeeCalendarPayload({birthday:date}) as any).birthday, `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`);
    assert.deepEqual([date.getFullYear(), date.getMonth() + 1, date.getDate()], [year, month, day], zone);
  }
  const source = { birthday: '2004-01-12T02:00:00Z', lastExam: '2026-12-15T02:00:00Z', hierarchyHistory: [{startDate:'2017-01-01T02:00:00Z'}] };
  const converted = employeeCalendarFields(source);
  assert.equal(converted.lastExam, source.lastExam);
  assert.equal(source.birthday, '2004-01-12T02:00:00Z');
  assert.notEqual(converted.hierarchyHistory, source.hierarchyHistory);
  for (const blank of [null, undefined, '']) assert.equal(employeeCivilDate(blank), blank);
  assert.deepEqual(employeeHistoryCalendarFields({startDate:null}), {startDate:null});
  assert.equal(employeeCivilDate('2026-02-30'), '2026-02-30');
}
console.log('Employee civil date regression checks passed across five time zones.');

assert.deepEqual(employeeCalendarPayload({birthday:null}), {birthday:null});
assert.throws(()=>employeeCalendarPayload({birthday:new Date('invalid')}));
assert.throws(()=>employeeCalendarPayload({birthday:'2026-02-30'}));
