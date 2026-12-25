import { annex13DeclarationContext, annex13DeclarationReviewed, annex13DeclarationError } from './annex13-declaration';
const reference={description:'Grau Máximo — NR15 Anexo 13',activityType:'INSALUBRIDADE',grauInsalubridade:'MAX',subActivities:[{description:'Manipulação de óleos minerais.'}]};
const risk={id:'risk',name:'Hidrocarbonetos',activities:[reference]};
function draft(){const value:any={realActivity:'Lubrificação da bomba com óleo mineral de baixo refino.',activities:[{description:reference.description,activityType:'INSALUBRIDADE',subActivity:reference.subActivities[0].description}],annex13Declaration:{version:1,statement:'Caracterização técnica declarada e revisada para a atividade.',reviewed:true}};value.annex13Declaration.context=annex13DeclarationContext(risk,value);return value;}
it('accepts reviewed declaration without product identification or FDS',()=>expect(annex13DeclarationReviewed(risk,draft())).toBe(true));
it('rejects stale review and a forged reference even with regenerated context',()=>{const value=draft();value.realActivity='Outra atividade';expect(annex13DeclarationReviewed(risk,value)).toBe(false);value.activities[0].subActivity='Outra operação';value.annex13Declaration.context=annex13DeclarationContext(risk,value);expect(annex13DeclarationReviewed(risk,value)).toBe(false);});
it('rejects empty, oversized, invalid product ID and invalid version contracts',()=>{for(const patch of [{statement:''},{statement:'x'.repeat(8001)},{version:2},{productId:'other-company'},{reviewed:'true'}]){const value=draft();Object.assign(value.annex13Declaration,patch);expect(annex13DeclarationError(value)).toBeDefined();}});

it('preserves the original acceptance after documentation-only changes without rewriting the accepted context', () => {
  const r:any={...risk,json:{nr15ChemicalReview:{version:'v1',status:'REVIEW_REQUIRED',referenceDegree:null,possibleDegrees:['MED','MAX'],condition:'Original notes',sources:['https://example.test/old']}}};
  const value=draft();value.annex13Declaration.context=annex13DeclarationContext(r,value);
  const accepted=value.annex13Declaration.context;
  r.json.nr15ChemicalReview.condition+='\n\nAdditional bibliography';r.json.nr15ChemicalReview.sources.push('/biblioteca/nr15-anexo-13-oficial.pdf#page=3');
  expect(annex13DeclarationReviewed(r,value)).toBe(true);expect(value.annex13Declaration.context).toBe(accepted);
});
it.each(['status','referenceDegree','possibleDegrees','version','eligibility'])('requires review when technical criterion %s changes despite unchanged notes', (key) => {
  const r:any={...risk,json:{nr15ChemicalReview:{version:'v1',status:'REVIEW_REQUIRED',referenceDegree:null,possibleDegrees:['MED','MAX'],condition:'Notes',sources:[]}}};
  const value=draft();value.annex13Declaration.context=annex13DeclarationContext(r,value);
  r.json.nr15ChemicalReview[key]=key==='possibleDegrees'?['MED']:key==='eligibility'?{decision:'NOT_ESTABLISHED'}:'changed';
  expect(annex13DeclarationReviewed(r,value)).toBe(false);
});
it.each(['id','name','cas','activities'])('requires review when identity or catalogue %s changes', (key) => {
  const r:any={...risk,cas:'123-45-6'};const value=draft();value.annex13Declaration.context=annex13DeclarationContext(r,value);
  r[key]=key==='activities'?[{...reference,grauInsalubridade:'MED'}]:'changed';expect(annex13DeclarationReviewed(r,value)).toBe(false);
});
it('rejects malformed saved contexts and changed scenario declarations',()=>{
  const value=draft();value.annex13Declaration.context='{invalid';expect(annex13DeclarationReviewed(risk,value)).toBe(false);
  value.annex13Declaration.context=annex13DeclarationContext(risk,value);value.annex13Declaration.statement+=' changed';expect(annex13DeclarationReviewed(risk,value)).toBe(false);
});
