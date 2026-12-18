import { DocumentTypeEnum } from 'project/enum/document.enums';

export enum DocumentModelClassificationEnum {
  GRO_PGR = 'GRO_PGR',
  SOMENTE_PGR = 'SOMENTE_PGR',
  COM_FRPS = 'COM_FRPS',
  SEM_FRPS = 'SEM_FRPS',
  COPSOQ_III = 'COPSOQ_III',
  NAO_COPSOQ_III = 'NAO_COPSOQ_III',
  NR18 = 'NR18',
  /** Filtro do seletor. Não é gravado no modelo: deriva da ausência de NR18. */
  SEM_NR18 = 'SEM_NR18',
  TERCEIROS = 'TERCEIROS',
  SIMPLIFICADO = 'SIMPLIFICADO',
  BACKUP = 'BACKUP',
  COMPLETO = 'COMPLETO',
  ESTABELECIMENTO_PROPRIO = 'ESTABELECIMENTO_PROPRIO',
  COM_VISITA_DE_CAMPO = 'COM_VISITA_DE_CAMPO',
  DADOS_FORNECIDOS = 'DADOS_FORNECIDOS',
  MATRIZ_PADRAO = 'MATRIZ_PADRAO',
  MATRIZ_CUSTOM = 'MATRIZ_CUSTOM',
}

const ALL_DOCUMENT_TYPES = Object.values(DocumentTypeEnum);

export type DocumentModelClassificationMeta = {
  value: DocumentModelClassificationEnum;
  label: string;
  shortLabel: string;
  documentTypes: DocumentTypeEnum[];
};

/** Metadados das classificações padrão (espelhar API: document-model-classification-applicability). */
export const documentModelClassificationMap: Record<
  DocumentModelClassificationEnum,
  DocumentModelClassificationMeta
> = {
  [DocumentModelClassificationEnum.GRO_PGR]: {
    value: DocumentModelClassificationEnum.GRO_PGR,
    label: 'GRO/PGR',
    shortLabel: 'GRO/PGR',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.SOMENTE_PGR]: {
    value: DocumentModelClassificationEnum.SOMENTE_PGR,
    label: 'Somente PGR',
    shortLabel: 'Somente PGR',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.COM_FRPS]: {
    value: DocumentModelClassificationEnum.COM_FRPS,
    label: 'Com FRPS',
    shortLabel: 'Com FRPS',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.SEM_FRPS]: {
    value: DocumentModelClassificationEnum.SEM_FRPS,
    label: 'Sem FRPS',
    shortLabel: 'Sem FRPS',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.COPSOQ_III]: {
    value: DocumentModelClassificationEnum.COPSOQ_III,
    label: 'COPSOQ III',
    shortLabel: 'COPSOQ III',
    documentTypes: [DocumentTypeEnum.PGR, DocumentTypeEnum.FRPS],
  },
  [DocumentModelClassificationEnum.NAO_COPSOQ_III]: {
    value: DocumentModelClassificationEnum.NAO_COPSOQ_III,
    label: 'Outro método psicossocial',
    shortLabel: 'Outros métodos',
    documentTypes: [DocumentTypeEnum.PGR, DocumentTypeEnum.FRPS],
  },
  [DocumentModelClassificationEnum.NR18]: {
    value: DocumentModelClassificationEnum.NR18,
    label: 'NR-18',
    shortLabel: 'NR-18',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.SEM_NR18]: {
    value: DocumentModelClassificationEnum.SEM_NR18,
    label: 'Sem NR-18',
    shortLabel: 'Sem NR-18',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.TERCEIROS]: {
    value: DocumentModelClassificationEnum.TERCEIROS,
    label: 'Terceiros',
    shortLabel: 'Terceiros',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.SIMPLIFICADO]: {
    value: DocumentModelClassificationEnum.SIMPLIFICADO,
    label: 'Simplificado',
    shortLabel: 'Simplificado',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.BACKUP]: {
    value: DocumentModelClassificationEnum.BACKUP,
    label: 'Backup',
    shortLabel: 'Backup',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.COMPLETO]: {
    value: DocumentModelClassificationEnum.COMPLETO,
    label: 'Completo',
    shortLabel: 'Completo',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO]: {
    value: DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO,
    label: 'Estabelecimento Próprio',
    shortLabel: 'Estab. Próprio',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.COM_VISITA_DE_CAMPO]: {
    value: DocumentModelClassificationEnum.COM_VISITA_DE_CAMPO,
    label: 'Com Visita de Campo',
    shortLabel: 'Com Visita de Campo',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.DADOS_FORNECIDOS]: {
    value: DocumentModelClassificationEnum.DADOS_FORNECIDOS,
    label: 'Dados Fornecidos',
    shortLabel: 'Dados Fornecidos',
    documentTypes: ALL_DOCUMENT_TYPES,
  },
  [DocumentModelClassificationEnum.MATRIZ_PADRAO]: {
    value: DocumentModelClassificationEnum.MATRIZ_PADRAO,
    label: 'Matriz Padrão',
    shortLabel: 'Matriz Padrão',
    documentTypes: [DocumentTypeEnum.PGR],
  },
  [DocumentModelClassificationEnum.MATRIZ_CUSTOM]: {
    value: DocumentModelClassificationEnum.MATRIZ_CUSTOM,
    label: 'Matriz Custom',
    shortLabel: 'Matriz Custom',
    documentTypes: [DocumentTypeEnum.PGR],
  },
};

