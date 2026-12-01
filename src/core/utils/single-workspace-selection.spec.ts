import assert from 'node:assert/strict';
import { singleWorkspaceIdToSelect } from './single-workspace-selection';
import { prepareWorkspaceProbabilityWrite } from './workspace-probability-evaluation.util';

const resolve = (workspaceIds: string[], selectedWorkspaceId?: string, isLoading = false) => singleWorkspaceIdToSelect({ workspaceIds, selectedWorkspaceId, isLoading });
assert.equal(resolve(['cordebras']), 'cordebras', 'A sole establishment must be a concrete scope');
assert.equal(resolve(['cordebras'], undefined, true), undefined, 'Do not select incomplete lookup data');
assert.equal(resolve([]), undefined);
assert.equal(resolve(['one', 'two']), undefined, 'Do not guess a scope for multiple establishments');
assert.equal(resolve(['one', 'two'], 'two'), undefined, 'Preserve an explicit selection');
assert.equal(resolve(['cordebras'], 'cordebras'), undefined, 'Do not repeat navigation');
assert.deepEqual(prepareWorkspaceProbabilityWrite({ values: { probability: 3 }, headerWorkspaceId: resolve(['cordebras']) }), { ok: true, values: { probability: 3, workspaceId: 'cordebras' } });
assert.equal(prepareWorkspaceProbabilityWrite({ values: { probability: 3 }, headerWorkspaceId: resolve(['one', 'two']) }).ok, false, 'Ambiguous GSE writes must remain blocked');
console.log('single-workspace-selection.spec.ts OK');
