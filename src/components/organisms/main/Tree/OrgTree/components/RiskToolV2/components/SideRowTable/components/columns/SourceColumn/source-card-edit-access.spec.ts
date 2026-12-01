import assert from 'node:assert/strict';
import { canEditSourceCard } from './source-card-edit-access';

const allowed = {
  isMaster: false,
  canUpdate: true,
  sourceCompanyId: 'owner',
  userCompanyId: 'owner',
  companyId: 'client',
  system: false,
};
assert.equal(canEditSourceCard(allowed), true);
assert.equal(
  canEditSourceCard({ ...allowed, sourceCompanyId: 'client' }),
  true,
);
assert.equal(
  canEditSourceCard({ ...allowed, sourceCompanyId: 'another-company' }),
  false,
);
assert.equal(
  canEditSourceCard({ ...allowed, sourceCompanyId: undefined }),
  false,
);
assert.equal(canEditSourceCard({ ...allowed, system: true }), false);
assert.equal(canEditSourceCard({ ...allowed, canUpdate: false }), false);
assert.equal(
  canEditSourceCard({ ...allowed, isMaster: true, system: true }),
  true,
);
assert.equal(canEditSourceCard({ ...allowed, readOnly: true }), false);
assert.equal(
  canEditSourceCard({
    ...allowed,
    readOnly: true,
    isMaster: true,
    system: true,
  }),
  false,
);
console.log('source-card-edit-access: permission and ownership checks passed');