/** Ordem visual dos chips (pares excludentes lado a lado). */
export const DOCUMENT_MODEL_CLASSIFICATION_DISPLAY_ORDER: DocumentModelClassificationEnum[] =
  [
    DocumentModelClassificationEnum.GRO_PGR,
    DocumentModelClassificationEnum.SOMENTE_PGR,
    DocumentModelClassificationEnum.COM_FRPS,
    DocumentModelClassificationEnum.SEM_FRPS,
    DocumentModelClassificationEnum.COPSOQ_III,
    DocumentModelClassificationEnum.NAO_COPSOQ_III,
    DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO,
    DocumentModelClassificationEnum.TERCEIROS,
    DocumentModelClassificationEnum.SIMPLIFICADO,
    DocumentModelClassificationEnum.COMPLETO,
    DocumentModelClassificationEnum.COM_VISITA_DE_CAMPO,
    DocumentModelClassificationEnum.DADOS_FORNECIDOS,
    DocumentModelClassificationEnum.NR18,
    DocumentModelClassificationEnum.SEM_NR18,
    DocumentModelClassificationEnum.BACKUP,
    DocumentModelClassificationEnum.MATRIZ_PADRAO,
    DocumentModelClassificationEnum.MATRIZ_CUSTOM,
  ];

export const documentModelClassificationList =
  DOCUMENT_MODEL_CLASSIFICATION_DISPLAY_ORDER.map(
    (value) => documentModelClassificationMap[value],
  );

export function isClassificationApplicableToDocumentType(
  classification: DocumentModelClassificationEnum,
  documentType: DocumentTypeEnum,
): boolean {
  return documentModelClassificationMap[classification].documentTypes.includes(
    documentType,
  );
}

export function isSelectorOnlyClassification(
  classification: DocumentModelClassificationEnum,
): boolean {
  return classification === DocumentModelClassificationEnum.SEM_NR18;
}

export function getDocumentModelClassificationsForType(
  documentType?: DocumentTypeEnum,
): DocumentModelClassificationMeta[] {
  const source = documentModelClassificationList.filter(
    (item) => !isSelectorOnlyClassification(item.value),
  );
  if (!documentType) return source;
  return source.filter((item) => item.documentTypes.includes(documentType));
}

/** Classificações do seletor de versão, incluindo filtros derivados que não são gravados. */
export function getDocumentModelSelectorClassificationsForType(
  documentType?: DocumentTypeEnum,
): DocumentModelClassificationMeta[] {
  if (!documentType) return documentModelClassificationList;
  return documentModelClassificationList.filter((item) =>
    item.documentTypes.includes(documentType),
  );
}

export function filterClassificationsForDocumentType(
  classifications: DocumentModelClassificationEnum[] | undefined | null,
  documentType?: DocumentTypeEnum,
): DocumentModelClassificationEnum[] {
  const normalized = normalizeDocumentModelClassifications(classifications);
  if (!documentType) return normalized;
  return normalized.filter((item) =>
    isClassificationApplicableToDocumentType(item, documentType),
  );
}

const MUTUALLY_EXCLUSIVE: Partial<
  Record<DocumentModelClassificationEnum, DocumentModelClassificationEnum>
