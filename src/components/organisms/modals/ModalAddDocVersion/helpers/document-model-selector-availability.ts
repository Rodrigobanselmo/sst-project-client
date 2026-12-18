import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import {
  DocumentModelClassificationEnum as C,
  getDocumentModelFilterDisabledReason,
  toggleDocumentModelClassificationFilter,
} from 'project/enum/document-model-classification.enum';

import {
  AvailableDocumentApplication,
  documentApplicationRequirement,
  documentModelApplicationDisabledReason,
  documentModelEstablishmentDisabledReason,
} from './document-application-policy';

export type CatalogStatus = 'loading' | 'error' | 'ready';
export type ApplicationStatus = 'loading' | 'error' | 'ready';

export type SelectorContext = {
  documentType?: DocumentTypeEnum;
  workspaceId?: string;
  workspaceIsOwner?: boolean;
  applications: AvailableDocumentApplication[];
  applicationsStatus: ApplicationStatus;
  selectedApplicationId?: string | null;
  catalogStatus: CatalogStatus;
};

export type ChipAvailability = {
  disabled: boolean;
  reason?: string;
  count: number | null;
};

export type SelectorNotice =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'empty-catalog' }
  | { kind: 'combination' }
  | { kind: 'eligibility'; reason: string }
  | { kind: 'ready'; count: number };

export const COMBINATION_EMPTY_MESSAGE =
  'Nenhum modelo atende às classificações selecionadas. A ausência vem dessa combinação, não de um formulário psicossocial.';

const FRPS_TAGS = [C.COM_FRPS, C.COPSOQ_III, C.NAO_COPSOQ_III];

function matchesWorkspace(model: IDocumentModel, workspaceId?: string) {
  if (!workspaceId) return true;
  const bound = model.builderWorkspaceId;
  return !bound || bound === workspaceId;
}

function matchesClassifications(model: IDocumentModel, active: C[]) {
  if (!active.length) return true;
  const tags = model.classifications ?? [];
  if (active.includes(C.SEM_NR18) && tags.includes(C.NR18)) return false;
  const positive = active.filter((tag) => tag !== C.SEM_NR18);
  if (!positive.length) return true;
  const both = model.contentMetadata?.establishmentProfile === 'BOTH';
  return positive.every(
    (tag) =>
      tags.includes(tag) ||
      (both && (tag === C.TERCEIROS || tag === C.ESTABELECIMENTO_PROPRIO)),
  );
}

function inScope(model: IDocumentModel, ctx: SelectorContext) {
  if (ctx.documentType && model.type !== ctx.documentType) return false;
  return matchesWorkspace(model, ctx.workspaceId);
}

export function selectionBlockReason(
  model: Pick<IDocumentModel, 'type' | 'classifications' | 'contentMetadata'>,
  ctx: SelectorContext,
) {
  return (
    documentModelEstablishmentDisabledReason(model, ctx.workspaceIsOwner) ||
    documentModelApplicationDisabledReason(
      model,
      ctx.applications,
      ctx.applicationsStatus,
      ctx.selectedApplicationId,
    )
  );
}

export function catalogMatches(models: IDocumentModel[], active: C[], ctx: SelectorContext) {
  return models.filter(
    (model) => inScope(model, ctx) && matchesClassifications(model, active),
  );
}

export function selectableModels(models: IDocumentModel[], active: C[], ctx: SelectorContext) {
  return catalogMatches(models, active, ctx).filter(
    (model) => !selectionBlockReason(model, ctx),
  );
}

function firstBlockReason(models: IDocumentModel[], ctx: SelectorContext) {
  for (const model of models) {
    const reason = selectionBlockReason(model, ctx);
    if (reason) return reason;
  }
  return undefined;
}

export function chipAvailability(
  models: IDocumentModel[],
  active: C[],
  tag: C,
  ctx: SelectorContext,
): ChipAvailability {
  const selected = active.includes(tag);
  if (ctx.catalogStatus !== 'ready') {
    return {
      disabled: !selected,
      reason: selected
        ? undefined
        : ctx.catalogStatus === 'error'
          ? 'Não foi possível consultar os modelos.'
          : 'Consultando os modelos disponíveis…',
      count: null,
    };
  }
  if (selected) {
    return { disabled: false, count: selectableModels(models, active, ctx).length };
  }
  const pairReason = getDocumentModelFilterDisabledReason(active, tag, ctx.documentType);
  if (pairReason) return { disabled: true, reason: pairReason, count: null };
  const next = toggleDocumentModelClassificationFilter(active, tag, ctx.documentType);
  const nextCatalog = catalogMatches(models, next, ctx);
  const nextSelectable = nextCatalog.filter((model) => !selectionBlockReason(model, ctx));
  if (nextSelectable.length > 0) return { disabled: false, count: nextSelectable.length };
  if (nextCatalog.length === 0) {
    return {
      disabled: true,
      reason: 'Nenhum modelo reúne esta classificação com os filtros atuais.',
      count: 0,
    };
  }
  return {
    disabled: true,
    reason:
      firstBlockReason(nextCatalog, ctx) ??
      'Nenhum modelo desta classificação está disponível para seleção.',
    count: 0,
  };
}

export function selectorNotice(
  models: IDocumentModel[],
  active: C[],
  ctx: SelectorContext,
): SelectorNotice {
  if (ctx.catalogStatus === 'loading') return { kind: 'loading' };
  if (ctx.catalogStatus === 'error') return { kind: 'error' };
  const base = catalogMatches(models, [], ctx);
  if (base.length === 0) return { kind: 'empty-catalog' };
  const currentCatalog = catalogMatches(models, active, ctx);
  const currentSelectable = currentCatalog.filter((model) => !selectionBlockReason(model, ctx));
  if (currentSelectable.length > 0) return { kind: 'ready', count: currentSelectable.length };
  if (currentCatalog.length === 0) return { kind: 'combination' };
  return {
    kind: 'eligibility',
    reason:
      firstBlockReason(currentCatalog, ctx) ??
      'Nenhum modelo está disponível para seleção.',
  };
}

export function frpsNoticePertinent(
  active: C[],
  chosen?: Pick<IDocumentModel, 'type' | 'classifications' | 'contentMetadata'> | null,
) {
  if (chosen && documentApplicationRequirement(chosen).required) return true;
  return active.some((tag) => FRPS_TAGS.includes(tag));
}

export function openCatalogCount(models: IDocumentModel[], ctx: SelectorContext) {
  if (ctx.catalogStatus !== 'ready') return null;
  return selectableModels(models, [], ctx).length;
}

export function selectedModelRemainsEligible(
  model: Pick<IDocumentModel, 'id'> | null | undefined,
  models: IDocumentModel[],
  active: C[],
  ctx: SelectorContext,
) {
  if (!model?.id) return false;
  if (ctx.catalogStatus !== 'ready') return true;
  return selectableModels(models, active, ctx).some((item) => item.id === model.id);
}

export function canClearClassificationFilters(active: C[]) {
  return active.length > 0;
}

export function clearUserClassificationFilters<T extends { model: IDocumentModel | null }>(
  draft: T,
  models: IDocumentModel[],
  ctx: SelectorContext,
): T & { filters: C[] } {
  const filters: C[] = [];
  const model =
    draft.model && selectedModelRemainsEligible(draft.model, models, filters, ctx)
      ? draft.model
      : null;
  return { ...draft, filters, model };
}
