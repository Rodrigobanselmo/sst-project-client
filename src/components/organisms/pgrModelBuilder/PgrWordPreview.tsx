import { Box, Typography } from '@mui/material';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';
import { PgrModelPreview } from './pgr-model-builder.types';

function PrintedPage({
  document,
  number,
  label,
}: {
  document: PDFDocumentProxy;
  number: number;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageRatio, setPageRatio] = useState(210 / 297);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { rootMargin: '400px' },
    );
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let task:
      | ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']>
      | undefined;
    document
      .getPage(number)
      .then((page) => {
        if (cancelled || !canvas.current) return;
        const viewport = page.getViewport({ scale: 1.5 });
        setPageRatio(viewport.width / viewport.height);
        const context = canvas.current.getContext('2d');
        if (!context) return;
        canvas.current.width = viewport.width;
        canvas.current.height = viewport.height;
        task = page.render({ canvasContext: context, viewport });
        return task.promise;
      })
      .catch(() => {
        /* Rendering is cancelled when choices change. */
      });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [document, number, visible]);
  return (
    <Box
      ref={container}
      sx={{
        width: '100%',
        mx: 'auto',
        mb: 8,
        gridColumn: pageRatio > 1 ? '1 / -1' : undefined,
      }}
    >
      <Typography sx={{ color: 'text.secondary', textAlign: 'center', mb: 3 }}>
        Página {number} de {document.numPages}
      </Typography>
      <Box sx={{ aspectRatio: pageRatio, bgcolor: '#fff', boxShadow: 2 }}>
        {visible && <canvas
          ref={canvas}
          aria-label={`Página ${number} de ${document.numPages} — ${label}`}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />}
      </Box>
    </Box>
  );
}

export function PgrWordPreview({ preview, label = 'modelo PGR' }: { preview: PgrModelPreview; label?: string }) {
  return (
    <>
      {preview.previewNotices?.map((notice) => (
        <Typography
          key={notice}
          role="status"
          sx={{ mb: 6, color: 'text.secondary' }}
        >
          {notice}
        </Typography>
      ))}
      <PrintedPdfPreview preview={preview} label={label} adaptiveSpread />
    </>
  );
}

export function PrintedPdfPreview({
  preview,
  label,
  adaptiveSpread = false,
}: {
  preview: Pick<PgrModelPreview, 'pdfBase64' | 'digest' | 'pdfFile'>;
  label: string;
  adaptiveSpread?: boolean;
}) {
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let task:
      | ReturnType<(typeof import('pdfjs-dist'))['getDocument']>
      | undefined;
    setDocument(undefined);
    setError(false);
    import('pdfjs-dist')
      .then(async (pdfjs) => {
        const binary = await preview.pdfFile?.arrayBuffer();
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc =
          '/vendor/pdfjs/pdf.worker-4.10.38.min.mjs';
        task = pdfjs.getDocument({
          data: binary ? new Uint8Array(binary) : Uint8Array.from(atob(preview.pdfBase64), (char) =>
            char.charCodeAt(0),
          ),
          isEvalSupported: false,
        });
        return task.promise;
      })
      .then((value) => {
        if (!cancelled && value) setDocument(value);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [preview]);
  return (
    <Box
      role="region"
      aria-label={`${label} em páginas impressas`}
      sx={{
        height: {
          xs: '70dvh',
          lg: adaptiveSpread
            ? 'max(360px, calc(100dvh - var(--pgr-workspace-top, 165px) - 92px))'
            : 'max(360px, calc(100dvh - var(--pgr-workspace-top, 165px) - 20px))',
        },
        minHeight: { xs: 360, lg: 0 },
        borderRadius: '20px',
        overflow: 'auto',
        bgcolor: 'background.default',
        p: 0,
        scrollbarWidth: 'thin',
        overscrollBehavior: 'contain',
      }}
    >
      {!document && (
        <Typography>
          {error
            ? 'Não foi possível exibir as páginas. Atualize a prévia.'
            : 'Abrindo as páginas do modelo…'}
        </Typography>
      )}
      <Box
        sx={{
          display: 'grid',
          '--printed-page-width':
            'clamp(360px, calc((100dvh - var(--pgr-workspace-top, 165px) - 124px) * 0.7071), 600px)',
          gridTemplateColumns: adaptiveSpread
            ? 'repeat(auto-fit, minmax(min(100%, var(--printed-page-width)), 1fr))'
            : 'minmax(0, 1fr)',
          maxWidth: adaptiveSpread
            ? 'calc(2 * var(--printed-page-width) + 24px)'
            : undefined,
          mx: 'auto',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {document &&
          Array.from({ length: document.numPages }, (_, index) => (
            <PrintedPage
              key={`${preview.digest}:${index}`}
              document={document}
              number={index + 1}
              label={label}
            />
          ))}
      </Box>
    </Box>
  );
}
