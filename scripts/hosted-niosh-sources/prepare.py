"""Build Portuguese NIOSH sheets and verifiable English originals."""
from pathlib import Path
from bs4 import BeautifulSoup
import json,hashlib,html
from urllib.parse import urljoin
from sheet_layout import build_all
ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT.parent/'api/scripts/niosh-catalogue/cache'
OUT=ROOT/'public/biblioteca/niosh';OUT.mkdir(parents=True,exist_ok=True)
registry=build_all(CACHE,OUT)
(ROOT/'src/core/utils/hosted-niosh-sources.registry.json').write_text(json.dumps(registry,separators=(',',':'))+'\n')
style='body{font:17px/1.5 system-ui;max-width:1000px;margin:auto;padding:24px;color:#20262e;background:#fff}section{margin:24px 0;scroll-margin-top:20px}h1{line-height:1.2}a{color:#0645ad}:target{outline:3px solid #a87810;padding:12px}table{border-collapse:collapse}td,th{border:1px solid #888;padding:8px}@media(prefers-color-scheme:dark){body{color:#eee;background:#12151a}a{color:#b8d4ff}}'
# Supplementary NPG instructions, preserving existing named section anchors.
for name in ['pgintrod.html','firstaid.html','protect.html']:
 raw=(Path('/private/tmp/sst-niosh-sources')/name).read_bytes();s=BeautifulSoup(raw,'html.parser');main=s.find('main');assert main
 title=main.find('h1').get_text(' ',strip=True);origin='https://www.cdc.gov/niosh/npg/'+name
 for bad in main.find_all(['script','style','iframe','object','embed','form','input','button','img','svg','noscript']):bad.decompose()
 for tag in main.find_all(True):
  attrs={k:v for k,v in tag.attrs.items() if k in ['id','name','colspan','rowspan']}
  if tag.name=='a':
   href=tag.get('href','');u=urljoin(origin,href)
   if href.startswith('#'):attrs['href']=href
   elif u.startswith('https://'):attrs['href']=u
  tag.attrs=attrs
 body=str(main);b=f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';base-uri \'none\';form-action \'none\'"><title>{html.escape(title)} · SimpleSST</title><style>{style}</style><header><p lang="pt-BR">Cópia do conteúdo CDC/NIOSH consultado em 13/12/2026. Original em inglês, sem atualização automática.</p><a href="{origin}">Original CDC/NIOSH</a></header>{body}</html>'.encode()
 (OUT/name).write_bytes(b);(OUT/(name+'.metadata.json')).write_text(json.dumps({'title':title,'origin':origin,'retrievedAt':'2026-12-13','sourceSha256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(b).hexdigest()},indent=2)+'\n')
 for tag in s.find_all(attrs={'id':True}):
  if main.find(id=tag['id']):assert BeautifulSoup(b,'html.parser').find(id=tag['id'])
# Integral official archival PDF, single physical page.
pdf=Path('/private/tmp/sst-niosh-sources/2005-110.pdf').read_bytes();assert pdf.startswith(b'%PDF')
(OUT/'2005-110.pdf').write_bytes(pdf)
(OUT/'2005-110.pdf.metadata.json').write_text(json.dumps({'title':'NIOSH 2005-110 · edição histórica de dezembro de 2004','origin':'https://stacks.cdc.gov/view/cdc/209863/cdc_209863_DS1.pdf','retrievedAt':'2026-12-13','sha256':hashlib.sha256(pdf).hexdigest(),'copyType':'PDF integral oficial sem alteração; publicação histórica, não recomendação automática de exames.'},indent=2)+'\n')
