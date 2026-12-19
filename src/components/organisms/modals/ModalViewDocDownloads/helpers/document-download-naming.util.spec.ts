import assert from 'node:assert/strict';

import {
  appendDocumentDownloadNaming,
  buildDocumentDownloadFilenamePreviewUrl,
} from './document-download-naming.util';

assert.equal(
  appendDocumentDownloadNaming(
    '/documents/base/pgr-consolidated/docx/doc/company?profile=essential',
    { mode: 'automatic', customName: '' },
  ),
  '/documents/base/pgr-consolidated/docx/doc/company?profile=essential&naming=automatic',
);

assert.equal(
  appendDocumentDownloadNaming('/documents/base/doc/company', {
    mode: 'custom',
    customName: 'Entrega cliente',
  }),
  '/documents/base/doc/company?naming=custom&customName=Entrega+cliente',
);

assert.equal(
  buildDocumentDownloadFilenamePreviewUrl({
    docId: 'doc',
    companyId: 'company',
    choice: { mode: 'identification', customName: '' },
    suffix: 'Personalizado',
  }),
  '/documents/base/download-filename/doc/company?naming=identification&suffix=Personalizado',
);

console.log('document-download-naming.util.spec.ts ok');
