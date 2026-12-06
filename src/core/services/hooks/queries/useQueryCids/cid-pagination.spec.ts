import assert from 'node:assert/strict';
import {
  getNextCidOffset,
  mergeCidPages,
  cidWheelDestination,
} from './cid-pagination';
const first = { data: [{ cid: 'A000' }, { cid: 'A001' }], count: 5 };
const second = { data: [{ cid: 'A001' }, { cid: 'A002' }], count: 5 };
assert.equal(getNextCidOffset(first, [first]), 2);
assert.equal(getNextCidOffset(second, [first, second]), 4);
assert.equal(getNextCidOffset({ data: [], count: 5 }, [first]), undefined);
const last = { data: [{ cid: 'A003' }], count: 5 };
assert.equal(getNextCidOffset(last, [first, second, last]), undefined);
assert.deepEqual(
  mergeCidPages([first, second, last]).map((x) => x.cid),
  ['A000', 'A001', 'A002', 'A003'],
);
assert.equal(cidWheelDestination(1, 680, 1000, 320, false), undefined);
assert.equal(cidWheelDestination(1, 680, 1000, 320, true), 0);
assert.equal(cidWheelDestination(-1, 0, 1000, 320, true), 680);
assert.equal(cidWheelDestination(1, 100, 1000, 320, true), undefined);
assert.equal(cidWheelDestination(1, 0, 100, 320, true), undefined);
console.log('CID pagination: OK');

assert.equal(
  getNextCidOffset(
    { data: [{ cid: 'A' }, { cid: 'B' }] },
    [{ data: [{ cid: 'A' }, { cid: 'B' }] }],
    2,
  ),
  2,
);
assert.equal(
  getNextCidOffset(
    { data: [{ cid: 'C' }] },
    [{ data: [{ cid: 'A' }, { cid: 'B' }] }, { data: [{ cid: 'C' }] }],
    2,
  ),
  undefined,
);
assert.equal(
  getNextCidOffset(
    { data: [] },
    [{ data: [{ cid: 'A' }, { cid: 'B' }] }, { data: [] }],
    2,
  ),
  undefined,
);
