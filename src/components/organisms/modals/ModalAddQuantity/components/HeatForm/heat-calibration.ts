function validDay(day: string) {
  const date = new Date(day + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === day
    ? day
    : '';
}

export function calibrationSummary(text: string, collection = '') {
  const measuredOn = validDay(collection);
  const read = (pattern: RegExp) => {
    const matches = text.match(pattern);
    if (matches?.length !== 1) return '';
    const day = matches[0].match(/\d{2}\/\d{2}\/\d{4}$/)?.[0];
    return day ? validDay(day.split('/').reverse().join('-')) : '';
  };
  const start = read(/\bcalibração\s*(?:em|:)?\s*\d{2}\/\d{2}\/\d{4}\b/gi);
  const end = read(/\bvencimento\s*(?:em|:)?\s*\d{2}\/\d{2}\/\d{4}\b/gi);
  const br = (day: string) => day.split('-').reverse().join('/');
  const dates = { collection: br(measuredOn), calibration: br(start) };
  const warning = (message: string) => ({
    ...dates,
    status: 'warning' as const,
    message,
  });
  const missing = (message: string) => ({
    ...dates,
    status: 'info' as const,
    message,
  });
  if (start && end && end < start)
    return warning(
      'O vencimento antecede a calibração. Confira as datas do certificado.',
    );
  if (!measuredOn)
    return missing(
      'Confira a data da coleta no item 1.1 para comparar com o certificado.',
    );
  if (start && measuredOn < start)
    return warning(
      `A calibração de ${br(start)} é posterior à coleta de ${br(measuredOn)}. Confira qual certificado se aplicava na data da coleta.`,
    );
  if (end && measuredOn > end)
    return warning(
      `O certificado venceu em ${br(end)}, antes da coleta de ${br(measuredOn)}. Confira o certificado utilizado.`,
    );
  if (!start || !end)
    return missing(
      'Não foi possível identificar todas as datas. Confira manualmente a calibração e o vencimento na data da coleta.',
    );
  return {
    ...dates,
    status: 'success' as const,
    message: `A coleta ocorreu entre a calibração e o vencimento em ${br(end)}. A compatibilidade das datas, por si só, não comprova a conformidade metrológica.`,
  };
}

export function meterIdentity(instrument: string) {
  const name = instrument.trim();
  const parts = name.split(' · ');
  const structured =
    parts.length >= 3 && /^Série .+/.test(parts[parts.length - 1]);
  const description = structured ? parts[0] : name;
  const category = /^medidor de (?:e?stress[e]?) térmico$/i.test(description)
    ? 'Medidor de estresse térmico'
    : description || 'Medidor não informado';
  return {
    category,
    identification: structured ? parts.slice(1).join(' · ') : name,
  };
}
