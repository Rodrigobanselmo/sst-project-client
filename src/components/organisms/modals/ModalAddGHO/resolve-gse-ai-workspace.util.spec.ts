import assert from 'node:assert/strict';
import { resolveGseAiWorkspaceId } from './resolve-gse-ai-workspace.util';
assert.equal(resolveGseAiWorkspaceId(['a', 'b'], 'b'), 'b');
assert.equal(resolveGseAiWorkspaceId(['a', 'b']), undefined);
assert.equal(resolveGseAiWorkspaceId(['a', 'b'], 'foreign'), undefined);
assert.equal(resolveGseAiWorkspaceId(['a', 'a']), 'a');
assert.equal(resolveGseAiWorkspaceId([]), undefined);
assert.equal(resolveGseAiWorkspaceId([], 'a'), undefined);
assert.equal(resolveGseAiWorkspaceId(['a', 'b'], 'a,b'), undefined);
console.log(
  'GSE AI workspace: valid selection, single scope and ambiguous/foreign scope guards passed.',
);
