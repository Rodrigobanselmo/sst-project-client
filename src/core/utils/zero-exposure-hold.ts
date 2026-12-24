import { annex13DeclarationContext, annex13DeclarationReviewed } from './annex13-declaration';
export const ZERO_EXPOSURE_HOLD_REASON = 'Interromper atividades: o atendimento ao regime de nenhuma exposição ainda não foi demonstrado. A liberação exige comprovação técnica da hermetização e da proteção contra contato por qualquer via.';
export const ZERO_EVIDENCE_KINDS = ['VEDACAO', 'ESTANQUEIDADE', 'PROTECAO'] as const;
export type ZeroExposureEvidence = { version: 1; records: { kind: string; reference: string; observedOn: string; findings: string; adequate: boolean }[]; validUntil: string; validated: boolean; reviewContext?: string };
export function isZeroExposureRegime(risk: any): boolean {
 const review = risk?.json?.nr15ChemicalReview;
 return risk?.type === 'QUI' && review?.annex === '13' && review?.status === 'ZERO_EXPOSURE';
}
const today = (now: Date) => now.toISOString().slice(0,10);
const validDate = (v: any) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
export function zeroExposureEvidenceShapeError(e: any): string | undefined {
 if (!e || e.version !== 1 || !Array.isArray(e.records) || e.records.length !== 3 || typeof e.validUntil !== 'string' || typeof e.validated !== 'boolean' || (e.reviewContext !== undefined && (typeof e.reviewContext !== 'string' || e.reviewContext.length > 100000))) return 'Estrutura da comprovação inválida.';
 for (const kind of ZERO_EVIDENCE_KINDS) {
  const records=e.records.filter((r:any)=>r?.kind===kind);
  if (records.length!==1 || typeof records[0].reference!=='string' || records[0].reference.length>1000 || typeof records[0].findings!=='string' || records[0].findings.length>4000 || typeof records[0].observedOn!=='string' || typeof records[0].adequate!=='boolean') return 'Estrutura das evidências inválida.';
 }
}
export function zeroExposureEvidenceError(value: any, now = new Date()): string | undefined {
 const e = value?.annex13Declaration?.zeroExposureEvidence;
 const shape=zeroExposureEvidenceShapeError(e); if(shape) return shape;
 if (!e || e.version !== 1 || !Array.isArray(e.records) || e.records.length !== 3) return 'Identifique as três evidências: integridade das vedações, ensaio de estanqueidade e proteção contra contato por qualquer via.';
 if (!validDate(e.validUntil) || e.validUntil < today(now)) return 'Defina uma validade vigente para a comprovação.';
 for (const kind of ZERO_EVIDENCE_KINDS) {
  const records = e.records.filter((r: any) => r?.kind === kind);
  if (records.length !== 1) return 'Cada requisito deve ter uma evidência identificada, sem duplicações.';
  const r = records[0];
  if (typeof r.reference !== 'string' || r.reference.trim().length < 5 || r.reference.length > 1000 || typeof r.findings !== 'string' || r.findings.trim().length < 20 || r.findings.length > 4000 || !validDate(r.observedOn) || r.observedOn > today(now) || r.observedOn > e.validUntil || r.adequate !== true) return 'Complete a referência documental, a data da verificação, o resultado técnico e a confirmação de atendimento de cada requisito.';
 }
 if (e.validated !== true) return 'O responsável deve validar expressamente as evidências para solicitar a liberação.';
}
const canon = (v: any): any => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])) : v;
const controls = (rows: any[] = []) => rows.map(x => { const r=x.recMed || x.epi || x; return [r.id || '',r.name || r.medName || r.equipment || '',r.status ?? null,r.isValid ?? null,String(r.expiredDate || ''),x.efficientlyCheck ?? x.epiRiskData?.efficientlyCheck ?? null,x.efficiently ?? null,x.outdated ?? null]; }).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
export function zeroExposureEvidenceReviewContext(risk: any, row: any): string {
 const evidence = {...row?.activities?.annex13Declaration?.zeroExposureEvidence};
 delete evidence.reviewContext;
 return zeroExposureEvidenceContext(risk,{...row,activities:{...row.activities,annex13Declaration:{...row.activities.annex13Declaration,zeroExposureEvidence:evidence}}});
}
export function zeroExposureEvidenceContext(risk: any, row: any): string {
 row = { ...row, ...row.zeroExposureEvidenceScope };
 return JSON.stringify(canon({ id:row.id,companyId:row.companyId,groupId:row.homogeneousGroupId,riskGroupId:row.riskFactorGroupDataId,exposure:row.exposure || null,declaration:annex13DeclarationContext(risk,row.activities),sources:controls(row.generateSources),adms:controls(row.adms),engs:controls(row.engsToRiskFactorData || row.engs),epis:controls(row.epiToRiskFactorData || row.epis) }));
}
export function zeroExposureEvidenceValidated(risk: any, row: any, now = new Date()): boolean {
 const audit = row?.activities?.zeroExposureReviewAudit;
 return isZeroExposureRegime(risk) && !zeroExposureEvidenceError(row?.activities,now) && row.activities.annex13Declaration.zeroExposureEvidence.reviewContext === zeroExposureEvidenceReviewContext(risk,row) && annex13DeclarationReviewed(risk,row.activities) && audit?.version === 1 && Number.isInteger(audit.userId) && audit.userId > 0 && typeof audit.validatedAt === 'string' && Number.isFinite(Date.parse(audit.validatedAt)) && audit.context === zeroExposureEvidenceContext(risk,row);
}
export function requiresZeroExposureHold(risk: any, row?: any): boolean {
 return isZeroExposureRegime(risk) && (!row || !zeroExposureEvidenceValidated(risk,row));
}
export function applyZeroExposureHold<T>(row: T): T {
 const value = row as any;
 if (!requiresZeroExposureHold(value?.riskFactor || value?.risk,value)) return row;
 return Object.assign(value,{probability:6,level:6,zeroExposureHold:true,zeroExposureHoldReason:ZERO_EXPOSURE_HOLD_REASON,resolvedLabel:'Interromper atividades',resolvedColor:'#FF0000',resolvedLegacyBand:6,ro:'Interromper atividades'});
}

/** Deterministic suggestion after a current, server-audited validation; never adopts a probability. */
export function zeroExposureProbabilitySuggestion(risk: any, row: any) {
 if (!zeroExposureEvidenceValidated(risk,row)) return null;
 const probability=row?.probability;
 return {probability:1 as const,adopted:probability===1,diverges:typeof probability==='number' && probability>1,
 reason:'A hermetização e a proteção contra contato comprovadas fundamentam a sugestão de probabilidade mínima nas condições avaliadas.',
 warning:'A probabilidade atual difere da sugestão mínima fundamentada pela hermetização e pela proteção contra contato comprovadas. Verifique se condições de falha, intervenções ou outras circunstâncias não abrangidas pela comprovação justificam essa avaliação e explicite essa relação na fundamentação.'};
}
