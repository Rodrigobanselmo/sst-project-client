"""Bilingual, source-bound NIOSH reference sheets. Stable citation anchors in both languages."""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urljoin,urlparse
import json,re,html,hashlib,unicodedata,shutil
from limit_language import translate as limit_translation
HERE=Path(__file__).parent
LABELS={'Synonyms & Trade Names':'Sinônimos e nomes comerciais','CAS No.':'Número CAS','RTECS® No.':'Identificador RTECS','DOT ID & Guide':'Transporte DOT e guia','Formula':'Fórmula química','Conversion':'Conversão de concentração','IDLH':'IPVS / IDLH','Exposure Limits':'Limites de exposição','Measurement Methods':'Métodos de medição','Physical Description':'Descrição física','Molecular Weight':'Massa molecular','Boiling Point':'Ponto de ebulição','Melting Point':'Ponto de fusão','Freezing Point':'Ponto de congelamento','Solubility':'Solubilidade','Vapor Pressure':'Pressão de vapor','Ionization Potential':'Potencial de ionização','Specific Gravity':'Densidade relativa','Relative Gas Density':'Densidade relativa do gás','Flash Point':'Ponto de fulgor','Upper Explosive Limit':'Limite superior de explosividade','Lower Explosive Limit':'Limite inferior de explosividade','Minimum Explosive Concentration':'Concentração mínima explosiva','':'Classificação de inflamabilidade','Incompatibilities & Reactivities':'Incompatibilidades e reatividade','Exposure Routes':'Vias de exposição','Symptoms':'Sintomas','Target Organs':'Órgãos-alvo','Cancer Site':'Sítio de câncer','Personal Protection/Sanitation':'Proteção pessoal e higiene','First Aid':'Primeiros socorros','Respirator Recommendations':'Proteção respiratória','See also':'Referências complementares'}
GROUPS=[('identificacao','Identificação','Identification',['Synonyms & Trade Names','CAS No.','Formula','RTECS® No.','DOT ID & Guide','Conversion']),('limites','Limites e avaliação','Exposure assessment',['IDLH','Exposure Limits','Measurement Methods']),('propriedades','Propriedades físico-químicas','Chemical and physical properties',['Physical Description','Molecular Weight','Boiling Point','Melting Point','Freezing Point','Solubility','Vapor Pressure','Ionization Potential','Specific Gravity','Relative Gas Density','Flash Point','Upper Explosive Limit','Lower Explosive Limit','Minimum Explosive Concentration','']),('efeitos','Efeitos e exposição','Health effects',['Exposure Routes','Symptoms','Target Organs','Cancer Site']),('seguranca','Proteção e primeiros socorros','Protection and first aid',['Incompatibilities & Reactivities','Personal Protection/Sanitation','First Aid','Respirator Recommendations']),('referencias','Referências complementares','Additional references',['See also'])]
EXPECTED=['Formula','Conversion','RTECS® No.','DOT ID & Guide','Cancer Site','Symptoms','Target Organs','IDLH','Molecular Weight','Boiling Point','Melting Point','Freezing Point','Solubility','Vapor Pressure','Ionization Potential','Specific Gravity','Relative Gas Density','Flash Point','Upper Explosive Limit','Lower Explosive Limit','Minimum Explosive Concentration','']
WIDE={'Synonyms & Trade Names','Physical Description','Symptoms','Respirator Recommendations','See also'}
def anchor(s):return re.sub('[^a-z0-9]+','-',s.lower()).strip('-') or 'flammability-classification'
def norm(s):return re.sub(r'\s+','',unicodedata.normalize('NFKC',s or ''))
def esc(s):return html.escape(str(s),quote=True)
def paragraphs(s):return ''.join('<p>'+esc(line)+'</p>' for line in s.split('\n') if line.strip())
def sanitizer(body,origin):
 for bad in body.find_all(['script','style','iframe','object','embed','form','input','button','img','svg']):bad.decompose()
 for tag in body.find_all(True):
  attrs={}
  if tag.name=='a':
   u=urljoin(origin,tag.get('href',''))
   if u.startswith('https://'):attrs={'href':u,'rel':'noopener noreferrer'}
  if tag.name in ['td','th']:attrs.update({k:v for k,v in tag.attrs.items() if k in ['colspan','rowspan']})
  tag.attrs=attrs
 return str(body)
