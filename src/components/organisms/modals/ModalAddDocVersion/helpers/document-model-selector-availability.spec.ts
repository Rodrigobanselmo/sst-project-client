/**
 * Executar:
 * npx tsx src/components/organisms/modals/ModalAddDocVersion/helpers/document-model-selector-availability.spec.ts
 */
import assert from 'node:assert/strict';

import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { DocumentTypeEnum as T } from 'project/enum/document.enums';
import { DocumentModelClassificationEnum as C } from 'project/enum/document-model-classification.enum';

import {
  canClearClassificationFilters,
  chipAvailability,
  clearUserClassificationFilters,
  COMBINATION_EMPTY_MESSAGE,
  frpsNoticePertinent,
  selectedModelRemainsEligible,
  selectableModels,
  selectorNotice,
} from './document-model-selector-availability';
import { toggleDocumentModelClassificationFilter } from 'project/enum/document-model-classification.enum';

const model = (
  id: number,
  classifications: C[],
  extra: Partial<IDocumentModel> = {},
): IDocumentModel =>
  ({
    id,
    name: `Modelo ${id}`,
    type: T.PGR,
    classifications,
    ...extra,
  }) as IDocumentModel;

const catalog = [
  model(1, [C.GRO_PGR, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COMPLETO, C.COM_VISITA_DE_CAMPO]),
  model(2, [C.SOMENTE_PGR, C.SEM_FRPS, C.TERCEIROS, C.SIMPLIFICADO, C.COM_VISITA_DE_CAMPO]),
  model(3, [C.GRO_PGR, C.COM_FRPS, C.COPSOQ_III, C.ESTABELECIMENTO_PROPRIO, C.COMPLETO, C.COM_VISITA_DE_CAMPO]),
];

const ready = {
  documentType: T.PGR,
  workspaceIsOwner: true,
  applications: [] as { id: string; method?: 'COPSOQ_III' | 'OTHER'; documentEligible?: boolean }[],
  applicationsStatus: 'ready' as const,
  catalogStatus: 'ready' as const,
};

assert.equal(selectableModels(catalog, [], ready).length, 1);
assert.equal(
  selectableModels(catalog, [C.GRO_PGR, C.COMPLETO, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COM_VISITA_DE_CAMPO], ready).length,
  1,
);
assert.equal(
  selectableModels(catalog, [C.SOMENTE_PGR, C.SIMPLIFICADO, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COM_VISITA_DE_CAMPO], ready).length,
  0,
);

const blocked = chipAvailability(
  catalog,
  [C.SOMENTE_PGR, C.SIMPLIFICADO, C.SEM_FRPS],
  C.ESTABELECIMENTO_PROPRIO,
  ready,
);
assert.equal(blocked.disabled, true);
assert.equal(blocked.count, 0);
assert.match(blocked.reason || '', /Nenhum modelo reúne/);

const selected = chipAvailability(
  catalog,
  [C.SOMENTE_PGR, C.SIMPLIFICADO, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COM_VISITA_DE_CAMPO],
  C.ESTABELECIMENTO_PROPRIO,
  ready,
);
assert.equal(selected.disabled, false);
assert.equal(selected.count, 0);

const visit = chipAvailability(catalog, [C.GRO_PGR, C.COMPLETO], C.COM_VISITA_DE_CAMPO, ready);
assert.equal(visit.disabled, false);
assert.equal(visit.count, 1);

assert.equal(
  selectorNotice(catalog, [C.SOMENTE_PGR, C.SIMPLIFICADO, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COM_VISITA_DE_CAMPO], ready).kind,
  'combination',
);
assert.equal(selectorNotice(catalog, [], { ...ready, catalogStatus: 'error' }).kind, 'error');
assert.equal(selectorNotice(catalog, [], { ...ready, catalogStatus: 'loading' }).kind, 'loading');
assert.equal(selectorNotice([], [], ready).kind, 'empty-catalog');

const frpsOnly = selectorNotice(catalog, [C.COM_FRPS, C.COPSOQ_III], ready);
assert.equal(frpsOnly.kind, 'eligibility');
assert.match(frpsOnly.kind === 'eligibility' ? frpsOnly.reason : '', /formulário psicossocial/);

const open = [{ id: 'open', method: 'COPSOQ_III' as const, documentEligible: false }];
const inProgress = selectorNotice(catalog, [C.COM_FRPS, C.COPSOQ_III], { ...ready, applications: open });
assert.equal(inProgress.kind, 'eligibility');
assert.match(inProgress.kind === 'eligibility' ? inProgress.reason : '', /encerrada/);

