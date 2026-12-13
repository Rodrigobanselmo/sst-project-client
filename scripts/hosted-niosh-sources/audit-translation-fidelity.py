"""Independent numerical/unit/qualifier audit of the published bilingual source sheets."""
from pathlib import Path
from bs4 import BeautifulSoup
from decimal import Decimal,ROUND_HALF_UP
from collections import Counter
import json,re,unicodedata
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'public/biblioteca/niosh';SOURCE=ROOT.parent/'api/scripts/niosh-catalogue/snapshot.json'
PHYSICAL={'Molecular Weight','Boiling Point','Melting Point','Freezing Point','Solubility','Vapor Pressure','Ionization Potential','Specific Gravity','Relative Gas Density','Flash Point','Upper Explosive Limit','Lower Explosive Limit','Minimum Explosive Concentration','','Physical Description'}
NUM=re.compile(r'(?<![A-Za-z0-9])[-+]?\d+(?:[.,]\d+)*')
TEMP=re.compile(r'(?<![0-9.,])(-?\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*-\s*(-?\d+(?:,\d{3})*(?:\.\d+)?))?\s*°F')
UNIT=re.compile(r'(?<![A-Za-z])(?:[µμ]g|mg|g)(?:\s+[A-Z][A-Za-z0-9]*)?\s*/\s*(?:cm\s*3|m\s*3|kg|L)|\b(?:ppm|ppb|mppcf|mmHg|atm|eV)\b|°[FC]|%')
QUALIFIERS=[(r'\bin animals\b',r'\bem animais\b','animal evidence'),(r'\bin humans\b',r'\b(?:em humanos|no homem|em seres humanos)\b','human evidence'),(r'potential occupational carcinogen',r'potencial carcinogeno ocupacional','potential occupational carcinogen'),(r'\bexcept\b',r'\b(?:exceto|excecao)\b','exception'),(r'unknown concentrations',r'concentracoes desconhecidas','unknown concentration'),(r'\bescape\b',r'\bfuga\b','escape'),(r'\bdecompos\w*',r'\bdecompo\w*','decomposition'),(r'\bsublim\w*',r'\bsublim\w*','sublimation'),(r'\bapprox\w*',r'\baproxim\w*','approximation'),(r'\bvar(?:y|ies)\b',r'\bvari\w*','variable property'),(r'\binsoluble\b',r'\binsolu(?:vel|veis)\b','insolubility'),(r'\bmiscible\b',r'\bmiscivel\b','miscibility'),(r'\bnoncombustible\b',r'nao combusti(?:vel|veis)','noncombustible'),(r'\bnonflammable\b',r'nao inflamavel','nonflammable')]
def norm(s):return re.sub(r"\s+","",plain(s))
def plain(s):return unicodedata.normalize('NFKC',s or '')
def fold(s):return unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
def number(token,locale):
 sign=''
 if token.startswith(('-','+')):sign,token=token[0],token[1:]
 if locale=='en':
  if re.fullmatch(r'\d{1,3}(?:,\d{3})+(?:\.\d+)?',token):token=token.replace(',','')
 elif re.fullmatch(r'\d{1,3}(?:\.\d{3})+(?:,\d+)?',token):token=token.replace('.','').replace(',','.')
 else:token=token.replace(',','.')
 try:return Decimal(sign+token)
 except Exception:return None
assert number('10,701','en') == Decimal('10701')
assert number('5927,22','pt') == Decimal('5927.22')
assert TEMP.fullmatch('10,701°F')
issues=[];counts=Counter();qualifiers=Counter();docs={};variants=set()
source=json.loads(SOURCE.read_text());pages={}
for record in source['records']:
 for page in record.get('variants')or[record]:
  file=page['sourceUrl'].rsplit('/',1)[-1];pages[file]=page
  if record.get('variants'):variants.add(file)