> = {
  [DocumentModelClassificationEnum.GRO_PGR]:
    DocumentModelClassificationEnum.SOMENTE_PGR,
  [DocumentModelClassificationEnum.SOMENTE_PGR]:
    DocumentModelClassificationEnum.GRO_PGR,
  [DocumentModelClassificationEnum.COM_FRPS]:
    DocumentModelClassificationEnum.SEM_FRPS,
  [DocumentModelClassificationEnum.SEM_FRPS]:
    DocumentModelClassificationEnum.COM_FRPS,
  [DocumentModelClassificationEnum.COPSOQ_III]:
    DocumentModelClassificationEnum.NAO_COPSOQ_III,
  [DocumentModelClassificationEnum.NAO_COPSOQ_III]:
    DocumentModelClassificationEnum.COPSOQ_III,
  [DocumentModelClassificationEnum.COMPLETO]:
    DocumentModelClassificationEnum.SIMPLIFICADO,
  [DocumentModelClassificationEnum.SIMPLIFICADO]:
    DocumentModelClassificationEnum.COMPLETO,
  [DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO]:
    DocumentModelClassificationEnum.TERCEIROS,
  [DocumentModelClassificationEnum.TERCEIROS]:
    DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO,
  [DocumentModelClassificationEnum.COM_VISITA_DE_CAMPO]:
    DocumentModelClassificationEnum.DADOS_FORNECIDOS,
  [DocumentModelClassificationEnum.DADOS_FORNECIDOS]:
    DocumentModelClassificationEnum.COM_VISITA_DE_CAMPO,
  [DocumentModelClassificationEnum.MATRIZ_PADRAO]:
    DocumentModelClassificationEnum.MATRIZ_CUSTOM,
  [DocumentModelClassificationEnum.MATRIZ_CUSTOM]:
    DocumentModelClassificationEnum.MATRIZ_PADRAO,
  [DocumentModelClassificationEnum.NR18]:
    DocumentModelClassificationEnum.SEM_NR18,
  [DocumentModelClassificationEnum.SEM_NR18]:
    DocumentModelClassificationEnum.NR18,
};

/** Modelo contém todas as classificações ativas (interseção / AND). Sem NR-18 exige a ausência de NR-18. */
export function documentModelMatchesClassificationFilters(
  classifications: DocumentModelClassificationEnum[] | undefined,
  active: DocumentModelClassificationEnum[],
): boolean {
  if (!active.length) return true;
  const tags = classifications ?? [];
  const C = DocumentModelClassificationEnum;
  if (active.includes(C.SEM_NR18) && tags.includes(C.NR18)) return false;
  const positive = active.filter((item) => item !== C.SEM_NR18);
  if (!positive.length) return true;
  if (!tags.length) return false;
  return positive.every((item) => tags.includes(item));
}

/** Alterna um filtro na lista ativa com o mesmo toggle excludente da edição. */
export function toggleDocumentModelClassificationFilter(
  active: DocumentModelClassificationEnum[],
  value: DocumentModelClassificationEnum,
  documentType?: DocumentTypeEnum,
): DocumentModelClassificationEnum[] {
  if (documentType !== DocumentTypeEnum.PGR)
    return toggleDocumentModelClassification(active, value);
  if (getDocumentModelFilterDisabledReason(active, value, documentType)) return active;
  const C = DocumentModelClassificationEnum;
  const complete = [C.GRO_PGR, C.COMPLETO];
  const simplified = [C.SOMENTE_PGR, C.SIMPLIFICADO];
  const pair = complete.includes(value) ? complete : simplified.includes(value) ? simplified : undefined;
  if (pair) {
    if (active.includes(value))
      return active.filter((tag) => !pair.includes(tag) && !(complete.includes(value) && tag === C.NR18));
    const opposite = pair === complete ? simplified : complete;
    return [...new Set([...active.filter((tag) => !opposite.includes(tag)), ...pair])];
  }
  if (value === C.NR18 && !active.includes(value))
    return [...new Set([...active.filter((tag) => tag !== C.SEM_NR18), C.NR18, ...complete])];
  if (value === C.SEM_NR18 && !active.includes(value))
    return [...new Set([...active.filter((tag) => tag !== C.NR18), C.SEM_NR18])];
  return toggleDocumentModelClassification(active, value);
}

/** Filter dependencies describe the current PGR catalogue; they do not rewrite model tags. */
export function getDocumentModelFilterDisabledReason(
  active: DocumentModelClassificationEnum[],
  value: DocumentModelClassificationEnum,
  documentType?: DocumentTypeEnum,
): string | undefined {
  if (documentType !== DocumentTypeEnum.PGR || active.includes(value)) return undefined;
  const C = DocumentModelClassificationEnum;
  const complete = active.includes(C.GRO_PGR) || active.includes(C.COMPLETO) || active.includes(C.NR18);
  const simplified = active.includes(C.SOMENTE_PGR) || active.includes(C.SIMPLIFICADO);
  if (complete && [C.SOMENTE_PGR, C.SIMPLIFICADO].includes(value))
    return 'GRO/PGR e NR-18 utilizam modelos completos. Desmarque a seleção atual para escolher Somente PGR / Simplificado.';
  if (simplified && [C.GRO_PGR, C.COMPLETO, C.NR18].includes(value))
    return 'Somente PGR utiliza modelos simplificados. Desmarque a seleção atual para escolher GRO/PGR / Completo ou NR-18.';
  return undefined;
}

