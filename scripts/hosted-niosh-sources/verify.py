from pathlib import Path
from bs4 import BeautifulSoup
import hashlib,json
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'public/biblioteca/niosh'
count=0
for f in OUT.rglob('*.metadata.json'):
 meta=json.loads(f.read_text());doc=f.parent/f.name.removesuffix('.metadata.json');b=doc.read_bytes()
 assert hashlib.sha256(b).hexdigest()==meta['sha256'],doc
 if doc.suffix=='.html':
  s=BeautifulSoup(b,'html.parser');assert not s.find(['script','iframe','form','object','embed'])
  for el in s.find_all(True):assert not any(a.lower().startswith('on') for a in el.attrs)
  for field,ident in meta.get('fields',{}).items():assert s.find(id=ident),(doc,field)
 else:assert b.startswith(b'%PDF')
 count+=1
print('Integrity and safe HTML verified:',count,'source documents')
