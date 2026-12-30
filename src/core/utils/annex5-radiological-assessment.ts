/** Radiological comparisons are independent; no exclusive determining-result selection. */
export const annex5DoseLabels = {
  doseFB: 'Dose efetiva — corpo inteiro — ocupacional',
  doseEye: 'Dose equivalente — cristalino — ocupacional',
  doseSkin: 'Dose equivalente — pele — ocupacional',
  doseHand: 'Dose equivalente — mãos e pés — ocupacional',
  doseFBPublic: 'Dose efetiva — corpo inteiro — público',
  doseEyePublic: 'Dose equivalente — cristalino — público',
  doseSkinPublic: 'Dose equivalente — pele — público',
} as const;
export type Annex5DoseKey = keyof typeof annex5DoseLabels;
export type Annex5RadiologicalAssessment = {
  resultMethods?: Partial<Record<'doseFB' | 'doseEye' | 'doseSkin' | 'doseHand', string>>;
  commonPeriod?: '' | 'ANNUAL' | 'FIVE_YEAR';
  version: 1; regime: '' | 'PLANNED_2025' | 'OTHER'; year: string;
  reference: string; method: string; representativeness: string; scopeComplete?: boolean;
  results: Partial<Record<Annex5DoseKey, {
    applicability: '' | 'APPLICABLE' | 'NOT_APPLICABLE'; basis: string;
    period: '' | 'ANNUAL' | 'FIVE_YEAR'; previousAnnualDoses: string[];
  }>>;
};
export const emptyAnnex5Assessment = (): Annex5RadiologicalAssessment => ({version:1,regime:'',year:'',reference:'',method:'',representativeness:'',results:{}});
export function validAnnex5Assessment(a: any): a is Annex5RadiologicalAssessment {
  if (!a || a.version!==1 || !['','PLANNED_2025','OTHER'].includes(a.regime) ||
      !['year','reference','method','representativeness'].every(k=>typeof a[k]==='string'&&a[k].length<=8000) ||
      Object.keys(a).some(k=>!['version','regime','year','reference','method','representativeness','scopeComplete','commonPeriod','resultMethods','results'].includes(k)) ||
      (a.resultMethods !== undefined && (!a.resultMethods || typeof a.resultMethods !== 'object' || Array.isArray(a.resultMethods) || !Object.entries(a.resultMethods).every(([key,value])=>['doseFB','doseEye','doseSkin','doseHand'].includes(key) && typeof value==='string' && value.length<=8000))) ||
      (a.commonPeriod !== undefined && !['','ANNUAL','FIVE_YEAR'].includes(a.commonPeriod)) ||
      (a.scopeComplete !== undefined && typeof a.scopeComplete !== 'boolean') ||
      !a.results || typeof a.results!=='object' || Array.isArray(a.results)) return false;
  return Object.entries(a.results).every(([key,v]:[string,any])=>Object.prototype.hasOwnProperty.call(annex5DoseLabels,key) && v &&
    Object.keys(v).every(k=>['applicability','basis','period','previousAnnualDoses'].includes(k)) &&
    ['','APPLICABLE','NOT_APPLICABLE'].includes(v.applicability) && typeof v.basis==='string'&&v.basis.length<=8000 &&
    ['','ANNUAL','FIVE_YEAR'].includes(v.period) && Array.isArray(v.previousAnnualDoses)&&v.previousAnnualDoses.length<=4&&
    v.previousAnnualDoses.every((n:any)=>typeof n==='string'&&n.length<=40));
}
const numeric = (v:any):number|null => typeof v==='string'||typeof v==='number'
  ? /^\d+(?:[.,]\d+)?$/.test(String(v))&&Number.isFinite(Number(String(v).replace(',','.'))) ? Number(String(v).replace(',','.')) : null : null;
