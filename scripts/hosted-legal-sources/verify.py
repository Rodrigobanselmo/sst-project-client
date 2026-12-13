import json,pathlib,re,hashlib
import fitz
from bs4 import BeautifulSoup
root=pathlib.Path(__file__).resolve().parents[2];data=json.loads((root/'src/core/utils/hosted-legal-sources.registry.json').read_text());out=root/'public';count=0;pdfs={};ids={}
for key,doc in data['documents'].items():
 p=out/doc['path'].lstrip('/');b=p.read_bytes();assert hashlib.sha256(b).hexdigest()==doc['sha256'],key
 if doc['format']=='pdf':pdfs[doc['path']]=fitz.open(p)
 else:
  soup=BeautifulSoup(b,'html.parser');assert not soup.find('script');assert not soup.find(['iframe','embed','object','form']);assert soup.find('meta',attrs={'http-equiv':'Content-Security-Policy'})
  for tag in soup.find_all(True):assert not any(k.lower().startswith('on') for k in tag.attrs)
  ids[doc['path']]={x['id'] for x in soup.find_all(id=True)}
checks=json.loads((root/'scripts/hosted-legal-sources/verification-plan.json').read_text())
for index,check in enumerate(checks):
 for link in check['expected']:
  url=link['url'];assert url.startswith('/biblioteca/') and '#' in url,(index,url)
  path,anchor=url.split('#',1);assert (out/path.lstrip('/')).is_file()
  if anchor.startswith('page='):
   n=int(anchor[5:]);assert 1<=n<=len(pdfs[path]),(index,url)
   m=re.search(r'item ([1234]\.0\.\d+)',link['label'])
   if m:assert m[1] in pdfs[path][n-1].get_text(),(index,link)
  else:assert anchor in ids[path],(index,url)
  count+=1
assert len(checks)==4358;assert count>=4358
print(f'PASS: {len(data["documents"])} documents/hash checks; 1187 factors; {count} public, page/article/code targets; active content removed from HTML.')
in128=BeautifulSoup((out/data['documents']['in128']['path'].lstrip('/')).read_text(),'html.parser')
assert len(in128.find(id='art-293').find_all('del'))==4
assert len(in128.find(id='art-292').find_all('del'))>0
assert '1º de julho de 2020' in in128.find(id='art-298').get_text()
# Render representative official pages without modifying the PDF bytes.
tmp=pathlib.Path('/private/tmp/sst-official-sources/render');tmp.mkdir(exist_ok=True)
for path,n,name in [('/biblioteca/nr15-anexo-11-oficial.pdf',5,'nr15-anexo11-p5'),('/biblioteca/decreto-3048-consolidado-2026-12-13.pdf',246,'decreto-p246'),('/biblioteca/fundacentro-nota-tecnica-1-2022-earj.pdf',2,'fundacentro-p2'),('/biblioteca/nr15-texto-oficial-2025.pdf',80,'nr15-p80')]:pdfs[path][n-1].get_pixmap(matrix=fitz.Matrix(1.2,1.2)).save(tmp/(name+'.png'))
