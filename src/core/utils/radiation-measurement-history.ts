import { Annex5RadiologicalAssessment, validAnnex5Assessment } from './annex5-radiological-assessment';
/** Measurement history without effective periods. Only the API creates audit metadata. */
export type RadiationMeasurement = {
  type: 'RADIATION'; doseFB: string; doseEye: string; doseSkin: string; doseHand: string; doseFBPublic: string; doseEyePublic: string; doseSkinPublic: string;
  measuredOn: string; selectedMeasurement: string; selectionReason: string;
  radiologicalAssessment?: Annex5RadiologicalAssessment;
};
export type RadiationMeasurementChange = {
  intent: 'CORRECTION' | 'NEW_MEASUREMENT'; expectedCurrent: string; reason?: string;
};
export type RadiationMeasurementTimeline = {
  version: 1; revision: number; recordedAt: string | null; actorId?: number;
  history: Array<{ measurement: RadiationMeasurement; revision: number;
    recordedAt: string | null; actorId?: number; replacedAt: string;
    replacedById?: number; change: RadiationMeasurementChange['intent']; reason: string }>;
};
export const radiationDoseFields = ['doseFB', 'doseEye', 'doseSkin', 'doseHand', 'doseFBPublic', 'doseEyePublic', 'doseSkinPublic'] as const;
export function radiationMeasurement(q: any): RadiationMeasurement {
  return { type: q?.type, ...Object.fromEntries(radiationDoseFields.map(k => [k, String(q?.[k] ?? '')])),
    measuredOn: q?.measuredOn || '', selectedMeasurement: q?.selectedMeasurement || '',
    selectionReason: q?.selectionReason || '', ...(q?.radiologicalAssessment !== undefined ? { radiologicalAssessment: q.radiologicalAssessment } : {}) } as RadiationMeasurement;
}
export function hasRadiationMeasurement(q: any) {
  return q?.type === 'RADIATION' && radiationDoseFields.some(k => q[k] !== undefined && String(q[k]).trim() !== '');
}
export function radiationMeasurementFingerprint(q: any) {
  return JSON.stringify([radiationMeasurement(q), q?.radiationMeasurementTimeline?.revision || 0]);
}
export function applyRadiationMeasurementHistory(previous: any, incoming: any, actorId?: number, now = new Date().toISOString()): any {
  if (incoming?.type !== 'RADIATION') throw Error('Tipo de medição de radiação ionizante inválido.');
  for (const field of radiationDoseFields) {
    if (incoming[field] != null && !['string', 'number'].includes(typeof incoming[field])) throw Error('Resultado de dose inválido.');
  }
  for (const field of ['measuredOn', 'selectedMeasurement', 'selectionReason']) {
    if (incoming[field] != null && (typeof incoming[field] !== 'string' || incoming[field].length > 8000)) throw Error('Dados complementares da medição inválidos.');
  }
  if (incoming.radiologicalAssessment !== undefined && !validAnnex5Assessment(incoming.radiologicalAssessment)) throw Error('Contexto radiológico inválido. Revise os campos da avaliação.');
  const next = radiationMeasurement(incoming);
  for (const field of radiationDoseFields) {
    if (next[field] && !/^\d+(\.\d+)?$/.test(next[field])) throw Error('Informe valores de radiação ionizante válidos, positivos ou zero.');
  }
  if (!hasRadiationMeasurement(next)) throw Error('Informe ao menos um resultado de radiação ionizante.');
  if (next.measuredOn) {
    const date = new Date(next.measuredOn + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(next.measuredOn) || !Number.isFinite(+date) || date.toISOString().slice(0,10) !== next.measuredOn) throw Error('Data da medição inválida.');
  }
  const timeline: RadiationMeasurementTimeline = previous?.radiationMeasurementTimeline?.version === 1
    ? JSON.parse(JSON.stringify(previous.radiationMeasurementTimeline))
    : { version: 1, revision: 0, recordedAt: null, history: [] };
  const change = incoming.radiationMeasurementChange as RadiationMeasurementChange | undefined;
  const exists = hasRadiationMeasurement(previous);
  const changed = radiationMeasurementChanges(previous, next).length > 0;
  if (exists && (changed || change)) {
    if (!change || !['CORRECTION','NEW_MEASUREMENT'].includes(change.intent)) throw Error('Escolha substituir o registro atual ou adicionar nova medição mantendo o histórico.');
    if (change.expectedCurrent !== radiationMeasurementFingerprint(previous)) throw Error('A medição mudou em outra edição. Reabra o modal antes de salvar.');
    if (previous.type !== next.type) throw Error('O tipo de radiação ionizante mudou. Reabra a medição.');
    if (change.reason !== undefined && (typeof change.reason !== 'string' || change.reason.length > 2000)) throw Error('Observação da alteração inválida.');
    if (changed) timeline.history.push({ measurement: radiationMeasurement(previous), revision: timeline.revision,
      recordedAt: timeline.recordedAt, ...(timeline.actorId && { actorId: timeline.actorId }),
      replacedAt: now, ...(actorId && { replacedById: actorId }), change: change.intent, reason: change.reason || '' });
  }
  if (!exists || changed) {
    timeline.revision += 1; timeline.recordedAt = now;
    delete timeline.actorId;
    if (actorId) timeline.actorId = actorId;
  }
  const result = { ...incoming, radiationMeasurementTimeline: timeline };
  delete result.radiationMeasurementChange;
  return result;
}

