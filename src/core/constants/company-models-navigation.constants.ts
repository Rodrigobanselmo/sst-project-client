export const COMPANY_MODELS_PATHNAME =
  '/dashboard/empresas/[companyId]/programas-laudos/modelos';
export const COMPANY_MODEL_DETAIL_PATHNAME = `${COMPANY_MODELS_PATHNAME}/[modelId]`;
export const COMPANY_PGR_BUILDER_PATHNAME = `${COMPANY_MODELS_PATHNAME}/pgr/criar`;
export const COMPANY_OS_MODEL_PATHNAME = '/dashboard/empresas/[companyId]/os';
export const COMPANY_MODELS_LABEL = 'Gestão de modelos';
export const COMPANY_PGR_BUILDER_LABEL = 'Criar modelo de PGR';
export const isCompanyModelsPathname = (pathname: string) =>
  pathname === COMPANY_OS_MODEL_PATHNAME ||
  pathname === COMPANY_MODELS_PATHNAME ||
  pathname.startsWith(`${COMPANY_MODELS_PATHNAME}/`);
export function getCompanyModelsPath(companyId: string) {
  return COMPANY_MODELS_PATHNAME.replace('[companyId]', companyId);
}
export function getCompanyModelPath(
  companyId: string,
  modelId: string | number,
) {
  return `${getCompanyModelsPath(companyId)}/${modelId}`;
}
export function getCompanyPgrBuilderPath(companyId: string) {
  return COMPANY_PGR_BUILDER_PATHNAME.replace('[companyId]', companyId);
}

export const DOCUMENT_MODEL_TYPES = [
  { id: 'PGR', label: 'PGR' },
  { id: 'PCSMO', label: 'PCMSO' },
  { id: 'PERICULOSIDADE', label: 'Periculosidade' },
  { id: 'INSALUBRIDADE', label: 'Insalubridade' },
  { id: 'LTCAT', label: 'LTCAT' },
  { id: 'FRPS', label: 'FRPS' },
  { id: 'OS', label: 'OS — Ordem de Serviço' },
  { id: 'OTHER', label: 'Outros documentos' },
];
export function resolveDocumentModelType(value: unknown) {
  return (
    DOCUMENT_MODEL_TYPES.find((item) => item.id === value) ||
    DOCUMENT_MODEL_TYPES[0]
  );
}
export function getCompanyModelsTypePath(companyId: string, type: string) {
  if (type === 'OS')
    return COMPANY_OS_MODEL_PATHNAME.replace('[companyId]', companyId);
  return `${getCompanyModelsPath(companyId)}?modelType=${resolveDocumentModelType(type).id}`;
}

export type ModelScope = 'company' | 'system';
export const resolveModelScope = (value: unknown): ModelScope =>
  value === 'system' ? 'system' : 'company';
export function withModelScope(path: string, scope: ModelScope) {
  return scope === 'system'
    ? `${path}${path.includes('?') ? '&' : '?'}modelScope=system`
    : path;
}

export const SYSTEM_OS_COMPANY_ID = 'b8635456-334e-4d6e-ac43-cfe5663aee17';
