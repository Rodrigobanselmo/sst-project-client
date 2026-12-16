/** Employee calendar days are not instants. Keep the API's civil date,
 * including legacy São Paulo DST dates, in the browser's local calendar.
 * Do not apply this conversion to exam times or audit timestamps. */
export function employeeCivilDate<T>(value: T): T {
  if (typeof value !== 'string') return value;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(value);
  if (!match) return value;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d), 12);
  if (date.getFullYear() !== Number(y) || date.getMonth() !== Number(m) - 1 || date.getDate() !== Number(d)) return value;
  return date as T;
}

export function employeeCalendarFields<T extends object>(employee: T): T {
  const row = employee as T & Record<string, any>;
  const result = { ...row };
  for (const field of ['birthday', 'admissionDate', 'demissionDate']) {
    if (field in row) (result as any)[field] = employeeCivilDate(row[field]);
  }
  if (Array.isArray(row.hierarchyHistory)) {
    (result as any).hierarchyHistory = row.hierarchyHistory.map(employeeHistoryCalendarFields);
  }
  return result;
}

export function employeeHistoryCalendarFields<T extends object>(history: T): T {
  const row = history as T & { startDate?: unknown };
  return { ...row, ...(Object.prototype.hasOwnProperty.call(row, 'startDate') ? { startDate: employeeCivilDate(row.startDate) } : {}) };
}

/** Send only the calendar day back to the API. JSON's Date.toISOString()
 * would move the birthday to the previous/next day in some browser zones. */
export function employeeCalendarPayload<T extends object>(data: T): T {
  if (!Object.prototype.hasOwnProperty.call(data, 'birthday')) return data;
  const birthday = (data as any).birthday;
  if (birthday == null || birthday === '') return data;
  let civil: string;
  if (birthday instanceof Date) {
    if (!Number.isFinite(birthday.getTime())) throw new Error('Data de nascimento inválida');
    civil = `${birthday.getFullYear()}-${String(birthday.getMonth() + 1).padStart(2, '0')}-${String(birthday.getDate()).padStart(2, '0')}`;
  } else {
    const match = /^(\d{4}-\d{2}-\d{2})(?:T|$)/.exec(String(birthday));
    if (!match) throw new Error('Data de nascimento inválida');
    const converted = employeeCivilDate(match[1]);
    if (!(converted as any instanceof Date)) throw new Error('Data de nascimento inválida');
    civil = match[1];
  }
  return { ...data, birthday: civil };
}