const radiationHistoryLabels: Record<string,string> = {
 doseFB:'Corpo inteiro — ocupacional',doseEye:'Cristalino — ocupacional',doseSkin:'Pele — ocupacional',doseHand:'Mãos e pés — ocupacional',doseFBPublic:'Corpo inteiro — público',doseEyePublic:'Cristalino — público',doseSkinPublic:'Pele — público',
 measuredOn:'Data da medição',selectedMeasurement:'Referência anterior',selectionReason:'Observações gerais',regime:'Regime',year:'Ano-calendário',reference:'Documento / relatório',method:'Método',representativeness:'Descrição técnica anterior',scopeComplete:'Confirmação anterior de abrangência',commonPeriod:'Período comum',period:'Período',basis:'Fundamento quinquenal',previousAnnualDoses:'Doses anuais anteriores',applicability:'Aplicabilidade anterior',resultMethods:'Técnica específica',
};
function historyFields(q:any) {
 const measurement=radiationMeasurement(q), fields:Record<string,string>={};
 const visit=(value:any,path:string[]=[])=>{
  if(value && typeof value==='object' && !Array.isArray(value)){
   Object.keys(value).sort().forEach(key=>{if(key!=='version')visit(value[key],[...path,key]);});return;
  }
  if(value==null || value==='' || value===false || (Array.isArray(value)&&!value.some(Boolean)))return;
  const key=path.join('.');
  fields[key]=radiationDoseFields.includes(path[0] as any) ? String(Number(value)) : Array.isArray(value)?value.join(' / '):String(value);
 };
 visit(measurement);return fields;
}
/** Compares consecutive snapshots; never rewrites legacy history. */
export function radiationMeasurementChanges(before:any,after:any) {
 const a=historyFields(before),b=historyFields(after);
 return [...new Set([...Object.keys(a),...Object.keys(b)])].sort().filter(key=>a[key]!==b[key]).map(key=>({
  key,label:key.split('.').filter(part=>!['radiologicalAssessment','results'].includes(part)).map(part=>radiationHistoryLabels[part]||part).join(' — '),
  before:radiationHistoryValue(key,a[key]),after:radiationHistoryValue(key,b[key]),
 }));
}

function radiationHistoryValue(key:string,value:string|undefined) {
 if(!value)return 'Não informado';
 if(radiationDoseFields.includes(key as any))return value.replace('.',',')+' mSv';
 if(key==='measuredOn' && /^\d{4}-\d{2}-\d{2}$/.test(value))return value.split('-').reverse().join('/');
 return ({ANNUAL:'Anual — ano-calendário',FIVE_YEAR:'Quinquenal — cinco anos consecutivos',PLANNED_2025:'Exposição planejada — ANSN 3.01 / Resolução CNEN 344/2025',OTHER:'Outro regime ou edição',APPLICABLE:'Aplicável',NOT_APPLICABLE:'Não aplicável',true:'Sim',false:'Não'} as Record<string,string>)[value]||value;
}
