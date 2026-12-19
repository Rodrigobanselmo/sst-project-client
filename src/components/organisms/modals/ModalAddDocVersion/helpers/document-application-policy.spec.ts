import assert from 'node:assert/strict';
import { DocumentTypeEnum as T } from 'project/enum/document.enums';
import { DocumentModelClassificationEnum as C } from 'project/enum/document-model-classification.enum';
import {
  documentModelApplicationDisabledReason as reason,
  documentApplicationRequirement,
  dropUnavailableFrpsFilters,
  normalizeDocumentApplicationClassifications,
} from './document-application-policy';
const withFrps = { type: T.PGR, classifications: [C.COM_FRPS] };
const copsoq = { type: T.PGR, classifications: [C.COM_FRPS, C.COPSOQ_III] };
const withoutFrps = { type: T.PGR, classifications: [C.SEM_FRPS] };
const applications = [
  { id: 'other', method: 'OTHER' as const, documentEligible: true },
  { id: 'copsoq', method: 'COPSOQ_III' as const, documentEligible: true },
];
assert.ok(reason(withFrps, [], 'ready'));
assert.ok(reason(copsoq, [], 'ready'));
assert.equal(reason(withoutFrps, [], 'ready'), undefined);
assert.equal(reason(withoutFrps, applications, 'ready', 'copsoq'), undefined);
assert.equal(reason(copsoq, applications, 'ready', 'copsoq'), undefined);
assert.ok(reason(copsoq, applications, 'ready', 'other'));
assert.ok(reason(copsoq, [applications[0]], 'ready'));
assert.equal(reason(withFrps, [applications[0]], 'ready'), undefined);
assert.ok(reason(withFrps, [], 'loading'));
assert.ok(reason(withFrps, [], 'error'));
assert.equal(reason(withoutFrps, [], 'error'), undefined);
assert.equal(
  documentApplicationRequirement({
    ...withoutFrps,
    contentMetadata: {
      requiresPsychosocialApplication: true,
      method: null,
      evidence: ['FRPS_METHOD_SCALES_TABLE'],
      derivedClassifications: [C.COM_FRPS],
      issues: [],
    },
  }).excludes,
  false,
);
console.log('Document application policy: all assertions passed');

assert.deepEqual(
  normalizeDocumentApplicationClassifications(
    [C.COPSOQ_III, C.SEM_FRPS],
    [C.COM_FRPS, C.COPSOQ_III],
    T.PGR,
  ),
  [C.SEM_FRPS],
);
assert.deepEqual(
  normalizeDocumentApplicationClassifications(
    [C.SEM_FRPS, C.COPSOQ_III],
    [C.SEM_FRPS],
    T.PGR,
  ),
  [C.COPSOQ_III, C.COM_FRPS],
);

// Establishment identity is independent from application availability.
import { documentModelEstablishmentDisabledReason as establishmentReason } from './document-application-policy';
assert.match(
  establishmentReason({ type: T.PGR, classifications: [C.TERCEIROS] }, true)!,
  /próprio/,
);
assert.match(
  establishmentReason(
    { type: T.PGR, classifications: [C.ESTABELECIMENTO_PROPRIO] },
    false,
  )!,
  /terceiro/,
);
assert.equal(
  establishmentReason({ type: T.PGR, classifications: [C.TERCEIROS] }, false),
  undefined,
);
assert.equal(
  establishmentReason(
    {
      type: T.PGR,
      contentMetadata: {
        requiresPsychosocialApplication: false,
        method: null,
        evidence: [],
        derivedClassifications: [],
        issues: [],
        establishmentProfile: 'BOTH',
      },
    },
    true,
  ),
  undefined,
);

// Presence of a matching instrument does not authorize its unfinished results.
const openCopsoq = { id: 'open', method: 'COPSOQ_III' as const, documentEligible: false };
assert.match(reason(copsoq, [openCopsoq], 'ready')!, /encerrada/);
assert.equal(reason(copsoq, [openCopsoq, applications[1]], 'ready'), undefined);
assert.match(reason(copsoq, [openCopsoq, applications[1]], 'ready', 'open')!, /não foi encerrada/);
assert.equal(reason(withoutFrps, [openCopsoq], 'ready'), undefined);
assert.equal(reason(copsoq, [{ ...openCopsoq, documentEligible: true }], 'ready'), undefined);
assert.match(reason(withFrps, [], 'ready')!, /estabelecimento/);

const kept = [C.SEM_FRPS, C.COMPLETO];
assert.deepEqual(dropUnavailableFrpsFilters([C.COM_FRPS, C.COPSOQ_III, ...kept], 0, 'ready', T.PGR), kept);
assert.deepEqual(dropUnavailableFrpsFilters([C.SEM_FRPS], 1, 'ready', T.PGR), [C.SEM_FRPS]);
assert.deepEqual(dropUnavailableFrpsFilters([C.COM_FRPS], 1, 'ready', T.PGR), [C.COM_FRPS]);
assert.deepEqual(dropUnavailableFrpsFilters([C.COM_FRPS], 0, 'loading', T.PGR), [C.COM_FRPS]);
assert.deepEqual(dropUnavailableFrpsFilters([C.COM_FRPS], 0, 'ready', T.FRPS), [C.COM_FRPS]);
