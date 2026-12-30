import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ThemeProvider,createTheme} from '@mui/material/styles';
import {PhysicalInsalubridadeConclusion} from './PhysicalInsalubridadeConclusion';
import {Annex8AssessmentControls} from './Annex8AssessmentControls';
import {validAnnex8Assessment} from 'core/utils/annex8-assessment';
function html(component:any, props:any,mode:'light'|'dark') {return renderToStaticMarkup(React.createElement(ThemeProvider,{theme:createTheme({palette:{mode,primary:{main:'#456789'}}})},React.createElement(component,props)));}
const result={hasInsalubridade:true,pending:false,headline:'Insalubridade caracterizada em grau médio (20%) pelo critério quantitativo avaliado',paragraphs:['Desbaste de peças com esmerilhadeira.','A aceleração resultante de exposição normalizada (aren) foi de 5,1 m/s² e ultrapassou o limite de 5 m/s².'],finalIntroduction:'Conclusão técnica aplicável aos cargos abrangidos.',jobs:[{id:'j',name:'Mecânico',sector:'Manutenção'}],basisParagraphs:['Critério específico do Anexo 8.'],sources:[{label:'Fundacentro · NHO 10 · p. 40',url:'/biblioteca/fundacentro-nho-10-2013.pdf#page=38'}],preventiveParagraphs:['Classificação preventiva independente da conclusão legal.']};
it.each(['light','dark'] as const)('preserves narrative, final conclusion, jobs and collapsible sources in %s',mode=>{const text=html(PhysicalInsalubridadeConclusion,{result},mode);let last=-1;for(const item of [result.headline,...result.paragraphs,'Conclusão Final',result.finalIntroduction,'Mecânico','Manutenção','Base técnica e legal',result.sources[0].label,'Referências preventivas — outras fontes']){const next=text.indexOf(item,last+1);expect(next).toBeGreaterThan(last);last=next;}expect(text).toContain('href="/biblioteca/fundacentro-nho-10-2013.pdf#page=38"');expect(text).toContain('aria-expanded="false"');});
it.each(['light','dark'] as const)('keeps coherence advisory independent of legal text and visible in %s',mode=>{const before=JSON.stringify(result);const text=html(PhysicalInsalubridadeConclusion,{result,advisory:true,risk:{severity:1},row:{probability:1}},mode);expect(text).toContain('Atenção à coerência da fundamentação');expect(text).toContain('grau médio (20%)');expect(JSON.stringify(result)).toBe(before);if(mode==='dark')expect(text).toContain('rgba(255, 255, 255, 0.08)');});
it('does not show positive coherence warning for pending assessments',()=>expect(html(PhysicalInsalubridadeConclusion,{result:{...result,pending:true},advisory:true,risk:{severity:1},row:{probability:1}},'dark')).not.toContain('Atenção à coerência'));
it.each(['light','dark'] as const)('shows quantitative controls without a simulation checkbox in %s',mode=>{const text=html(Annex8AssessmentControls,{onChange:()=>undefined,value:{version:1,method:'PENDING',representative:'PENDING',reference:'',findings:''}},mode);for(const term of ['Adequação da metodologia','Representatividade da exposição diária','aren e VDVR','EPI, CA'])expect(text).toContain(term);expect(text).not.toContain('Cenário demonstrativo hipotético');expect(text).not.toContain('type="checkbox"');});
it('rejects unknown assessment fields rather than accepting partial contracts',()=>expect(validAnnex8Assessment({version:1,method:'CONFIRMED',representative:'CONFIRMED',reference:'',findings:'',neutralized:true})).toBe(false));

import {Annex8NeutralizationControls} from './Annex8NeutralizationControls';
it.each(['light','dark'] as const)('offers the declaratory checklist inside the wizard without documents or a protected aren in %s',mode=>{
 const value={version:1,method:'CONFIRMED',representative:'CONFIRMED',reference:'',findings:'',neutralization:{mode:'DECLARATORY',decision:'NEUTRALIZED',epiIds:[7],declarations:{selection:false,performance:false,use:false,management:false},basis:'',evidence:''}};
 const text=html(Annex8NeutralizationControls,{value,onChange:()=>undefined,presentation:{epis:[{epiId:7,equipment:'Luva examinada',ca:'123'}]}},mode);
 for(const term of ['Luva examinada','Marcar todos os requisitos','Não é necessário cadastrar documentos','sem desconto automático','Observações sobre o EPI (opcional)'])expect(text).toContain(term);
 expect(text).not.toContain('Elementos examinados e resultados');expect(text).not.toContain('type="file"');
 const detailed=html(Annex8NeutralizationControls,{value:{...value,neutralization:{...value.neutralization,mode:'DETAILED'}},onChange:()=>undefined,presentation:{epis:[]}},mode);
 expect(detailed).toContain('Elementos examinados e resultados');expect(detailed).toContain('Fundamentação da avaliação do EPI');expect(detailed).toContain('Não há EPI vinculado');
});
it.each(['light','dark'] as const)('explains the EPI prerequisite before selection and preserves an existing draft in %s',mode=>{
 const value={version:1,method:'CONFIRMED',representative:'CONFIRMED',reference:'',findings:'',neutralization:{mode:'DECLARATORY',decision:'NEUTRALIZED',epiIds:[],declarations:{selection:true,performance:true,use:true,management:true},basis:'Texto anterior preservado',evidence:''}};
 const before=JSON.stringify(value);
 const text=html(Annex8NeutralizationControls,{value,onChange:()=>{throw Error('Must not rewrite technical declarations on render');},presentation:{epis:[]}},mode);
 expect(text).toContain('Vincule um equipamento na coluna EPI para habilitar');expect(text).toContain('Texto anterior preservado');expect(text).toContain('aria-disabled="true"');expect(JSON.stringify(value)).toBe(before);
 const linked=html(Annex8NeutralizationControls,{value,onChange:()=>undefined,presentation:{epis:[{epiId:7,equipment:'Luva'}]}},mode);
 expect(linked).not.toContain('Vincule um equipamento na coluna EPI para habilitar');
});

