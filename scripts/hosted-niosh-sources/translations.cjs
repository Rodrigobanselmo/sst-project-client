// Reuse source-bound, reviewed catalogue translations. Never invoke the application API.
const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'../../../api/scripts/niosh-catalogue');
const read=n=>JSON.parse(fs.readFileSync(path.join(base,n),'utf8'));
const snapshot=read('snapshot.json'),publicText=read('remaining/public-translations.json');
const {parse:physical}=require(path.join(base,'remaining/extra-properties.cjs'));
const {translate:idlh}=require(path.join(base,'remaining/idlh.cjs'));
const result={};
function add(url,field,original,value,method){const file=url.split('/').pop();result[file]??={};const record={original,value,method};if(result[file][field]&&JSON.stringify(result[file][field])!==JSON.stringify(record)&&result[file][field].value!==value)throw Error('Translation conflict '+file+' '+field);result[file][field]=record;}
for(const r of snapshot.records){
 const props=physical(r,publicText);
 for(const p of Object.values(props.fields))for(const e of p.entries||[])add(e.sourceUrl,e.sourceField==='Flammability/combustibility'?'':e.sourceField,e.originalValue,e.value,'CATALOGUE_REVIEWED_PHYSICOCHEMICAL');
 for(const p of r.variants?.length?r.variants:[r])for(const field of ['Symptoms','Target Organs','Cancer Site','DOT ID & Guide']){const raw=p.fields[field]?.text;if(raw){if(!publicText[raw])throw Error('Missing reviewed text');add(p.sourceUrl,field,raw,publicText[raw],'CATALOGUE_REVIEWED_EXACT_TEXT');}}
 for(const p of r.variants?.length?r.variants:[r])if(p.fields.IDLH?.text)add(p.sourceUrl,'IDLH',p.fields.IDLH.text,idlh(p.fields.IDLH.text),'CATALOGUE_REVIEWED_IDLH');
}
for(const r of read('chemical-safety/translations.json'))for(const list of Object.values(r.data.sections))for(const e of list)add(e.sourceUrl,e.sourceField,e.originalText,e.translatedText,'CATALOGUE_REVIEWED_SAFETY');
for(const r of read('respiratory-translations-pt-BR.json'))for(const e of r.translation.entries)add(e.sourceUrl,'Respirator Recommendations',e.originalText,e.translatedText,'CATALOGUE_REVIEWED_RESPIRATORY');
for(const [file,field]of [['exposure-routes-pt-BR.json','Exposure Routes'],['measurement-methods-pt-BR.json','Measurement Methods']])for(const r of read(file))for(const e of r.metadata.entries)add(e.sourceUrl,field,e.originalText,e.translatedText,'CATALOGUE_REVIEWED_REFERENCE');
// Explicit source-bound corrections take precedence over legacy catalogue conversions.
for(const [file,fields] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname,'reviewed-corrections.json'),'utf8'))))Object.assign(result[file]??={},fields);
fs.writeFileSync(path.join(__dirname,'translations-pt-BR.json'),JSON.stringify(result,null,2)+'\n');
console.log('Source-bound translated sheets:',Object.keys(result).length);
