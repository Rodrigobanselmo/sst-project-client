import {linkedEpiEditPayload} from './linked-epi-edit';
const row:any={id:'r',riskFactorGroupDataId:'g',riskId:'risk',homogeneousGroupId:'h',json:{nr15ltValue:'120'},activities:{realActivity:'Preservada'}};
const epis:any=[{id:7,epiRiskData:{epiId:7,trainingCheck:false,lifeTimeInDays:30}},{id:9,epiRiskData:{epiId:9,trainingCheck:true,lifeTimeInDays:60}}];
it('changes only the target link and preserves other links and their metadata',()=>{
 const before=JSON.stringify({row,epis});
 const p=linkedEpiEditPayload(row,epis,7,{epiRiskData:{epiId:7,trainingCheck:true}},'company','unit');
 expect(p.epis).toEqual([{epiId:7,trainingCheck:true,lifeTimeInDays:30},epis[1].epiRiskData]);
 expect(p).toMatchObject({id:'r',companyId:'company',workspaceId:'unit',riskFactorGroupDataId:'g',keepEmpty:true});
 expect(p).not.toHaveProperty('json');expect(p).not.toHaveProperty('activities');expect(JSON.stringify({row,epis})).toBe(before);
});
it('rejects unlinked equipment, mismatched target, incomplete scope and read-only rows',()=>{
 for(const args of [[row,epis,8,{epiRiskData:{epiId:8}},'c','w'],[row,epis,7,{epiRiskData:{epiId:9}},'c','w'],[{...row,canEditOnThisEntity:false},epis,7,{epiRiskData:{epiId:7}},'c','w'],[row,epis,7,{epiRiskData:{epiId:7}},'c','']]) expect(()=>linkedEpiEditPayload(...args as Parameters<typeof linkedEpiEditPayload>)).toThrow();
});
