"""Publish the public NIOSH source snapshots used by the catalogue, never private records."""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urljoin
import re,json,hashlib,html
ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT.parent/'api/scripts/niosh-catalogue/cache'
OUT=ROOT/'public/biblioteca/niosh';OUT.mkdir(parents=True,exist_ok=True)
registry={}
def anchor(s):return re.sub('[^a-z0-9]+','-',s.lower()).strip('-') or 'flammability-classification'
style='body{font:17px/1.5 system-ui;max-width:1000px;margin:auto;padding:24px;color:#20262e;background:#fff}section{margin:24px 0;scroll-margin-top:20px}h1{line-height:1.2}a{color:#0645ad}:target{outline:3px solid #a87810;padding:12px}table{border-collapse:collapse}td,th{border:1px solid #888;padding:8px}@media(prefers-color-scheme:dark){body{color:#eee;background:#12151a}a{color:#b8d4ff}}'
for f in sorted(CACHE.glob('npgd[0-9][0-9][0-9][0-9].html')):
 raw=f.read_bytes();s=BeautifulSoup(raw,'html.parser');cards=s.select('div.card.mb-2');title=s.find('h1')
 if len(cards)<15 or not title:raise ValueError(f)
 origin='https://www.cdc.gov/niosh/npg/'+f.name
 sections=[];fields={};originals={}
 for card in cards:
  heading=card.select_one('.card-title');body=card.select_one('.card-body')
  if not body or not body.get_text(strip=True):continue
  field=heading.get_text(' ',strip=True) if heading else ''
  ident=anchor(field);assert ident not in fields.values(),(f,field)
  fields[field]=ident;originals[field]=body.get_text(' ',strip=True)
  for bad in body.find_all(['script','style','iframe','object','embed','form','input','button','img']):bad.decompose()
  for tag in body.find_all(True):
   attrs={}
   if tag.name=='a':
    u=urljoin(origin,tag.get('href',''))
    if u.startswith('https://'):attrs={'href':u,'rel':'noopener noreferrer'}
   if tag.name in ['td','th']:
    attrs.update({k:v for k,v in tag.attrs.items() if k in ['colspan','rowspan']})
   tag.attrs=attrs
  sections.append(f'<section id="{ident}"><h2>{html.escape(field or "Flammability classification")}</h2>{body}</section>')
 for expected in ['Formula','Conversion','RTECS® No.','DOT ID & Guide','Cancer Site','Symptoms','Target Organs','IDLH','Molecular Weight','Boiling Point','Melting Point','Freezing Point','Solubility','Vapor Pressure','Ionization Potential','Specific Gravity','Relative Gas Density','Flash Point','Upper Explosive Limit','Lower Explosive Limit','Minimum Explosive Concentration','']:
  if expected not in fields:
   ident=anchor(expected);fields[expected]=ident
   sections.append(f'<section id="{ident}"><h2>{html.escape(expected or "Flammability classification")}</h2><p lang="pt-BR">Nota da biblioteca SimpleSST: a ficha original copiada não apresenta um campo específico com este título. Consulte os demais dados e notas desta ficha; a ausência não significa inexistência da propriedade.</p></section>')
 reviewed=s.find('meta',attrs={'property':'cdc:last_reviewed'});reviewed=reviewed.get('content','') if reviewed else ''
 desc='Reprodução do conteúdo técnico da ficha CDC/NIOSH usada na importação do catálogo. Conteúdo original em inglês; não é tradução nem atualização automática. Captura do acervo: dezembro de 2026.'
 desc += ' Última revisão informada pelo CDC: '+reviewed+'.' if reviewed else ''
 doc=f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';base-uri \'none\';form-action \'none\'"><title>{html.escape(title.get_text(strip=True))} · NIOSH · SimpleSST</title><style>{style}</style></head><body><header><h1>{html.escape(title.get_text(strip=True))}</h1><p lang="pt-BR">{desc}</p><a href="{origin}">Original CDC/NIOSH</a> · <a href="/biblioteca/niosh/index.html">Índice NIOSH</a></header><main>{"".join(sections)}</main></body></html>'
 b=doc.encode();(OUT/f.name).write_bytes(b)
 meta={'title':title.get_text(strip=True),'origin':origin,'path':'/biblioteca/niosh/'+f.name,'sourceSha256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(b).hexdigest(),'sourceLastReviewed':reviewed,'fields':fields,'copyType':desc}
 (OUT/(f.name+'.metadata.json')).write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
 registry[f.name]={'fields':fields}
 # Extraction must preserve every rendered technical card word, including unknown values.
 out=BeautifulSoup(doc,'html.parser')
 for field,text in originals.items():
  assert out.find(id=fields[field]).select_one('.card-body').get_text(' ',strip=True)==text,(f,field)
(ROOT/'src/core/utils/hosted-niosh-sources.registry.json').write_text(json.dumps(registry,separators=(',',':'))+'\n')
items=''.join(f'<li><a href="{f}">{html.escape(json.loads((OUT/(f+".metadata.json")).read_text())["title"])}</a></li>' for f in registry)
(OUT/'index.html').write_text(f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fontes NIOSH · SimpleSST</title><style>{style}</style><h1>Fontes NIOSH</h1><p>Cópias de referência do catálogo. Autoria CDC/NIOSH; conteúdo técnico original em inglês, sem atualização automática. Cada ficha identifica sua procedência e possui metadados de integridade.</p><ul>{items}</ul></html>')
print('Verified technical cards and published',len(registry),'NIOSH sheets')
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

p=OUT/'index.html';text=p.read_text();text=text.replace('</ul>', '</ul><h2>Publicações complementares</h2><ul><li><a href="pgintrod.html">Introdução e interpretação do NPG</a></li><li><a href="firstaid.html">Primeiros socorros</a></li><li><a href="protect.html">Proteção pessoal e higiene</a></li><li><a href="2005-110.pdf#page=1">NIOSH 2005-110 · publicação histórica de dezembro de 2004 · p. 1</a></li></ul>');p.write_text(text)