export function annex5RadiologicalAssessment(q:any) {
  const supplied=q?.radiologicalAssessment;
  const a=validAnnex5Assessment(supplied) ? supplied : emptyAnnex5Assessment();
  const pending:string[]=[];
  const comparisons:Array<{key:Annex5DoseKey;label:string;occupational:boolean;value:number;limit:number;exceeded:boolean;text:string}>=[];
  if(supplied !== undefined && !validAnnex5Assessment(supplied)) pending.push('Contexto e comparação de todas as doses → os dados da avaliação estão em formato inválido; revisar a avaliação quantitativa.');
  if(a.regime!=='PLANNED_2025') pending.push('Contexto radiológico → regime: confirmar exposição planejada e a aplicabilidade da norma de 2025; outros regimes exigem avaliação específica.');
  const year=Number(a.year);
  if(!/^\d{4}$/.test(a.year)||year<2026||year>new Date().getFullYear()) pending.push('Contexto radiológico → ano-calendário: informar ano completo a partir de 2026, já abrangido pela edição de 2025. Períodos anteriores ou em curso exigem avaliação específica; não extrapolar doses.');
  for(const [key,label] of [['reference','documento/relatório dosimétrico'],['method','método de avaliação']] as const)
    if(!a[key].trim())pending.push('Contexto radiológico → completar '+label+'.');
  const contextComplete = pending.length === 0;
  for(const key of Object.keys(annex5DoseLabels) as Annex5DoseKey[]) {
    const occupational=!key.endsWith('Public'), raw=q?.[key], value=numeric(raw);
    // Legacy applicability declarations remain stored, but do not select/exclude a dose.
    // An empty field is neither zero nor proof that the corresponding organ is not exposed.
    if(raw==null || String(raw).trim()==='') continue;
    const r=a.results[key] || {applicability:'',basis:'',period:'',previousAnnualDoses:[]};
    const period=r.period || (a.commonPeriod==='FIVE_YEAR' && key!=='doseFB' && key!=='doseEye' ? 'ANNUAL' : a.commonPeriod) || '';
    const label=annex5DoseLabels[key];
    if(value===null){pending.push(label+' → completar/revisar a dose em mSv no campo quantitativo.');continue;}
    const fiveAllowed=key==='doseFB'||key==='doseEye';
    if(!period){const message='Contexto radiológico → definir o período comum das doses; detalhe somente os resultados com período diferente.';if(!pending.includes(message))pending.push(message);continue;}
    if(period==='FIVE_YEAR'&&!fiveAllowed){pending.push(label+' → revisar o período: média em cinco anos só se aplica ao corpo inteiro e cristalino ocupacionais.');continue;}
    let compared=value,limit=({doseFB:20,doseEye:20,doseSkin:500,doseHand:500,doseFBPublic:1,doseEyePublic:15,doseSkinPublic:50})[key];
    let exceeded=false, detail='no ano-calendário '+a.year;
    if(period==='FIVE_YEAR') {
      const previous=r.previousAnnualDoses.map(numeric);
      if(previous.length!==4||previous.some(v=>v===null)||!r.basis.trim()) {pending.push(label+' → completar as quatro doses anuais anteriores e o fundamento da média quinquenal.');continue;}
      compared=([...previous,value] as number[]).reduce((sum,n)=>sum+n,0)/5;
      exceeded=compared>20||[...previous,value].some(v=>v!>50);
      detail=`pela média de ${year-4} a ${year}: ${compared.toLocaleString('pt-BR')} mSv/ano, limite de 20 mSv/ano, com máximo de 50 mSv em cada ano`;
    } else exceeded=value>limit;
    const text=`${label}: ${value.toLocaleString('pt-BR')} mSv ${detail}; ${exceeded?'ultrapassa':compared===limit?'iguala, sem ultrapassar':'não ultrapassa'} o limite ${period==='ANNUAL'?`de ${limit} mSv/ano`:'aplicável'}.`;
    comparisons.push({key,label,occupational,value,limit,exceeded,text});
  }
  if(!comparisons.some(c=>c.occupational))pending.push('Não há resultado ocupacional aplicável suficiente para concluir pelo Anexo 5.');
  const positive=eventualPositive(comparisons);
  return {pending,comparisons,positive,conclusivePositive:contextComplete&&positive};
}

function eventualPositive(comparisons:Array<{occupational:boolean;exceeded:boolean}>) { return comparisons.some(c=>c.occupational&&c.exceeded); }

/** Shared text for diagnostics, report preparation and historical consultation. */
export function annex5MethodDescription(a: Annex5RadiologicalAssessment): string {
  return [a.method.trim(), ...Object.entries(a.resultMethods || {}).filter(([,method])=>method.trim()).map(([key,method])=>`${annex5DoseLabels[key as Annex5DoseKey]}: ${method.trim()}.`)].filter(Boolean).join(' ');
}
export const annex5Techniques = ['TLD — termoluminescência', 'OSL — luminescência opticamente estimulada'] as const;
