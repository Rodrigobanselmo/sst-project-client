type State = {probability: number|null;allowed:number[];riskLevel:number;severity:number};
/** Indicador de apresentação; não seleciona P6 nem modifica a avaliação. */
export function quantitativeMatrixInfo(state?:State,classification?:string):string|undefined {
 if(!state||state.probability!==null||state.allowed.length||!Number.isInteger(state.severity)||state.severity<1||state.severity>5||!Number.isInteger(state.riskLevel)||state.riskLevel<1||state.riskLevel>5)return;
 const result=classification?.trim()?`O resultado é “${classification.trim()}” pelo critério quantitativo aplicável.`:'A classificação foi determinada pelo critério quantitativo aplicável.';
 return `Classificação determinada pelo critério quantitativo. ${result} Com severidade ${state.severity}, nenhuma probabilidade de 1 a 5 produz essa classificação na matriz SimpleSST. Por isso, nenhuma probabilidade foi atribuída. A severidade e a classificação quantitativa foram preservadas. Este indicador não representa P6 nem risco grave e iminente.`;
}
