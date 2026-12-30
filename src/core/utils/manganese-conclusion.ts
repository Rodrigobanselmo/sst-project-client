import { chemicalComparisons, chemicalResultAtDate } from './chemical-measurement';
export function isManganeseRisk(risk:any):boolean {
  return String(risk?.appendix)==='12' && (risk?.json?.nr15ManganeseReview?.version===1 || /^mangan[eê]s elementar e seus compostos inorg[aâ]nicos/i.test(risk?.name||''));
}
export const MANGANESE_SOURCES=[
  {label:'NR-15, item 15.2.1 — grau máximo de 40% (p. 2)',url:'/biblioteca/nr15-texto-oficial-2025.pdf#page=2'},
  {label:'NR-15, Anexo 12 — Manganês, itens 1–4 (p. 5)',url:'/biblioteca/nr15-anexo-12-oficial.pdf#page=5'},
  {label:'NR-15, Anexo 12 — Manganês, itens 5–7 (p. 6)',url:'/biblioteca/nr15-anexo-12-oficial.pdf#page=6'},
  {label:'ACGIH — Manganese, elemental and inorganic compounds: TLV-TWA e frações',url:'https://www.acgih.org/manganese-elemental-and-inorganic-compounds/'},
];
export const MANGANESE_ACTIVITIES = [
  {id:'DUST_EXTRACTION',item:1,label:'Extração do minério'},
  {id:'DUST_TREATMENT',item:1,label:'Tratamento do minério'},
  {id:'DUST_GRINDING',item:1,label:'Moagem do minério'},
  {id:'DUST_TRANSPORT',item:1,label:'Transporte do minério'},
  {id:'DUST_OTHER',item:1,label:'Outras operações com exposição a poeiras de manganês ou seus compostos'},
  {id:'FUME_METALLURGY',item:2,label:'Metalurgia de minerais de manganês'},
  {id:'FUME_COMPOUNDS',item:2,label:'Fabricação de compostos de manganês'},
  {id:'FUME_BATTERIES',item:2,label:'Fabricação de baterias e pilhas secas'},
  {id:'FUME_GLASS_CERAMICS',item:2,label:'Fabricação de vidros especiais e cerâmicas'},
  {id:'FUME_ELECTRODES',item:2,label:'Fabricação e uso de eletrodos de solda'},
  {id:'FUME_CHEMICALS',item:2,label:'Fabricação de produtos químicos'},
  {id:'FUME_PAINTS',item:2,label:'Fabricação de tintas'},
  {id:'FUME_FERTILIZERS',item:2,label:'Fabricação de fertilizantes'},
  {id:'FUME_OTHER',item:2,label:'Outras operações com exposição a fumos de manganês ou seus compostos'},
] as const;
export type ManganeseAssessment={version:1;riskId:string;activityIds:string[];notes:string;context:string};
export function manganeseActivityContext(risk:any,row:any){return JSON.stringify([risk?.id||'',row?.exposure||'']);}
export function validManganeseAssessment(value:any):value is ManganeseAssessment {
 return !!value && typeof value==='object' && !Array.isArray(value) && Object.keys(value).every(k=>['version','riskId','activityIds','notes','context'].includes(k)) && value.version===1 && typeof value.riskId==='string' && value.riskId.length>0 && value.riskId.length<=100 && Array.isArray(value.activityIds) && value.activityIds.length<=MANGANESE_ACTIVITIES.length && new Set(value.activityIds).size===value.activityIds.length && value.activityIds.every((id:any)=>MANGANESE_ACTIVITIES.some(a=>a.id===id)) && typeof value.notes==='string' && value.notes.length<=2000 && typeof value.context==='string' && value.context.length<=1000;
}
export function manganeseActivityCurrent(risk:any,row:any){const a=row?.activities?.manganeseAssessment;return validManganeseAssessment(a) && a.riskId===risk?.id && a.context===manganeseActivityContext(risk,row);}