def localized_number(raw):return re.sub(r'(?<=\d)\.(?=\d)',',',raw)
def field_translation(file,field,raw,translations):
 if field in translations.get(file,{}):
  item=translations[file][field];assert norm(item['original'])==norm(raw),(file,field,'stale translation')
  return item['value'] or ('Não determinado na fonte (?)' if raw.strip()=='?' else 'Não informado na ficha original.')
 if field=='Exposure Limits':return limit_translation(raw)
 if field in ['CAS No.','RTECS® No.']:return raw
 if field=='Synonyms & Trade Names':return raw
 if field in ['Formula','Conversion']:
  text=raw
  for a,b in {'Hydrated mineral silicates':'Silicatos minerais hidratados','Varies':'Varia','approx':'aproximado','hydrogenated':'hidrogenado','as Fe':'como Fe','fume':'fumos'}.items():text=text.replace(a,b)
  return localized_number(text) if field=='Conversion' else text
 if field=='See also':return 'Consulte as publicações e fichas relacionadas à referência original.'
 raise ValueError(('Missing Portuguese translation',file,field,raw[:100]))
def hosted_link(url):
 p=urlparse(url)
 if p.netloc=='www.cdc.gov':
  if p.path in ['/niosh/npg/pgintrod.html','/niosh/npg/firstaid.html','/niosh/npg/protect.html']:return '/biblioteca/niosh/'+p.path.rsplit('/',1)[-1]+('#'+p.fragment if p.fragment else '')
  if p.path=='/niosh/docs/2005-110/':return '/biblioteca/niosh/2005-110.pdf#page=1'
 return url
def link_label(url,text):
 if '/npg/pgintrod.html' in url:return 'Interpretação do guia NIOSH'+(' · proteção respiratória' if '#' in url else '')
 if '/npg/firstaid.html' in url:return 'Procedimentos de primeiros socorros'
 if '/npg/protect.html' in url:return 'Códigos de proteção e higiene'
 if '/2005-110/' in url:return 'Exames médicos · publicação histórica de 2004 · p. 1'
 if 'ilo.org' in url:return 'Ficha internacional de segurança química (ICSC)'
 if '/niosh/docs/2003-154/pdfs/' in url:return 'NIOSH '+url.rsplit('/',1)[-1].replace('.pdf','')
 text=limit_translation(text)
 return text.replace('INTRODUCTION','Introdução').replace('OSHA Methods','Métodos OSHA').replace('Click here','Consultar referência').replace('See procedures','Consultar procedimentos').replace('See protection codes','Consultar códigos de proteção')
def chrome():return '<div class="topbar"><div class="shell"><a class="brand" href="/biblioteca/niosh/index.html">SimpleSST<span>Biblioteca técnica · NIOSH</span></a><fieldset class="themes"><legend>Aparência</legend><label><input id="theme-auto" type="radio" name="theme" checked>Automático</label><label><input id="theme-light" type="radio" name="theme">Claro</label><label><input id="theme-dark" type="radio" name="theme">Escuro</label></fieldset></div></div>'
def _document(title,body):return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'self\';base-uri \'none\';form-action \'none\'"><title>'+esc(title)+' · NIOSH · SimpleSST</title><link rel="stylesheet" href="/biblioteca/niosh/sheet.css"></head><body>'+chrome()+body+'</body></html>'
def document(title,body):
 return '\n'.join(line.rstrip() for line in _document(title,body).splitlines())+'\n'