for file,page in pages.items():
 doc=BeautifulSoup((OUT/file).read_bytes(),'html.parser');meta=json.loads((OUT/(file+'.metadata.json')).read_text());docs[file]=doc
 for field,data in page['fields'].items():
  raw=data.get('text','');ident=meta['fields'].get(field)
  if not raw:continue
  section=doc.find(id=ident);pt=section.select_one('.translation').get_text(' ',strip=True);original=section.select_one('.card-body').get_text(' ',strip=True)
  if re.sub(r'\s+','',plain(original))!=re.sub(r'\s+','',plain(raw)):issues.append([file,field,'English original differs'])
  counts['originalFields']+=1
  if field=='Synonyms & Trade Names' and file in variants:
   correction=json.loads((ROOT/'scripts/hosted-niosh-sources/reviewed-corrections.json').read_text())[file][field]
   assert norm(pt)==norm(correction['value']),(file,'variant synonyms')
   assert norm(raw)==norm(correction['original']),(file,'variant source')
  if field in ['Synonyms & Trade Names','See also']:continue # Curated names and separately linked references are explicitly identified.
  expected=plain(raw);actual=plain(pt)
  if field=='IDLH':expected='\n'.join(l for l in expected.split('\n') if not l.startswith('See:'))
  if field in PHYSICAL:
   def temperature(m):
    vals=[((Decimal(x.replace(',',''))-32)*5/9).quantize(Decimal('.01'),rounding=ROUND_HALF_UP) for x in [m[1],m[2]] if x is not None]
    counts['fahrenheitConversions']+=len(vals)
    return ' to '.join(str(x) for x in vals)+' °C'
   expected=TEMP.sub(temperature,expected)
   if field=='Vapor Pressure':
    def pressure(m):
     counts['atmosphereConversions']+=1
     return str((Decimal(m[1])*760).quantize(Decimal('.00000001'),rounding=ROUND_HALF_UP))+' mmHg'
    expected=re.sub(r'(\d+(?:\.\d+)?)\s*atm\b',pressure,expected)
  en_nums=NUM.findall(expected);pt_nums=NUM.findall(actual)
  if len(en_nums)!=len(pt_nums):issues.append([file,field,'numeric count',en_nums,pt_nums])
  else:
   for a,b in zip(en_nums,pt_nums):
    if a!=b and (number(a,'en') is None or number(a,'en')!=number(b,'pt')):issues.append([file,field,'numeric value',a,b])
    counts['numericValues']+=1
  def units(t):return Counter(re.sub(r'\s+','',u).replace('µ','μ') for u in UNIT.findall(t))
  if units(expected)!=units(actual):issues.append([file,field,'units',dict(units(expected)),dict(units(actual))])
  counts['unitFields']+=1
  a,b=fold(raw),fold(pt)
  for pattern,translated,key in QUALIFIERS:
   if re.search(pattern,a):
    qualifiers[key]+=1
    if not re.search(translated,b):issues.append([file,field,'qualifier',key])
  if field=='Exposure Limits':
   for token,translated in [(r'\[skin\]',r'\[pele\]'),(r'\bresp\b',r'\brespiravel\b'),(r'\btotal\b',r'\btotal\b')]:
    if len(re.findall(token,a))!=len(re.findall(translated,b)):issues.append([file,field,'limit fraction/route',token])
  if field=='Respirator Recommendations':
   filters=lambda t:Counter(re.findall(r'\b[NRP](?:95|99|100)\b',t))
   if filters(raw)!=filters(pt):issues.append([file,field,'respirator filters',dict(filters(raw)),dict(filters(pt))])
  if field=='':
   if re.findall(r'\bClass\s+([IVX]+[ABC]?)',raw)!=re.findall(r'\bclasse\s+([IVX]+[ABC]?)',pt,re.I):issues.append([file,field,'flammability class'])
report={'sheets':len(pages),'variantSourceSheets':len(variants),'checks':dict(counts),'qualifiers':dict(qualifiers),'issues':len(issues)}
print(json.dumps(report,ensure_ascii=False,indent=2));Path('/private/tmp/sst-niosh-sources/fidelity-issues.json').write_text(json.dumps(issues,ensure_ascii=False,indent=2)+'\n')

assert not issues, f'{len(issues)} fidelity issues; inspect /private/tmp/sst-niosh-sources/fidelity-issues.json'