export function manganeseCriterionItem(criterion:any):1|2|undefined {
 if(criterion?.field!=='nr15lt' || criterion?.source!=='NR-15' || criterion?.type!=='JOURNEY' || !['mg/m3','mg/m³'].includes(criterion?.unit))return undefined;
 if(criterion.fraction==='DUST_OPERATIONS')return 1;
 if(criterion.fraction==='FUME_OPERATIONS')return 2;
 if(criterion.fraction==='UNSPECIFIED')return /item 1\b/.test(criterion.notes||'')?1:/item 2\b/.test(criterion.notes||'')?2:undefined;
 return undefined;
}
/** A persisted result carries the criterion validated at the original write boundary. */
function manganeseComparisons(risk:any,q:any){
 const comparisons=chemicalComparisons(risk,q);
 return comparisons.map(current=>{
  if(current.criterion.field!=='nr15lt')return current;
  const saved=chemicalResultAtDate(q,current.criterion.id)?.result?.criterion;
  if(!saved || saved.id!==current.criterion.id || !manganeseCriterionItem(saved) || manganeseCriterionItem(saved)!==manganeseCriterionItem(current.criterion))return current;
  const index=Number(saved.id.split('_')[1]);
  if(!Number.isInteger(index)||index<0||index>1)return current;
  const values=Array.from({length:index+1},()=>({value:''}));
  values[index]={value:saved.limit,unit:saved.unit,fraction:saved.fraction,notes:saved.notes,label:saved.label} as any;
  const adopted={...risk,json:{...risk.json,limitSpecifications:{version:1,fields:{nr15lt:{notes:'',fraction:'UNSPECIFIED',values}}}}};
  return chemicalComparisons(adopted,q).find(r=>r.criterion.id===saved.id) || current;
 });
}

/** Item availability follows valid, effective NR-15 measurements, never catalogue limits alone. */
export function manganeseAvailableItems(risk:any,row:any):(1|2)[] {
 const q=row?.quantityQui || (row?.json?.type==='QUI'?row.json:null);
 if(q?.chemicalMeasurementVersion!==1)return [];
 return [...new Set(manganeseComparisons(risk,q).filter(r=>r.valid).map(r=>manganeseCriterionItem(r.criterion)).filter((item):item is 1|2=>item!==undefined))];
}

