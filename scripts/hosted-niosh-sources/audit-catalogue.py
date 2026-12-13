"""Read-only audit of a local catalogue export. No private catalogue data is published."""
from pathlib import Path
from bs4 import BeautifulSoup
from collections import Counter
import json,sys,re,unicodedata
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'public/biblioteca/niosh'
rows=json.loads(Path(sys.argv[1]).read_text());reg=json.loads((ROOT/'src/core/utils/hosted-niosh-sources.registry.json').read_text());counts=Counter();bad=[];cache={};variants=0
def norm(s):return re.sub(r'\s+','',unicodedata.normalize('NFKC',s or ''))
def check(url,field,text,group):
 if not re.fullmatch(r'https://www\.cdc\.gov/niosh/npg/npgd\d{4}\.html',url or ''):return
 file=url.rsplit('/',1)[-1];field='' if field=='Flammability/combustibility' else field
 ident=reg.get(file,{}).get('fields',{}).get(field);counts[group]+=1
 if not ident:bad.append((group,file,field,'missing anchor'));return
 if file not in cache:cache[file]=BeautifulSoup((OUT/file).read_bytes(),'html.parser')
 section=cache[file].find(id=ident)
 if not section:bad.append((group,file,field,'missing section'));return
 if text:
  body=section.select_one('.card-body')
  if not body or norm(text)!=norm(body.get_text(' ',strip=True)):bad.append((group,file,field,'original text mismatch'))
for r in rows:
 data=r.get('json')or{};source=data.get('nioshPocketGuide')or{};variants+=bool(source.get('variants'))
 for group in ['physicochemicalProperties','nioshAdditionalInformation']:
  for value in (data.get(group)or{}).get('fields',{}).values():
   for entry in value.get('entries')or[]:check(entry.get('sourceUrl'),entry.get('sourceField'),entry.get('originalValue'),group)
 for entries in (data.get('nioshChemicalSafetyTranslation')or{}).get('sections',{}).values():
  for entry in entries:check(entry.get('sourceUrl'),entry.get('sourceField'),entry.get('originalText'),'chemicalSafety')
 for page in source.get('variants')or[source]:
  url=page.get('sourceUrl')
  for field in ['Exposure Limits','Respirator Recommendations']:check(url,field,(page.get('fields',{}).get(field)or{}).get('text'),field)
report={'catalogueRecords':len(rows),'variantRecords':variants,'citationsChecked':dict(counts),'totalCitations':sum(counts.values()),'issues':len(bad)}
print(json.dumps(report,ensure_ascii=False,indent=2))
if bad:print(json.dumps(bad[:25],ensure_ascii=False));sys.exit(1)
