/** Brief & Scala normalizado à base do LT NR-15 (8 h/dia, 48 h/semana). */
export const ANNEX11_JOURNEY_NOTICE = 'Recomenda-se cadastrar a jornada efetiva. Para prosseguir sem esse cadastro, declare que a jornada avaliada não excede 8 horas diárias nem 48 horas semanais. Será aplicado o LT cadastrado sem ajuste por jornada.';
export const ANNEX11_JOURNEY_SOURCES = [
 {label:'NR-15, Anexo 11, itens 10 e 10.1 — jornada (PDF p. 1)',url:'/biblioteca/nr15-anexo-11-oficial.pdf#page=1'},
 {label:'Carvalho / Fundacentro (2018), item 6.11 — fatores de redução (p. 24; PDF p. 25)',url:'/biblioteca/fundacentro-guia-estrategia-amostragem-2018.pdf#page=25'},
 {label:'Carvalho / Fundacentro (2018), fatores diários e vedação de aumento (p. 26; PDF p. 27)',url:'/biblioteca/fundacentro-guia-estrategia-amostragem-2018.pdf#page=27'},
 {label:'Carvalho / Fundacentro (2018), item 6.13 — jornadas superiores (p. 27; PDF p. 28)',url:'/biblioteca/fundacentro-guia-estrategia-amostragem-2018.pdf#page=28'},
];
export type Annex11Journey = {
 version:1; mode:'KNOWN'|'ASSUMED'; dailyMinutes:number; weeklyMinutes:number;
 dailyFactor:number; weeklyFactor:number; factor:number; contextFingerprint:string;
 accepted:boolean; acceptedAt?:string; acceptedById?:number;
};
export function briefScala(dailyMinutes:number,weeklyMinutes:number) {
 if(!Number.isInteger(dailyMinutes)||!Number.isInteger(weeklyMinutes)||dailyMinutes<=0||dailyMinutes>=1440||weeklyMinutes<dailyMinutes||weeklyMinutes>=10080)throw new Error('Confira as jornadas diária e semanal.');
 const d=dailyMinutes/60,w=weeklyMinutes/60;
 const dailyFactor=Math.min(1,(8/d)*(24-d)/16);
 // FR40(h) / FR40(48): preserva o LT que já corresponde a até 48 h/semana.
 const weeklyFactor=Math.min(1,(48/w)*(168-w)/120);
 return {dailyFactor,weeklyFactor,factor:Math.min(dailyFactor,weeklyFactor)};
}
export function createAnnex11Journey(mode:'KNOWN'|'ASSUMED',dailyMinutes:number,weeklyMinutes:number,contextFingerprint:string):Annex11Journey {
 if(mode==='ASSUMED'){dailyMinutes=480;weeklyMinutes=2880;}
 return {version:1,mode,dailyMinutes,weeklyMinutes,...briefScala(dailyMinutes,weeklyMinutes),contextFingerprint,accepted:mode==='ASSUMED'};
}
export function validAnnex11Journey(j:any):j is Annex11Journey {
 try {if(!j||j.version!==1||!['KNOWN','ASSUMED'].includes(j.mode)||typeof j.contextFingerprint!=='string'||!j.contextFingerprint)return false;
 if(j.mode==='ASSUMED'&&(!j.accepted||j.dailyMinutes!==480||j.weeklyMinutes!==2880))return false;
 const f=briefScala(j.dailyMinutes,j.weeklyMinutes);return ['factor','dailyFactor','weeklyFactor'].every(k=>Number.isFinite(j[k])&&Math.abs(j[k]-f[k])<1e-12);
 }catch{return false;}
}
export function annex11JourneyText(j:any):string {
 const reference = 'O limite de tolerância do Anexo 11 da NR-15 tem como referência jornadas de até 48 horas semanais.';
 if(!validAnnex11Journey(j) || j.mode === 'ASSUMED')return reference;
 const fmt=(v:number)=>v.toLocaleString('pt-BR',{maximumFractionDigits:6});
 const journey=`Considerando a jornada de ${fmt(j.weeklyMinutes/60)} horas semanais,`;
 return j.factor<1
  ? `${journey} o limite de tolerância para a média da jornada é reduzido pelo fator ${fmt(j.factor)} (Brief & Scala).`
  : `${journey} o limite de tolerância permanece sem ajuste por jornada.`;
}
