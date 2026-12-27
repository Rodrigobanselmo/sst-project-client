import {chemicalConversion,convertConcentration} from './chemical-unit-conversion';
import {chemicalCriteria, ChemicalCriterion, ChemicalResult, resultNumber} from './chemical-measurement';
export const CHEMICAL_SAMPLE_LABELS = {JOURNEY:'Jornada de trabalho / TWA',STEL:'Curta duração / STEL',CEILING:'Teto — amostra pontual',MAXIMUM:'VMP — NR-15'};
export type ChemicalSampleGroup = {id:string;type:ChemicalCriterion['type'];unit:string;fraction:string;criteria:ChemicalCriterion[]};
const unitKey=(unit:string)=>unit.replace(/\s|\^/g,'').replace('³','3').toLowerCase();
/** Uma amostra só é compartilhada entre critérios do mesmo tipo, unidade e fração. */
export function chemicalSampleGroups(risk:any):ChemicalSampleGroup[] {
 const out=new Map<string,ChemicalSampleGroup>();
 for(const c of chemicalCriteria(risk)) {
  if(!c.unit)continue;
  const id=[c.type,unitKey(c.unit),c.fraction].join(':');
  if(!out.has(id))out.set(id,{id,type:c.type,unit:c.unit,fraction:c.fraction,criteria:[]});
  out.get(id)!.criteria.push(c);
 }
 return [...out.values()];
}
export type ChemicalSampleApplication={version:1;groupId:string;value:string;evidence:string};
export function expandChemicalSample(risk:any,sample:ChemicalSampleApplication):Record<string,ChemicalResult> {
 const group=chemicalSampleGroups(risk).find(g=>g.id===sample?.groupId);
 if(sample?.version!==1||!group||typeof sample.value!=='string'||resultNumber(sample.value)===null||typeof sample.evidence!=='string'||sample.evidence.length>2000)throw Error('Escolha o tipo de amostra, a unidade/fração e informe um resultado válido.');
 return Object.fromEntries(group.criteria.map(criterion=>[criterion.id,{criterion,value:sample.value.trim().replace(',','.'),evidence:sample.evidence.trim()}]));
}

export function sampleAffectsNr15Journey(risk:any, results:Record<string,{value?:string;criterion?:ChemicalCriterion}>):boolean {
 const nr=chemicalCriteria(risk).filter(c=>c.field==='nr15lt'&&c.type==='JOURNEY');
 const conversion=chemicalConversion(risk);
 return nr.some(target=>Object.entries(results).some(([id,r])=>{if(!r||typeof r.value!=='string')return false;const c=chemicalCriteria(risk).find(c=>c.id===id);return !!c&&!!r.value&&c.type===target.type&&c.fraction===target.fraction&&(c.id===target.id||!!conversion&&['UNSPECIFIED','VAPOR'].includes(target.fraction)&&convertConcentration(r.value,c.unit,target.unit,conversion)!==undefined);}));
}