assert.equal(frpsNoticePertinent([C.SEM_FRPS], model(1, [C.SEM_FRPS])), false);
assert.equal(
  frpsNoticePertinent([], model(3, [C.COM_FRPS], { contentMetadata: { requiresPsychosocialApplication: true, method: 'COPSOQ_III', evidence: [], derivedClassifications: [], issues: [] } })),
  true,
);
assert.equal(selectorNotice(catalog, [C.SEM_FRPS], { ...ready, catalogStatus: 'error' }).kind, 'error');

const withoutNr = model(1, [C.GRO_PGR, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COMPLETO, C.COM_VISITA_DE_CAMPO]);
const withNr = model(4, [C.GRO_PGR, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COMPLETO, C.COM_VISITA_DE_CAMPO, C.NR18]);
const nrCatalog = [withoutNr, withNr];
assert.deepEqual(selectableModels(nrCatalog, [C.SEM_NR18], ready).map((item) => item.id), [1]);
assert.deepEqual(selectableModels(nrCatalog, [C.NR18, C.GRO_PGR, C.COMPLETO], ready).map((item) => item.id), [4]);
assert.equal(chipAvailability(nrCatalog, [], C.SEM_NR18, ready).disabled, false);
assert.equal(chipAvailability(nrCatalog, [C.NR18, C.GRO_PGR, C.COMPLETO], C.SEM_NR18, ready).count, 1);
const switched = toggleDocumentModelClassificationFilter([C.NR18, C.GRO_PGR, C.COMPLETO], C.SEM_NR18, T.PGR);
assert.ok(switched.includes(C.SEM_NR18));
assert.ok(!switched.includes(C.NR18));
assert.equal(selectedModelRemainsEligible(withoutNr, nrCatalog, switched, ready), true);
assert.equal(selectedModelRemainsEligible(withNr, nrCatalog, switched, ready), false);
assert.equal(selectedModelRemainsEligible(withoutNr, nrCatalog, [C.BACKUP], ready), false);

const restored = [C.SOMENTE_PGR, C.SIMPLIFICADO, C.SEM_FRPS, C.ESTABELECIMENTO_PROPRIO, C.COM_VISITA_DE_CAMPO];
const restoredNotice = selectorNotice(nrCatalog, restored, ready);
assert.equal(restoredNotice.kind, 'combination');
assert.equal(COMBINATION_EMPTY_MESSAGE.includes('combinação'), true);
assert.equal(canClearClassificationFilters(restored), true);
const revision = {
  name: 'PGR SEFAZ',
  description: 'Revisão anual',
  elaboratedBy: 'elaborador',
  model: model(99, restored),
  filters: restored,
};
const cleared = clearUserClassificationFilters(revision, nrCatalog, ready);
assert.deepEqual(cleared.filters, []);
assert.equal(cleared.model, null);
assert.equal(cleared.name, revision.name);
assert.equal(cleared.description, revision.description);
assert.equal(cleared.elaboratedBy, revision.elaboratedBy);
assert.equal(selectorNotice(nrCatalog, cleared.filters, ready).kind, 'ready');
const kept = clearUserClassificationFilters({ ...revision, model: withoutNr, filters: [C.SEM_NR18] }, nrCatalog, ready);
assert.equal(kept.model?.id, withoutNr.id);
assert.equal(kept.name, revision.name);
assert.equal(canClearClassificationFilters([]), false);

const comFrps = chipAvailability(catalog, [], C.COM_FRPS, ready);
assert.equal(comFrps.disabled, true);
assert.equal(comFrps.count, 0);
assert.equal(chipAvailability(catalog, [], C.SEM_FRPS, ready).disabled, false);
const eligible = [{ id: 'aplicacao', method: 'COPSOQ_III' as const, documentEligible: true }];
const withApplication = { ...ready, applications: eligible };
assert.equal(chipAvailability(catalog, [], C.COM_FRPS, withApplication).disabled, false);
assert.equal(chipAvailability(catalog, [], C.SEM_FRPS, withApplication).disabled, false);
assert.ok(selectableModels(catalog, [C.SEM_FRPS], withApplication).some((item) => item.id === 1));
assert.equal(selectedModelRemainsEligible(catalog[2], catalog, [C.COM_FRPS, C.COPSOQ_III], ready), false);
assert.equal(selectedModelRemainsEligible(catalog[0], catalog, [C.SEM_FRPS], withApplication), true);

console.log('document-model-selector-availability.spec.ts ok');
