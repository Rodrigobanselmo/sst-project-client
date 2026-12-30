import { chemicalComparisons, chemicalNumber, resultNumber } from './chemical-measurement';
export const SILICA_NORMALIZATION = 'Percentual do LT = (concentração medida ÷ LT próprio da amostra) × 100. O referencial de comparação é 100% do LT. Não é o teor de quartzo na poeira nem uma concentração em mg/m³.';
export const SILICA_SOURCES = [
 {label:'NR-15, Anexo 12 — Sílica livre cristalizada, itens 2–3: poeira respirável (PDF p. 6)',url:'/biblioteca/nr15-anexo-12-oficial.pdf#page=6'},
 {label:'NR-15, Anexo 12 — Sílica livre cristalizada, itens 4–6.1: poeira total e jornada (PDF p. 7)',url:'/biblioteca/nr15-anexo-12-oficial.pdf#page=7'},
 {label:'NR-15 — Quadro de graus de insalubridade, Anexo 12: 40% (PDF p. 111)',url:'/biblioteca/nr15-texto-oficial-2025.pdf#page=111'},
 {label:'Carvalho / Fundacentro (2018), item 10.4.4 — razões C/VRAT em misturas (p. 85; PDF p. 86)',url:'/biblioteca/fundacentro-guia-estrategia-amostragem-2018.pdf#page=86'},
 {label:'Carvalho / Fundacentro (2018), Apêndice III — exemplo com razões adimensionais (p. 95; PDF p. 96)',url:'/biblioteca/fundacentro-guia-estrategia-amostragem-2018.pdf#page=96'},
];
export function isSilicaNormalizedRisk(risk:any):boolean {
 return String(risk?.appendix)==='12' && (risk?.json?.silicaNormalizationReview?.version===1 || (risk?.unit==='%' && /^Poeira (Respirável|Total) de Sílica Cristalina\.?$/i.test(risk?.name||'')));
}
export function silicaFraction(risk:any){return risk?.json?.silicaNormalizationReview?.fraction || (/respirável/i.test(risk?.name||'')?'RESPIRABLE':'TOTAL');}
export function silicaNormalizedConclusion(risk:any,row:any){
 const q=row?.quantityQui || (row?.json?.type==='QUI'?row.json:null);
 const fraction=silicaFraction(risk),name=fraction==='RESPIRABLE'?'poeira respirável':'poeira total';
 let value:number|null=null,display='',bounded=false;
 if(q?.chemicalMeasurementVersion===1){
  const candidates=chemicalComparisons(risk,q).filter(r=>r.criterion.field==='nr15lt');
  if(candidates.length===1){const r=candidates[0];if(r.valid && r.limit===100 && r.criterion.unit==='%' && ['UNSPECIFIED',fraction].includes(r.criterion.fraction)){value=r.value;display=r.displayValue;bounded=r.bounded;}}
 } else if(q && risk?.unit==='%' && (!q.unit || q.unit==='%') && chemicalNumber(q.nr15lt)===100 && !q.isNr15Teto){
  const n=resultNumber(q.nr15ltValue);bounded=typeof q.nr15ltValue==='string' && q.nr15ltValue.trim().startsWith('<');
  if(n!==null && (!bounded || n<=100)){value=n;display=q.nr15ltValue;}
 }
 const valid=value!==null,characterized=valid&&!bounded&&value!>100;
 const status=!valid?'INCONCLUSIVE':characterized?'ABOVE_LIMIT':'NOT_EXCEEDED';
 const statusLabel=!valid?'Conclusão de insalubridade inconclusiva por insuficiência de informações — falta resultado válido em percentual do LT':characterized?'Insalubridade caracterizada — grau máximo (40%) pelo critério avaliado':'Insalubridade não caracterizada pelo critério quantitativo avaliado';
 const formatted=display.replace(/(\d)\.(?=\d)/g,'$1,');
 const summary=!valid?`Os elementos disponíveis não permitem comparar a exposição a ${name} contendo sílica livre cristalizada com o limite próprio da amostra. A avaliação requer resultado expresso em percentual do LT, com referência de 100%. Resultados em mg/m³, teor de quartzo e valores de outras fontes não substituem esse índice.`:characterized?`Na avaliação de ${name} contendo sílica livre cristalizada, o resultado correspondeu a ${formatted}% do LT próprio da amostra e superou o referencial de 100%. Essa superação fundamenta a caracterização da insalubridade em grau máximo (40%) pelo critério quantitativo avaliado, sem neutralização tecnicamente demonstrada nesta conclusão.`:`Na avaliação de ${name} contendo sílica livre cristalizada, o resultado correspondeu a ${formatted}% do LT próprio da amostra${!bounded&&value===100?' e atingiu o referencial de 100%, sem ultrapassá-lo':', sem ultrapassar o referencial de 100%'}. Não se caracteriza insalubridade por esse agente e critério quantitativo nas condições examinadas. Essa conclusão não representa ausência de perigo nem comprova conformidade de jornadas não avaliadas.`;
 const formula=fraction==='RESPIRABLE'?'LT = 8 ÷ (% de quartzo + 2), em mg/m³, com concentração e teor de quartzo determinados na porção respirável conforme itens 2–3.':'LT = 24 ÷ (% de quartzo + 3), em mg/m³, para poeira total, conforme item 4.';
 const basisText=SILICA_NORMALIZATION+' Cada amostra é dividida pelo seu próprio LT antes da expressão percentual. A fração respirável e a poeira total são avaliadas separadamente; seus resultados e limites não são intercambiáveis.\n\nA NR-15 estabelece o limite em concentração, dependente do teor de quartzo da amostra: '+formula+' A referência de 100% é uma representação matemática desse limite, não um limite de concentração ou teor de sílica fixado pela norma.\n\nO guia de Albertinho Barreto de Carvalho (Fundacentro, 2018) apresenta razões entre concentração e valor de referência nos itens 6.17 e 10.4.4 e no exemplo de misturas do Apêndice III. A aplicação de C/LT × 100 à sílica é a convenção de normalização adotada nesta avaliação; o guia não contém orientação específica para sílica com limite de 100%. A normalização não substitui a estratégia de amostragem, o tratamento estatístico ou o julgamento profissional. O guia é uma referência técnica de 2018; suas menções à NR-9/PPRA refletem a época da edição.\n\nA concentração original, o teor de quartzo, a fração coletada, o LT calculado e a jornada devem permanecer rastreáveis no laudo ou na memória de cálculo. Esta conclusão se restringe ao agente e às condições examinadas. Medidas de prevenção e controle continuam necessárias independentemente da superação do limite.';
 const text=summary+'\n\nO resultado em percentual expressa a relação entre a concentração medida e o limite próprio da amostra. A poeira respirável e a poeira total têm critérios distintos e são apreciadas separadamente.';
 return {status,statusLabel,characterized,summary,text,basisText:basisText.trim(),value,reference:100,sources:SILICA_SOURCES};
}
