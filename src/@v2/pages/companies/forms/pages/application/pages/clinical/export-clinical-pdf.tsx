import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { clinicalView, ClinicalDashboard } from './clinical-model';
import { ClinicalReportDocument } from './ClinicalReportDocument';

export async function exportClinicalPdf(data: ClinicalDashboard) {
  const blob = await pdf(<ClinicalReportDocument data={data} view={clinicalView(data)} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'relatorio-individual-confidencial.pdf';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