export function manganeseConclusion(risk:any,row:any) {
  const q=row?.quantityQui || (row?.json?.type==='QUI'?row.json:null);
  const comparisons=q?.chemicalMeasurementVersion===1?manganeseComparisons(risk,q):[];
  const nr=comparisons.filter(r=>r.valid && !!manganeseCriterionItem(r.criterion));
  const assessment=row?.activities?.manganeseAssessment;
  const selected=manganeseActivityCurrent(risk,row)?MANGANESE_ACTIVITIES.filter(a=>assessment.activityIds.includes(a.id)):[];
  const items=[...new Set(selected.map(a=>a.item))];
  const compatible=nr.filter(r=>items.includes(manganeseCriterionItem(r.criterion)!));
  const complete=items.length>0 && items.every(item=>compatible.some(r=>manganeseCriterionItem(r.criterion)===item));
  const mismatch=items.length===1 && nr.length>0 && compatible.length===0;
  const characterized=complete && compatible.some(r=>r.exceeded);
  const status=!complete?'INCONCLUSIVE':characterized?'ABOVE_LIMIT':'NOT_EXCEEDED';
  const statusLabel=mismatch?'Conclusão de insalubridade pendente de revisão profissional — incompatibilidade entre atividade e resultado':status==='INCONCLUSIVE'?'Conclusão de insalubridade inconclusiva por insuficiência de informações — elementos insuficientes para o enquadramento do manganês':characterized?'Insalubridade caracterizada — grau máximo (40%) pelo critério avaliado':'Insalubridade não caracterizada pelo critério quantitativo avaliado';
  const numerical=!nr.length?'Os elementos disponíveis não incluem concentração de manganês tecnicamente compatível com os critérios quantitativos do Anexo 12 da NR-15.':nr.map(r=>`NR-15, Anexo 12, item ${manganeseCriterionItem(r.criterion)}: concentração de manganês de ${r.displayValue} mg/m³, em comparação ao limite de referência para manganês de ${r.limit} mg/m³. ${r.exceeded?'Há superação do limite.':'Não há superação do limite.'}`).join(' ');
  const activityText=selected.length ? 'Atividades consideradas na avaliação: '+selected.map(a=>a.label+' (item '+a.item+')').join('; ')+'.' : 'Não há identificação suficiente das operações exercidas que permita estabelecer o item normativo aplicável à exposição.';
  const missingItems=items.filter(item=>!compatible.some(r=>manganeseCriterionItem(r.criterion)===item));
  const limitation=complete?'':!items.length?'A comparação com um limite, isoladamente, não estabelece o enquadramento sem a correspondência entre a operação exercida e a hipótese normativa.':`Não há resultado quantitativo compatível com ${missingItems.length===1?'o item '+missingItems[0]:'os itens '+missingItems.join(' e ')} para as atividades consideradas. A insuficiência desses elementos impede conclusão pericial sobre a insalubridade por manganês.`;
  const decimal=(value:string|number)=>String(value).replace(/(\d)\.(?=\d)/g,'$1,');
  const ordered=[...compatible].sort((a,b)=>Number(b.exceeded)-Number(a.exceeded));
  const supportingItems=ordered.filter(r=>r.exceeded).map(r=>manganeseCriterionItem(r.criterion)!);
  const narrative=ordered.map((r,index)=>{
    const item=manganeseCriterionItem(r.criterion)!;
    const activities=selected.filter(a=>a.item===item).map(a=>a.label.charAt(0).toLocaleLowerCase('pt-BR')+a.label.slice(1));
    const introduction=activities.length===1?`Para a operação de ${activities[0]}, abrangida pelo item ${item} do Anexo 12 da NR-15`:`Para as operações de ${activities.join('; ')}, abrangidas pelo item ${item} do Anexo 12 da NR-15`;
    const comparison=`${introduction}, a concentração de manganês foi de ${decimal(r.displayValue)} mg/m³ e ${r.exceeded?'superou':'não ultrapassou'} o limite de referência para manganês de ${decimal(r.limit!)} mg/m³.`;
    if(r.exceeded)return comparison+(index===0?` Essa superação fundamenta a caracterização da insalubridade em grau máximo (40%) pelo critério avaliado.`:' Essa superação também fundamenta a conclusão.');
    return comparison+(characterized?` Esse resultado não afasta a superação verificada no ${supportingItems.length===1?'item '+supportingItems[0]:'conjunto dos itens '+supportingItems.join(' e ')}, pois os critérios correspondem a operações distintas.`:'');
  });
  const complementary=nr.filter(r=>!items.includes(manganeseCriterionItem(r.criterion)!)).map(r=>{
    const item=manganeseCriterionItem(r.criterion)!;
    return `O resultado de ${decimal(r.displayValue)} mg/m³, associado ao item ${item}, ${r.exceeded?'superou':'não ultrapassou'} o respectivo limite de referência para manganês de ${decimal(r.limit!)} mg/m³. Como não há atividade desse item entre as atividades consideradas, esse resultado é complementar e não fundamenta o enquadramento das operações examinadas.`+(characterized&&!r.exceeded?` Ele não afasta a superação que fundamenta esta conclusão, pois os critérios correspondem a operações distintas.`:'');
  });
  if(complete&&!characterized)narrative.push('Não se caracteriza insalubridade por manganês pelo critério quantitativo avaliado.');
  const summary=mismatch?`Inconclusivo: o resultado e o limite de referência correspondem ao item ${manganeseCriterionItem(nr[0].criterion)}, mas a atividade examinada pertence ao item ${items[0]}. Essa incompatibilidade impede a conclusão sobre a insalubridade por manganês.`:complete?[...narrative,...complementary].join('\n\n'):[activityText,numerical,limitation].filter(Boolean).join('\n\n');
  const preventive=comparisons.filter(r=>r.valid && r.criterion.source==='ACGIH').map(r=>`ACGIH — fração ${r.criterion.fraction==='RESPIRABLE'?'respirável':'inalável'}: concentração de ${r.displayValue} mg/m³, como Mn, e TLV-TWA de ${r.limit} mg/m³. ${r.exceeded?'Referência preventiva ultrapassada.':'Referência preventiva não ultrapassada.'}`);
  const finding=characterized?'Nas atividades e condições examinadas, a concentração de manganês supera o limite de referência para a operação. Pelo critério quantitativo do item 3 do Anexo 12 da NR-15, caracteriza-se insalubridade em grau máximo (40%), sem neutralização tecnicamente demonstrada nos elementos desta conclusão.':complete?'Nas atividades e condições examinadas, não houve superação dos limites de tolerância aplicáveis. Não se caracteriza insalubridade por manganês pelo critério quantitativo avaliado. Essa conclusão não representa ausência de perigo nem dispensa medidas de prevenção e controle.':'Os elementos disponíveis são insuficientes para caracterizar ou afastar a insalubridade por manganês. A conclusão permanece inconclusiva, restrita às lacunas identificadas nesta avaliação.';
  const divergence=nr.filter(r=>r.limit!==(manganeseCriterionItem(r.criterion)===1?5:1)).map(r=>`O limite de referência para o item ${manganeseCriterionItem(r.criterion)} (${r.criterion.limit} mg/m³) difere da edição normativa de referência indicada nas fontes. A comparação considera esse valor de referência e sua fundamentação técnica; essa divergência não constitui, por si, alteração da norma.`).join(' ');
  // Catalogue guidance is not a finding about the examined work. Retain individual
  // technical notes in the legal basis, excluding the known form-help boilerplate.
  const technicalNotes=nr.map(r=>{
    const notes=(r.criterion.notes || '').replace(/\s*·\s*Anexo 12, Manganês, item [12]:[^]*$/, '')
      .replace(/Informe somente o resultado compatível com o cenário e a amostragem\.?/g,'')
      .replace(/Jornada de até 8 horas\.?/g,'')
      .replace(/A NR-15 não adota aqui a separação respirável\/inalável da ACGIH\.?/g,'')
      .replace(/^item [12]\.?$/i,'').trim();
    return notes ? `Item ${manganeseCriterionItem(r.criterion)} — ${notes}` : '';
  }).filter(Boolean);
  const basisText='O Anexo 12 da NR-15, seção Manganês, estabelece limites de tolerância de 5 mg/m³ para as operações com poeiras do item 1 e de 1 mg/m³ para as operações com fumos do item 2, em jornadas de até 8 horas. O item 3 trata da caracterização quando esses limites são ultrapassados. Os resultados dos dois itens correspondem a operações distintas e não se compensam. O texto normativo não distingue, nesses limites, as frações inalável e respirável; resultados de frações diferentes não são automaticamente intercambiáveis. A aplicação a jornadas superiores a 8 horas não decorre de extrapolação automática desses valores.'+(technicalNotes.length?'\n\n'+[...new Set(technicalNotes)].join('\n'):'');
  const preventiveText='A ACGIH estabelece TLV-TWA de 0,02 mg/m³ para a fração respirável e de 0,1 mg/m³ para a fração inalável, como Mn, para manganês elementar e compostos inorgânicos. Essas referências preventivas são específicas de cada fração, não substituem os critérios de insalubridade da NR-15 e não abrangem automaticamente compostos organomanganês. As medidas de prevenção e controle permanecem necessárias independentemente da superação dos limites.'+(preventive.length?'\n\n'+preventive.join('\n'):'');
  const text=(complete?summary:finding+'\n\n'+summary)+(divergence?'\n\n'+divergence:'');
  return {status,statusLabel,characterized,summary,text,basisText,preventiveText,selectedItems:items,sources:MANGANESE_SOURCES};
}
