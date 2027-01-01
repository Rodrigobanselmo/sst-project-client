import { api } from 'core/services/apiClient';

export class ModelFileError extends Error {}

export async function modelFile(
  url: string,
  body: object,
  progress?: (label: string) => void,
) {
  progress?.('Preparando o modelo…');
  const response = await api
    .post<Blob>(url, body, {
      responseType: 'blob',
      timeout: 360000,
      onDownloadProgress: (event: ProgressEvent) => {
        if (event.loaded > 1024)
          progress?.(
            'Recebendo o arquivo · ' + (event.loaded / 1e6).toFixed(1) + ' MB',
          );
        else
          progress?.(
            event.loaded >= 256
              ? 'Convertendo o modelo em PDF…'
              : 'Processando o documento…',
          );
      },
    })
    .catch(async (error) => {
      if (error.code === 'ECONNABORTED')
        throw new ModelFileError('Tempo de espera esgotado. Tente novamente.');
      if (error.response?.data instanceof Blob) {
        const detail = await error.response.data
          .slice(0, 65536)
          .text()
          .then(JSON.parse)
          .catch(() => null);
        if (detail?.error === true && detail.message)
          throw new ModelFileError(detail.message);
      }
      throw error;
    });
  const blob = response.data;
  const prefix = new Uint8Array(await blob.slice(0, 65536).arrayBuffer());
  const end = prefix.indexOf(10);
  if (end < 0)
    throw new ModelFileError('Resposta incompleta. Tente novamente.');
  const meta = JSON.parse(new TextDecoder().decode(prefix.subarray(0, end)));
  if (meta.error) throw new ModelFileError(meta.message);
  const file = blob.slice(end + 1);
  if (!file.size || file.size !== meta.size)
    throw new ModelFileError('Transferência incompleta. Tente novamente.');
  return {
    file,
    digest: meta.digest as string,
    previewNotices: meta.previewNotices as string[] | undefined,
  };
}
