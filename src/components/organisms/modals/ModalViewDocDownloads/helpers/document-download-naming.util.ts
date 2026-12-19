export type DocumentDownloadNamingMode =
  | 'automatic'
  | 'identification'
  | 'custom';

export type DocumentDownloadNamingChoice = {
  mode: DocumentDownloadNamingMode;
  customName: string;
};

export const DOCUMENT_DOWNLOAD_NAMING_OPTIONS: Array<{
  value: DocumentDownloadNamingMode;
  label: string;
}> = [
  { value: 'automatic', label: 'Nomenclatura automática' },
  { value: 'identification', label: 'Identificação do documento' },
  { value: 'custom', label: 'Nome personalizado' },
];

export function appendDocumentDownloadNaming(
  url: string,
  choice: DocumentDownloadNamingChoice,
): string {
  const [path, query = ''] = url.split('?');
  const params = new URLSearchParams(query);
  params.set('naming', choice.mode);
  if (choice.mode === 'custom' && choice.customName.trim()) {
    params.set('customName', choice.customName.trim());
  } else {
    params.delete('customName');
  }
  const serialized = params.toString();
  return serialized ? `${path}?${serialized}` : path;
}

export function buildDocumentDownloadFilenamePreviewUrl(params: {
  docId: string;
  companyId: string;
  choice: DocumentDownloadNamingChoice;
  suffix?: string | null;
  attachmentId?: string | null;
}): string {
  const search = new URLSearchParams();
  search.set('naming', params.choice.mode);
  if (params.choice.mode === 'custom' && params.choice.customName.trim()) {
    search.set('customName', params.choice.customName.trim());
  }
  if (params.suffix) search.set('suffix', params.suffix);
  if (params.attachmentId) search.set('attachmentId', params.attachmentId);
  return `/documents/base/download-filename/${params.docId}/${params.companyId}?${search.toString()}`;
}
