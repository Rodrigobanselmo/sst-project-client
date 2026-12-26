import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joinRiskToolGseRows } from './join-risk-tool-gse-rows.util';
import { chemicalCriteria } from 'core/utils/chemical-measurement';
test('o catálogo resumido não apaga os limites e frações resolvidos para a avaliação',()=>{
 const relation:any={id:'rf',name:'Agente do período',type:'QUI',nr15lt:'2',unit:'mg/m3',appendix:'11',json:{limitSpecifications:{version:1,fields:{twa:{fraction:'RESPIRABLE',notes:'Referência do período',values:[{value:'0.1',unit:'mg/m3',fraction:'RESPIRABLE',notes:''}]}}}}};
 const row:any={id:'assessment',riskId:'rf',riskFactor:relation};
 const input:any={isCatalogFetched:true,riskCatalog:[{id:'rf',name:'Nome atual',type:'QUI',nr15lt:'99',twa:'9',unit:'ppm'}],riskDataQuery:[row],homoId:'g',selectedGhoFilter:{},riskGroupId:'group'};
 const before=JSON.stringify(input),joined=joinRiskToolGseRows(input);
 assert.equal(joined[0][1].nr15lt,'2');assert.equal(joined[0][1].unit,'mg/m3');assert.equal(chemicalCriteria(joined[0][1]).find(o=>o.field==='twa')?.fraction,'RESPIRABLE');assert.equal(JSON.stringify(input),before);
});
test('sem relação completa mantém a opção do catálogo disponível',()=>{
 const joined=joinRiskToolGseRows({isCatalogFetched:true,riskCatalog:[{id:'rf',name:'Agente',type:'QUI',twa:'1',unit:'mg/m3'} as any],riskDataQuery:[{id:'assessment',riskId:'rf'} as any],homoId:'g',selectedGhoFilter:{},riskGroupId:'group'});
 assert.equal(joined[0][1].twa,'1');
});
