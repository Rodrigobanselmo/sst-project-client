import React from 'react';
import type { DocumentProps } from '@react-pdf/renderer';
import type { IndicatorRadarPage } from 'components/pdfs/documents/formIndicatorsRadar/formIndicatorsRadar.pdf';

export async function exportFormRadarPdfInBrowser(
  {
    byDimension,
    snapshot,
    ...meta
  }: {
    byDimension: boolean;
    snapshot: IndicatorRadarPage;
    applicationName: string;
    formName: string;
    groupingLabel?: string | null;
  },
  onProgress?: (message: string) => void,
) {
  onProgress?.('Preparando os gráficos do radar...');
  const [{ pdf }, { default: PdfFormIndicatorsRadar }] = await Promise.all([
    import('@react-pdf/renderer'),
    import(
      'components/pdfs/documents/formIndicatorsRadar/formIndicatorsRadar.pdf'
    ),
  ]);
  const pages: IndicatorRadarPage[] = [snapshot];

  onProgress?.('Renderizando PDF dos radares...');
  const title = byDimension
    ? 'Indicadores - Radar por dimensões'
    : 'Indicadores - Radar por escalas';
  const issuedAt = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());
  const element = React.createElement(PdfFormIndicatorsRadar, {
    ...meta,
    title,
    issuedAt,
    pages,
  });
  const blob = await pdf(element as React.ReactElement<DocumentProps>).toBlob();

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = byDimension
    ? 'relatorio-indicadores-radar-dimensoes.pdf'
    : 'relatorio-indicadores-radar-escalas.pdf';
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