it.each(['light','dark'] as const)('enables EPI recognition only when every listed item has valid CA and Eficaz in %s',mode=>{
 const value={version:1,method:'CONFIRMED',representative:'CONFIRMED',reference:'',findings:'',neutralization:{mode:'DECLARATORY',decision:'NEUTRALIZED',epiIds:[7],declarations:{selection:true,performance:true,use:true,management:true},basis:'Observação preservada',evidence:''}};
 const good={epiId:7,equipment:'Luva',ca:'123',isValid:true,expiredDate:'2099-12-31',efficientlyCheck:true,rawSituation:'VÁLIDO'};
 const enabled=html(Annex8NeutralizationControls,{value,onChange:()=>undefined,presentation:{epis:[good,{...good,epiId:8}]}},mode);
 expect(enabled).not.toContain('disabled=""');expect(enabled).not.toContain('Todos os EPIs listados devem ter');
 for(const patch of [{efficientlyCheck:false},{isValid:false},{expiredDate:'2020-01-01'},{expiredDate:null},{rawSituation:'CANCELADO'}]){
 const blocked=html(Annex8NeutralizationControls,{value,onChange:()=>undefined,presentation:{epis:[good,{...good,epiId:8,...patch}]}},mode);
 expect(blocked).toContain('Todos os EPIs listados devem ter CA válido');expect(blocked).toContain('disabled=""');expect(blocked).toContain('Observação preservada');
 }
});

it.each(['light', 'dark'] as const)('keeps an edit shortcut for each EPI even when recognition is blocked in %s', mode => {
 const value = { version: 1, method: 'CONFIRMED', representative: 'CONFIRMED', reference: '', findings: '' };
 const presentation = { epis: [
  { epiId: 7, equipment: 'Luva', ca: '38257', isValid: true, expiredDate: '2099-12-31', efficientlyCheck: false },
  { epiId: 8, equipment: 'Outra luva', ca: '35975', isValid: false, expiredDate: '2020-01-01', efficientlyCheck: true },
 ] };
 const text = html(Annex8NeutralizationControls, { value, presentation, onChange: () => undefined, onEditEpi: () => undefined }, mode);
 expect(text).toContain('aria-label="Editar EPI CA 38257"');
 expect(text).toContain('aria-label="Editar EPI CA 35975"');
 expect(text).toContain('marque “Eficaz”');
 expect(text).toContain('vigência confirmada');
 expect(text).toContain('Todos os EPIs listados devem ter CA válido');
 const readOnly = html(Annex8NeutralizationControls, { value, presentation, onChange: () => undefined }, mode);
 expect(readOnly).not.toContain('Editar EPI');
});

it.each(['light','dark'] as const)('blocks the individual ineffective EPI without blocking its editor, then uses the refreshed saved link in %s', mode => {
 const value={version:1,method:'CONFIRMED',representative:'CONFIRMED',reference:'',findings:'',neutralization:{mode:'DECLARATORY',decision:'NEUTRALIZED',epiIds:[7],declarations:{selection:true,performance:true,use:true,management:true},basis:'Texto preservado',evidence:''}};
 const good={epiId:7,equipment:'Luva eficaz',ca:'38257',isValid:true,expiredDate:'2099-12-31',efficientlyCheck:true};
 const bad={...good,epiId:8,equipment:'Luva não eficaz',ca:'35975',efficientlyCheck:false};
 const before=JSON.stringify({value,good,bad});
 const render=(epis:any[],selectionPending=false)=>html(Annex8NeutralizationControls,{value,presentation:{epis},selectionPending,onChange:()=>{throw Error('Rendering must not edit data');},onEditEpi:()=>undefined},mode);
 const input=(markup:string,id:number)=>markup.match(new RegExp(`<input[^>]*name="epi-${id}"[^>]*>`))?.[0];
 const blocked=render([good,bad]);
 expect(input(blocked,7)).not.toContain('disabled');
 expect(input(blocked,8)).toContain('disabled');
 const edit=blocked.match(/<button[^>]*aria-label="Editar EPI CA 35975"[^>]*>/)?.[0];
 expect(edit).toBeDefined();expect(edit).not.toContain('disabled');
 const saved=render([good,{...bad,efficientlyCheck:true}]);
 expect(input(saved,8)).not.toContain('disabled');
 const refreshing=render([good,{...bad,efficientlyCheck:true}],true);
 expect(input(refreshing,7)).toContain('disabled');expect(input(refreshing,8)).toContain('disabled');
 expect(refreshing.match(/<button[^>]*aria-label="Editar EPI CA 35975"[^>]*>/)?.[0]).not.toContain('disabled');
 expect(JSON.stringify({value,good,bad})).toBe(before);
});
