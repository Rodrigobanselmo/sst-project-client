import { api } from 'core/services/apiClient';
export type Item = Record<
  | 'tipo'
  | 'descricao'
  | 'marca'
  | 'modelo'
  | 'serie'
  | 'patrimonio'
  | 'estado'
  | 'laboratorio'
  | 'certificado'
  | 'data'
  | 'anos',
  string
>;
export type Equipment = { id: string; revision: number; details: Item };
export const equipmentUrl = (company: string, workspace: string) =>
  'v2/companies/' +
  company +
  '/workspaces/' +
  workspace +
  '/ho-field-assessments/equipment';
export async function loadEquipment(url: string) {
  return (await api.get<Equipment[]>(url)).data;
}
export const br = (s: string) => s.split('-').reverse().join('/');
export function expires(x: Item) {
  if (!x.data) return '—';
  const d = new Date(x.data + 'T00:00:00Z');
  const month = d.getUTCMonth();
  d.setUTCFullYear(d.getUTCFullYear() + Number(x.anos));
  if (d.getUTCMonth() !== month) d.setUTCDate(0);
  return br(d.toISOString().slice(0, 10));
}