const MUTUALLY_EXCLUSIVE_PAIRS: [
  DocumentModelClassificationEnum,
  DocumentModelClassificationEnum,
][] = [
  [
    DocumentModelClassificationEnum.GRO_PGR,
    DocumentModelClassificationEnum.SOMENTE_PGR,
  ],
  [
    DocumentModelClassificationEnum.COM_FRPS,
    DocumentModelClassificationEnum.SEM_FRPS,
  ],
  [
    DocumentModelClassificationEnum.COPSOQ_III,
    DocumentModelClassificationEnum.NAO_COPSOQ_III,
  ],
  [
    DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO,
    DocumentModelClassificationEnum.TERCEIROS,
  ],
  [
    DocumentModelClassificationEnum.SIMPLIFICADO,
    DocumentModelClassificationEnum.COMPLETO,
  ],
  [
    DocumentModelClassificationEnum.COM_VISITA_DE_CAMPO,
    DocumentModelClassificationEnum.DADOS_FORNECIDOS,
  ],
  [
    DocumentModelClassificationEnum.MATRIZ_PADRAO,
    DocumentModelClassificationEnum.MATRIZ_CUSTOM,
  ],
  [
    DocumentModelClassificationEnum.NR18,
    DocumentModelClassificationEnum.SEM_NR18,
  ],
];

/** Garante array válido vindo da API ou do estado do formulário. */
export function normalizeDocumentModelClassifications(
  classifications?: DocumentModelClassificationEnum[] | null,
): DocumentModelClassificationEnum[] {
  if (!classifications?.length) return [];
  if (!Array.isArray(classifications)) return [];
  return [...new Set(classifications)];
}

/** Retorna mensagem de erro se houver par excludente; caso contrário, null. */
export function getDocumentModelClassificationConflict(
  classifications: DocumentModelClassificationEnum[],
  documentType?: DocumentTypeEnum,
): string | null {
  const normalized = normalizeDocumentModelClassifications(classifications);
  const set = new Set(normalized);

  if (documentType) {
    for (const classification of normalized) {
      if (
        !isClassificationApplicableToDocumentType(classification, documentType)
      ) {
        return `A classificação ${documentModelClassificationMap[classification].shortLabel} não é válida para o tipo ${documentType}.`;
      }
    }
  }

  for (const [a, b] of MUTUALLY_EXCLUSIVE_PAIRS) {
    if (set.has(a) && set.has(b)) {
      return `Classificações incompatíveis: não é possível combinar ${documentModelClassificationMap[a].shortLabel} com ${documentModelClassificationMap[b].shortLabel}.`;
    }
  }

  return null;
}

export function toggleDocumentModelClassification(
  current: DocumentModelClassificationEnum[] | undefined,
  value: DocumentModelClassificationEnum,
): DocumentModelClassificationEnum[] {
  const list = [...(current || [])];
  const index = list.indexOf(value);

  if (index >= 0) {
    list.splice(index, 1);
    return list;
  }

  const conflict = MUTUALLY_EXCLUSIVE[value];
  const withoutConflict = conflict
    ? list.filter((item) => item !== conflict)
    : list;

  return [...withoutConflict, value];
}

export function getExclusivePairsHintForDocumentType(
  documentType?: DocumentTypeEnum,
): string {
  const applicable = new Set(
    getDocumentModelClassificationsForType(documentType).map(
      (item) => item.value,
    ),
  );

  const hints = MUTUALLY_EXCLUSIVE_PAIRS.filter(
    ([a, b]) => applicable.has(a) && applicable.has(b),
  ).map(
    ([a, b]) =>
      `${documentModelClassificationMap[a].shortLabel} ↔ ${documentModelClassificationMap[b].shortLabel}`,
  );

  return hints.length ? hints.join('; ') : '';
}

export function sortClassificationsForDisplay(
  classifications: DocumentModelClassificationEnum[] | undefined | null,
): DocumentModelClassificationEnum[] {
  const order = new Map(
    DOCUMENT_MODEL_CLASSIFICATION_DISPLAY_ORDER.map((value, index) => [
      value,
      index,
    ]),
  );

  return normalizeDocumentModelClassifications(classifications).sort(
    (a, b) =>
      (order.get(a) ?? Number.MAX_SAFE_INTEGER) -
      (order.get(b) ?? Number.MAX_SAFE_INTEGER),
  );
}