def render(file,name,english_name,cas,reviewed,cards,fields,translations,english=False):
 origin='https://www.cdc.gov/niosh/npg/'+file
 title=english_name if english else name
 actions=f'<a href="/biblioteca/niosh/{file}">Ler em português</a>' if english else f'<a href="/biblioteca/niosh/en/{file}">Ficha completa em inglês</a>'
 header=f'<header class="hero"><p class="eyebrow">Guia de referência · CDC / NIOSH</p><h1>{esc(title)}</h1><p class="source-name">'+('Original em inglês' if english else 'Tradução técnica SimpleSST')+f' · {esc(english_name)}</p><div class="hero-bottom"><div class="badges"><span class="badge">CAS {esc(cas)}</span><span class="badge">Captura · dez/2026</span></div><div class="actions">{actions}<a href="{origin}" target="_blank" rel="noopener noreferrer">Fonte oficial CDC/NIOSH ↗</a><a href="/biblioteca/niosh/index.html">Todas as fichas</a></div></div><details class="provenance"><summary>Procedência, tradução e datas da referência</summary><p>Conteúdo técnico da ficha CDC/NIOSH usada no catálogo. A tradução é do SimpleSST; o original em inglês está disponível em cada campo e em uma ficha completa. Siglas, identificadores e designações comerciais são preservados. Temperaturas em português são apresentadas em Celsius, com arredondamento a duas casas decimais; os valores e unidades originais permanecem disponíveis em inglês.</p><p>Última revisão informada pelo CDC: {esc(reviewed)}. Captura do acervo: dezembro de 2026. Esta cópia não recebe atualizações automáticas. A autoria da fonte é CDC/NIOSH.</p></details></header>'
 nav='<nav class="section-nav" aria-label="Seções da ficha">'+''.join(f'<a href="#grupo-{k}">{esc(en if english else pt)}</a>' for k,pt,en,_ in GROUPS)+'</nav>'
 missing=[];rendered=set();groups=[]
 def card(field):
  ident=fields[field];label=(field or 'Flammability classification') if english else LABELS[field]
  if field not in cards:
   note='The copied source does not provide a separate field with this heading. This absence does not establish that the property does not exist.' if english else 'A ficha original não apresenta um campo específico com este título. A ausência do dado não significa inexistência da propriedade.'
   return f'<section id="{ident}" class="field absent"><h3>{esc(label)}</h3><div class="translation"><p>{note}</p><p class="note">Nota da biblioteca SimpleSST.</p></div></section>'
  data=cards[field];body=data['html']
  if english:content=body
  else:
   pt=field_translation(file,field,data['raw'],translations)
   if field=='Synonyms & Trade Names' and field not in translations.get(file,{}):
    aliases=names_for_aliases[file].get('catalogueSynonyms',[])
    pt='; '.join(aliases) if aliases else names_for_aliases[file]['name']
   if field in ['Respirator Recommendations','Exposure Limits','IDLH']:
    for number in set(re.findall(r'(?<![0-9.,])[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\.[0-9]+)?(?![0-9.,])',data['raw'])):
     localized=number.replace(',','_').replace('.',',').replace('_','.')
     pt=pt.replace(number,localized)
   content='<div class="translation" lang="pt-BR">'+paragraphs(pt)+'</div>'
   if field=='Synonyms & Trade Names':content+='<p class="note">'+('Tradução das designações da variante original do NIOSH.' if field in translations.get(file,{}) else 'Designações em português do catálogo SimpleSST.')+' A lista original do NIOSH está disponível abaixo.</p>'
   links=[]
   for url,text in data['links']:
    item=(hosted_link(url),link_label(url,text))
    if item not in links:links.append(item)
   if links:content+='<div class="section-links">'+''.join(f'<a href="{esc(u)}" target="_blank" rel="noopener noreferrer">{esc(t)}</a>' for u,t in links)+'</div>'
   content+='<details class="english"><summary>Conferir original em inglês</summary><div lang="en">'+body+'</div></details>'
  return f'<section id="{ident}" class="field'+(' wide' if field in WIDE else '')+f'"><h3>{esc(label)}</h3>{content}</section>'
 for key,pt,en,keys in GROUPS:
  contents=[]
  for field in keys:
   if field not in fields:continue
   rendered.add(field)
   if field not in cards:missing.append(field);continue
   contents.append(card(field))
  cls=' safety' if key in ['efeitos','seguranca','limites'] else ''
  groups.append(f'<section id="grupo-{key}" class="group{cls}"><div class="group-title"><h2>{esc(en if english else pt)}</h2></div><div class="fields">'+''.join(contents)+'</div></section>')
 assert rendered==set(fields),(file,'unrendered fields',set(fields)-rendered)
 if missing:groups.append('<section class="group missing" id="dados-ausentes"><div class="group-title"><h2>'+('Fields not reported in the source' if english else 'Dados não informados na ficha original')+'</h2></div><div class="fields">'+''.join(card(f) for f in missing)+'</div></section>')
 glossary='<aside class="glossary"><h2>Leitura das siglas e dos qualificadores</h2><p><strong>REL</strong>: limite recomendado pelo NIOSH. <strong>PEL</strong>: limite permissível da OSHA. <strong>TWA</strong>: média ponderada no tempo. <strong>ST</strong>: curta duração. <strong>C</strong>: valor teto. <strong>Ca</strong>: potencial carcinógeno ocupacional, segundo a indicação da fonte. <strong>APF</strong>: fator de proteção atribuído. <strong>IPVS / IDLH</strong>: imediatamente perigoso à vida ou à saúde.</p><p>As referências NIOSH e OSHA permanecem identificadas separadamente. Os limites e qualificadores apresentados reproduzem a referência consultada.</p></aside>' if not english else ''
 doc=document(title,'<div class="shell">'+header+nav+'<main>'+''.join(groups)+glossary+'</main><footer>Biblioteca técnica SimpleSST · Fonte: CDC/NIOSH · <a href="'+origin+'">Consultar publicação oficial</a></footer></div>')
 if english:doc=doc.replace('<html lang="pt-BR">','<html lang="en">')
 return doc

