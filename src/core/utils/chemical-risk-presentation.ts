import {
  annex11ConclusionMeasurement,
  chemicalComparisons,
  chemicalNr15Conclusion,
} from './chemical-measurement';

/** Somente apresentação: não altera resultados, classificação ou histórico. */
export function chemicalRiskPresentation(risk: any, measurement: any) {
  if (!risk || !measurement || measurement.type !== 'QUI') return null;
  const normalized = annex11ConclusionMeasurement(risk, measurement);
  const rows = chemicalComparisons(risk, normalized);
  const valid = rows.filter((row) => row.valid);
  const conclusion = chemicalNr15Conclusion(risk, normalized);
  if (!valid.length)
    return {
      urgent: false,
      tooltip:
        'Não há resultado quantitativo válido para comparar com os limites cadastrados. Consulte ou lance a medição.',
    };
  const relevant = valid.filter(
    (row) =>
      row.criterion.field === 'nr15lt' ||
      row.criterion.type === 'CEILING' ||
      (!conclusion.interruptionRequired && row.criterion.field === 'vmp') ||
      (!conclusion.interruptionRequired && row.exceeded),
  );
  const comparisons = [
    ...new Set(
      (relevant.length ? relevant : valid).map(
        (row) =>
          `${row.criterion.label}: ${row.displayValue} ${row.criterion.unit}; limite ${row.limit} ${row.criterion.unit} — ${row.exceeded ? 'ultrapassado' : !row.bounded && row.value === row.limit ? 'igual ao limite, sem ultrapassagem' : 'não ultrapassado'}.`,
      ),
    ),
  ];
  const ipvs = [...new Set(conclusion.ipvsComparisons.map(row =>
    `IPVS/IDLH — NIOSH: ${row.displayValue} ${row.unit}; limite ${row.limit} ${row.unit} — ${!row.valid ? 'resultado analítico insuficiente para concluir' : row.exceeded ? 'ultrapassado' : row.equal ? 'igual ao limite, sem ultrapassagem' : 'não ultrapassado'}.`,
  ))];
  const missing =
    rows.length > valid.length
      ? ' Há critérios sem resultado válido; a informação se restringe aos critérios avaliados.'
      : '';
  return {
    urgent: conclusion.interruptionRequired,
    tooltip:
      (conclusion.interruptionRequired
        ? `Risco grave e iminente. ${conclusion.interruptionText}\n\n`
        : '') +
      [...comparisons, ...ipvs].join('\n') +
      missing +
      '\nConsulte ou atualize os resultados pela medição.',
  };
}
