import { heatNumber, SensorRow } from './heat-assessment';

export function pasteReadings(
  rows: SensorRow[],
  keys: (keyof SensorRow)[],
  row: number,
  col: number,
  text: string,
) {
  const matrix = text
    .replace(/\r\n?/g, '\n')
    .replace(/\n$/, '')
    .split('\n')
    .map((line) => line.split('\t'));
  if (row + matrix.length > rows.length)
    return {
      error: 'Faltam linhas. Adicione as leituras necessárias antes de colar.',
    };
  if (
    matrix.some(
      (line) =>
        line.length !== matrix[0].length || col + line.length > keys.length,
    )
  )
    return {
      error:
        'Cole apenas as colunas de temperatura, com a mesma quantidade de valores por linha.',
    };
  const next = rows.slice();
  for (const [i, line] of matrix.entries()) {
    const copy = { ...rows[row + i] };
    for (const [j, raw] of line.entries()) {
      const value = raw.trim();
      if (value.length > 30 || heatNumber(value) === null)
        return {
          error:
            'Temperatura inválida na linha ' +
            (i + 1) +
            ', coluna ' +
            (j + 1) +
            ' do bloco copiado. Cole números sem cabeçalhos.',
        };
      copy[keys[col + j]] = value.replace('.', ',');
    }
    next[row + i] = copy;
  }
  return { rows: next };
}

export function nextReadingCell(
  index: number,
  columns: number,
  count: number,
  key: string,
  shift: boolean,
) {
  if (key !== 'Enter' && key !== 'Tab') return null;
  const next = index + (shift ? -1 : 1) * (key === 'Enter' ? columns : 1);
  return next >= 0 && next < count * columns ? next : null;
}