def build_all(cache,out):
 source_records=json.loads((cache.parent/'snapshot.json').read_text())['records'];source_fields={page['sourceUrl'].rsplit('/',1)[-1]:page['fields'] for r in source_records for page in (r.get('variants')or[r])}
 global names_for_aliases
 translations=json.loads((HERE/'translations-pt-BR.json').read_text());names=json.loads((HERE/'names-pt-BR.json').read_text());names_for_aliases=names;registry={};index=[];(out/'en').mkdir(exist_ok=True);shutil.copyfile(HERE/'sheet.css',out/'sheet.css');field_count=0
 for f in sorted(cache.glob('npgd[0-9][0-9][0-9][0-9].html')):
  raw=f.read_bytes();s=BeautifulSoup(raw,'html.parser');name=names[f.name];assert hashlib.sha256(raw).hexdigest()==name['sourceSha256'],f.name
  origin='https://www.cdc.gov/niosh/npg/'+f.name;cards={};fields={};originals={}
  for card in s.select('div.card.mb-2'):
   h=card.select_one('.card-title');body=card.select_one('.card-body')
   if not body or not body.get_text(strip=True):continue
   field=h.get_text(' ',strip=True) if h else '';assert field in LABELS,field;assert field not in cards
   fields[field]=anchor(field);originals[field]=body.get_text(' ',strip=True)
   links=[(urljoin(origin,a.get('href','')),a.get_text(' ',strip=True)) for a in body.find_all('a',href=True) if urljoin(origin,a.get('href','')).startswith('https://')]
   source_text=source_fields[f.name][field]['text'];assert norm(source_text)==norm(body.get_text(' ',strip=True)),(f.name,field,'source text mismatch')
   cards[field]={'raw':source_text,'html':sanitizer(body,origin),'links':links}
  for field in EXPECTED:fields.setdefault(field,anchor(field))
  reviewed=s.find('meta',attrs={'property':'cdc:last_reviewed'});reviewed=reviewed.get('content','') if reviewed else 'Não informada'
  for english in [False,True]:
   doc=render(f.name,name['name'],name['originalName'],name['cas'],reviewed,cards,fields,translations,english);b=doc.encode();dest=out/('en' if english else '')/f.name;dest.write_bytes(b)
   meta={'title':name['originalName'] if english else name['name'],'origin':origin,'path':'/biblioteca/niosh/'+('en/' if english else '')+f.name,'sourceSha256':hashlib.sha256(raw).hexdigest(),'sha256':hashlib.sha256(b).hexdigest(),'sourceLastReviewed':reviewed,'fields':fields,'language':'en' if english else 'pt-BR','copyType':'Reprodução do conteúdo técnico original em inglês.' if english else 'Tradução técnica SimpleSST com reprodução verificável do original em inglês por campo.','translationSource':'Source-bound reviewed catalogue dictionaries; reviewed limit qualifiers.'}
   (dest.parent/(f.name+'.metadata.json')).write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
   check=BeautifulSoup(doc,'html.parser')
   for field,text in originals.items():assert check.find(id=fields[field]).select_one('.card-body').get_text(' ',strip=True)==text,(f,field,'original changed')
  registry[f.name]={'fields':fields};index.append((name['name'],name['cas'],f.name));field_count+=len(fields)
 index.sort(key=lambda e:unicodedata.normalize('NFKD',e[0]).casefold())
 content='<div class="shell"><header class="hero"><p class="eyebrow">Biblioteca técnica · CDC / NIOSH</p><h1>Fichas de agentes químicos</h1><p class="source-name">Leitura em português, original em inglês e acesso à fonte oficial.</p><p class="note">627 fichas de referência · captura de dezembro de 2026 · sem atualização automática</p></header><main><ul class="index-grid">'+''.join(f'<li><a href="/biblioteca/niosh/{file}">{esc(name)}<small>CAS {esc(cas)}</small></a></li>' for name,cas,file in index)+'</ul><section class="group"><h2>Publicações complementares</h2><p>Documentos originais em inglês.</p><ul><li><a href="pgintrod.html">Interpretação do guia NIOSH</a></li><li><a href="firstaid.html">Procedimentos de primeiros socorros</a></li><li><a href="protect.html">Proteção pessoal e higiene</a></li><li><a href="2005-110.pdf#page=1">Exames médicos · edição histórica de 2004 · p. 1</a></li></ul></section></main><footer>Autoria das fontes: CDC/NIOSH · Tradução e apresentação: SimpleSST</footer></div>'
 (out/'index.html').write_text(document('Fichas de agentes químicos',content))
 print('Bilingual sheets:',len(registry),'stable citation targets:',field_count)
 return registry
