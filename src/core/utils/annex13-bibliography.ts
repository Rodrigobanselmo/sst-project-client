/** Editorial bibliography only; preserves normative quotations and adopted assessment facts. */
export function annex13Bibliography(result: any) {
 const clean=(text: string)=>text.replace(/\s*Grau conferido; descrição e subatividades originais preservadas\.?/g,'').trim();
 const paragraphs: string[]=[];
 if(result.coalBasis?.text)paragraphs.push(result.coalBasis.text);
 for(const reference of result.references || []) {
   const lines=[clean(reference.normativeReference || (reference.subActivity ? reference.description || '' : '')),
     reference.normativeReference ? reference.description : reference.subActivity || reference.description,
     reference.normativeReference && reference.subActivity ? reference.subActivity : '',
     ({MIN:'10%',MED:'20%',MAX:'40%'} as Record<string,string>)[reference.grauInsalubridade] ? 'Grau de referência da atividade: '+({MIN:'10%',MED:'20%',MAX:'40%'} as Record<string,string>)[reference.grauInsalubridade] : ''];
   paragraphs.push(...lines.filter((text): text is string=>!!text).filter((text,index,all)=>all.indexOf(text)===index));
 }
 const sources: {label:string;url:string}[]=[...(result.coalBasis?.sources || []),{label:result.zeroExposure?'NR-15 · Anexo 13 · Substâncias cancerígenas · página 102':'NR-15 · Anexo 13 · início na página 98',url:'/biblioteca/nr15-texto-oficial-2025.pdf#page='+ (result.zeroExposure?'102':'98')}];
 return {paragraphs:[...new Set(paragraphs)],sources:sources.filter((source,index,all)=>all.findIndex(item=>item.url===source.url)===index)};
}
