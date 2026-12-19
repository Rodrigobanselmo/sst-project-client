import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { DocumentModelClassificationEnum as C } from 'project/enum/document-model-classification.enum';
import { DocumentTypeEnum } from 'project/enum/document.enums';

export type ApplicationMethod = 'COPSOQ_III' | 'OTHER';
export type AvailableDocumentApplication = {
  id: string;
  method?: ApplicationMethod;
  documentEligible?: boolean;
};

export function documentApplicationRequirement(
  model?: Pick<IDocumentModel, 'type' | 'classifications' | 'contentMetadata'>,
) {
  const tags = model?.classifications ?? [];
  const supported =
    model?.type === DocumentTypeEnum.PGR ||
    model?.type === DocumentTypeEnum.FRPS;
  return {
    required:
      supported &&
      (model?.contentMetadata?.requiresPsychosocialApplication === true ||
        model?.type === DocumentTypeEnum.FRPS ||
        tags.includes(C.COM_FRPS) ||
        tags.includes(C.COPSOQ_III)),
    method:
      model?.contentMetadata?.method ??
      (tags.includes(C.COPSOQ_III)
        ? 'COPSOQ_III'
        : tags.includes(C.NAO_COPSOQ_III)
          ? 'OTHER'
          : null),
    excludes:
      tags.includes(C.SEM_FRPS) &&
      !model?.contentMetadata?.requiresPsychosocialApplication,
  };
}

export function documentModelApplicationDisabledReason(
  model: Pick<IDocumentModel, 'type' | 'classifications' | 'contentMetadata'>,
  applications: AvailableDocumentApplication[],
  status: 'loading' | 'error' | 'ready',
  selectedApplicationId?: string | null,
): string | undefined {
  const requirement = documentApplicationRequirement(model);
  if (!requirement.required) return undefined;
  if (status === 'loading')
    return 'Consultando as aplicações psicossociais do estabelecimento…';
  if (status === 'error')
    return 'Não foi possível verificar as aplicações. Tente novamente.';
  if (!applications.length)
    return 'Aplique um formulário psicossocial neste estabelecimento para utilizar este modelo.';
  const compatible = applications.filter(
    (application) =>
      !requirement.method || application.method === requirement.method,
  );
  if (!compatible.length)
    return requirement.method === 'COPSOQ_III'
      ? 'Este estabelecimento não possui uma aplicação COPSOQ III compatível.'
      : 'Este estabelecimento não possui uma aplicação de outro método compatível.';
  const eligible = compatible.filter((application) => application.documentEligible === true);
  if (!eligible.length)
    return 'Este modelo exige uma aplicação psicossocial compatível encerrada. Encerre uma aplicação do método exigido ou utilize um modelo Sem FRPS. Aplicações em andamento só podem ser usadas quando a configuração de resultados parciais estiver habilitada.';
  const selected = applications.find(
    (application) => application.id === selectedApplicationId,
  );
  if (selected && requirement.method && selected.method !== requirement.method)
    return 'O método da aplicação selecionada é incompatível com este modelo.';
  if (selected && selected.documentEligible !== true)
    return 'A aplicação selecionada ainda não foi encerrada e não permite resultados parciais. Selecione uma aplicação encerrada ou outro modelo.';
  return undefined;
}

const FRPS_SELECTION_TAGS = [C.COM_FRPS, C.COPSOQ_III, C.NAO_COPSOQ_III];

/** Sem aplicação elegível no estabelecimento, Com FRPS sai da seleção. Não acrescenta Com FRPS quando existe aplicação. */
export function dropUnavailableFrpsFilters(
  selections: C[],
  eligibleApplicationCount: number,
  status: 'loading' | 'error' | 'ready',
  type?: DocumentTypeEnum,
): C[] {
  if (status !== 'ready' || type !== DocumentTypeEnum.PGR || eligibleApplicationCount > 0) return selections;
  return selections.filter((tag) => !FRPS_SELECTION_TAGS.includes(tag));
}

export function normalizeDocumentApplicationClassifications(
  next: C[],
  previous: C[],
  type?: DocumentTypeEnum,
): C[] {
  if (type !== DocumentTypeEnum.PGR && type !== DocumentTypeEnum.FRPS)
    return next;
  const methodTags = [C.COPSOQ_III, C.NAO_COPSOQ_III];
  if (next.includes(C.SEM_FRPS) && !previous.includes(C.SEM_FRPS))
    return next.filter(
      (tag) => tag !== C.COM_FRPS && !methodTags.includes(tag),
    );
  if (
    next.includes(C.COM_FRPS) ||
    next.some((tag) => methodTags.includes(tag))
  ) {
    const tags = next.filter((tag) => tag !== C.SEM_FRPS);
    if (type === DocumentTypeEnum.PGR && !tags.includes(C.COM_FRPS))
      tags.push(C.COM_FRPS);
    return tags;
  }
  return next;
}

export function documentModelEstablishmentDisabledReason(
  model: Pick<IDocumentModel, 'type' | 'classifications' | 'contentMetadata'>,
  workspaceIsOwner?: boolean,
): string | undefined {
  if (model.contentMetadata?.visitProfile === 'CONFLICT')
    return 'O modelo contém declarações contraditórias sobre visita de campo.';
  if (workspaceIsOwner === undefined) return undefined;
  const profile = model.contentMetadata?.establishmentProfile;
  if (profile === 'BOTH') return undefined;
  const tags = model.classifications ?? [];
  const thirdOnly = profile === 'THIRD_PARTY' || tags.includes(C.TERCEIROS);
  const ownOnly = !profile && tags.includes(C.ESTABELECIMENTO_PROPRIO);
  if (workspaceIsOwner && thirdOnly)
    return 'O estabelecimento está cadastrado como próprio. Este modelo exige estabelecimento de terceiros.';
  if (!workspaceIsOwner && ownOnly)
    return 'O estabelecimento está cadastrado como terceiro. Este modelo exige estabelecimento próprio.';
  return undefined;
}
