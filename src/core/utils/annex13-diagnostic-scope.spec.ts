import assert from 'node:assert/strict';
import { isQuantitativeOnlyAnnex11Assessment as quantitativeOnly } from './annex13-diagnostic-scope';
const risk = { appendix: '11' };
assert.equal(quantitativeOnly(risk, {json:{type:'QUI',chemicalMeasurementVersion:1}}),true);
assert.equal(quantitativeOnly(risk, {json:{type:'QUI'}}),true);
assert.equal(quantitativeOnly(risk, {}),false);
assert.equal(quantitativeOnly({appendix:'13'}, {json:{type:'QUI'}}),false);
for (const activities of [
  {realActivity:'Pintura com pigmento de chumbo'},
  {annex13Declaration:{reviewed:false}},
  {activities:[{activityType:'INSALUBRIDADE',normativeCode:'NR15_13_LEAD'}]},
]) {
 const row={json:{type:'QUI',chemicalMeasurementVersion:1},activities};
 const before=JSON.stringify(row);
 assert.equal(quantitativeOnly(risk,row),false);
 assert.equal(JSON.stringify(row),before);
}
console.log('7 casos: quantitativo isolado, legado, atividade e coexistência preservados.');
