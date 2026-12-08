import assert from 'node:assert/strict';
import { RiskAiStateWriter } from './risk-ai-state-writer';
import type { DurableSnapshot } from './risk-ai-state.service';
const base: DurableSnapshot = {
  suggestions: [],
  existingRiskReviews: [],
  addedRiskIds: [],
  dismissedRiskIds: [],
  modifiedRisks: {},
  userGuidance: '',
  expandedSuggestionIds: [],
  appliedModularSuggestionKeys: [],
  dismissedModularSuggestionKeys: [],
  hasAnalyzed: true,
};
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
async function main() {
  const restored: DurableSnapshot = {
    ...base,
    existingRiskReviews: [
      {
        riskId: 'risk',
        name: 'Synthetic',
        suggestions: [],
        current: { probability: 3, generateSources: ['source'] },
      },
    ],
  };
  const databaseOrder = JSON.parse(
    JSON.stringify(restored, (_key, value) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.entries(value).reverse())
        : value,
    ),
  );
  let redundantWrites = 0;
  const restoredWriter = new RiskAiStateWriter(
    5,
    databaseOrder,
    async () => {
      redundantWrites++;
      return { revision: 6 };
    },
    () => {},
  );
  restoredWriter.save(restored);
  await tick();
  assert.equal(
    redundantWrites,
    0,
    'JSONB key ordering must not produce an edit or advance the revision',
  );
  const calls: Array<{ revision: number; snapshot: DurableSnapshot }> = [];
  let resolveWrite!: (value: { revision: number }) => void;
  const states: string[] = [];
  const writer = new RiskAiStateWriter(
    3,
    base,
    (revision, snapshot) => {
      calls.push({ revision, snapshot });
      return new Promise((resolve) => {
        resolveWrite = resolve;
      });
    },
    (state) => states.push(state.status),
  );
  writer.save({ ...base, userGuidance: 'first' });
  writer.save({ ...base, userGuidance: 'second' });
  writer.save({ ...base, userGuidance: 'latest' });
  assert.equal(calls.length, 1);
  resolveWrite({ revision: 4 });
  await tick();
  assert.equal(calls.length, 2);
  assert.equal(calls[1].revision, 4);
  assert.equal(calls[1].snapshot.userGuidance, 'latest');
  writer.observe(); // Navigation detaches UI, but does not cancel persistence.
  resolveWrite({ revision: 5 });
  await tick();
  assert.equal(writer.unsaved, false);
  writer.save({ ...base, userGuidance: 'latest' });
  assert.equal(calls.length, 2);
  let attempt = 0;
  const retry = new RiskAiStateWriter(
    0,
    base,
    async () => {
      if (++attempt === 1) throw { response: { status: 409 } };
      return { revision: 1 };
    },
    (state) => states.push(state.status),
  );
  retry.save({ ...base, dismissedRiskIds: ['risk'] });
  await tick();
  assert.equal(retry.unsaved, true);
  assert.equal(states.at(-1), 'error');
  retry.save({ ...base, dismissedRiskIds: ['risk', 'another'] });
  assert.equal(attempt, 1, 'conflict must not trigger silent retries');
  retry.retry();
  await tick();
  assert.equal(attempt, 2);
  assert.equal(retry.unsaved, false);
  console.log('durable risk AI writer: OK');
}
void main();
