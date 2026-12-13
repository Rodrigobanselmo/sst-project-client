from pathlib import Path
from bs4 import BeautifulSoup
import json,re,hashlib
from sheet_layout import LABELS,norm
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'public/biblioteca/niosh';registry=json.loads((ROOT/'src/core/utils/hosted-niosh-sources.registry.json').read_text());totals={'sheets':0,'citationTargets':0,'englishOriginalFields':0,'translatedFields':0}
for file,sheet in registry.items():
 pt=BeautifulSoup((OUT/file).read_bytes(),'html.parser');en=BeautifulSoup((OUT/'en'/file).read_bytes(),'html.parser')
 assert pt.html['lang']=='pt-BR' and en.html['lang']=='en'
 for doc in [pt,en]:
  ids=[x['id'] for x in doc.find_all(id=True)];assert len(ids)==len(set(ids)),file
  assert not doc.find(['script','iframe','object','embed','form'])
  assert {i['id'] for i in doc.find_all('input')}=={'theme-auto','theme-light','theme-dark'}
  for tag in doc.find_all(True):assert not any(a.lower().startswith('on') for a in tag.attrs)
  assert doc.find('a',href='https://www.cdc.gov/niosh/npg/'+file)
 assert pt.find('a',href='/biblioteca/niosh/en/'+file) and en.find('a',href='/biblioteca/niosh/'+file)
 for field,ident in sheet['fields'].items():
  p=pt.find(id=ident);e=en.find(id=ident);assert p and e,(file,field)
  assert p.find('h3').get_text()==LABELS[field]
  original=p.select_one('.card-body');counterpart=e.select_one('.card-body')
  assert bool(original)==bool(counterpart),(file,field)
  if original:
   assert original.get_text(' ',strip=True)==counterpart.get_text(' ',strip=True),(file,field)
   assert p.select_one('details.english > summary').get_text()=='Conferir original em inglês'
   assert p.select_one('.translation').get_text(strip=True),(file,field)
   totals['englishOriginalFields']+=1;totals['translatedFields']+=1
  else:assert 'não apresenta um campo específico' in p.get_text(),(file,field)
  totals['citationTargets']+=1
 totals['sheets']+=1
print(json.dumps(totals,indent=2))
# Phrase replacements must not reinterpret Portuguese articles as English qualifiers.
from limit_language import translate
assert translate('Ca Minimize workplace exposure concentrations. See Appendix A') == 'Ca (potencial carcinógeno ocupacional) Minimizar as concentrações de exposição no ambiente de trabalho. Consultar Apêndice A'
source=json.loads((ROOT.parent/'api/scripts/niosh-catalogue/snapshot.json').read_text())
for record in source['records']:
 for page in record.get('variants')or[record]:
  translate((page.get('fields',{}).get('Exposure Limits')or{}).get('text',''))
