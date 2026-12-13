"""Publish immutable official reference copies and deterministic, reviewed citation targets.
Run with BeautifulSoup4 and PyMuPDF; inputs are downloaded official artifacts, never executed.
"""
import pathlib,json,shutil,hashlib,re,html,unicodedata,sys
from bs4 import BeautifulSoup
import fitz
ROOT=pathlib.Path(__file__).resolve().parents[2]; API=ROOT.parent/'api'; TEMP=pathlib.Path('/private/tmp/sst-official-sources'); OUT=ROOT/'public/biblioteca';OUT.mkdir(exist_ok=True)
DATE='2026-12-13'; downloads=json.loads((TEMP/'downloads.json').read_text());byurl={r['url']:r for r in downloads};docs={};pdfs={};normalized={}
NR=next(u for u in byurl if 'nr-15-atualizada' in u);RPS='https://www.planalto.gov.br/ccivil_03/decreto/d3048.htm';ANN='https://www.planalto.gov.br/ccivil_03/decreto/d3048anexoii-iii-iv.htm';IN='https://portalin.inss.gov.br/in/540';ES=next(u for u in byurl if '/esocial/' in u);FUND=next(u for u in byurl if '/fundacentro/' in u);TST=next(u for u in byurl if 'tst.jus' in u)
def norm(s):return ' '.join(re.sub('[^a-z0-9]+',' ',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).split())
def publish_pdf(key,file,name,label,origin):
 b=pathlib.Path(file).read_bytes();assert b.startswith(b'%PDF');target=OUT/name;target.write_bytes(b);d=fitz.open(file);pdfs[key]=d
 normalized[key]=[norm(p.get_text()) for p in d]
 docs[key]={'title':label,'path':'/biblioteca/'+name,'format':'pdf','origin':origin,'retrievedAt':DATE,'sha256':hashlib.sha256(b).hexdigest(),'pages':len(d),'copyType':'Cópia integral do PDF oficial, sem alteração.'};return docs[key]
publish_pdf('nr15',byurl[NR]['file'],'nr15-texto-oficial-2025.pdf','NR-15 · texto oficial 2025',NR)
for n in [11,12,13,14]:
 u=next(u for u in byurl if f'nr-15-anexo-{n}.pdf' in u)
 publish_pdf('nr15-'+str(n),byurl[u]['file'],f'nr15-anexo-{n}-oficial.pdf',f'NR-15 · Anexo {n}',u)
CAM='https://www2.camara.leg.br/legin/fed/decret/1999/decreto-3048-6-maio-1999-368532-normaatualizada-pe.pdf'
publish_pdf('rps',TEMP/'decreto-3048-camara.pdf','decreto-3048-consolidado-2026-12-13.pdf','Decreto 3.048/1999 · texto atualizado da Câmara dos Deputados',CAM)
publish_pdf('fundacentro',TEMP/'fundacentro-nt-1-2022.pdf','fundacentro-nota-tecnica-1-2022-earj.pdf','Fundacentro · Nota Técnica 1/2022/EARJ',FUND)
STYLE='''body{font:17px/1.6 system-ui,sans-serif;max-width:1100px;margin:auto;padding:24px;color:#20262e;background:white}a{color:#0645ad}header{border-bottom:1px solid #778;padding-bottom:20px;margin-bottom:32px}section,p,tr{scroll-margin-top:20px}:target{outline:3px solid #996500;background:#fff5d4}table{border-collapse:collapse;width:100%}td,th{border:1px solid #889;padding:10px;vertical-align:top}pre{white-space:pre-wrap}h1{line-height:1.25}nav a{display:inline-block;margin:4px 12px 4px 0}del,s,strike{text-decoration:line-through}img{max-width:100%}@media(prefers-color-scheme:dark){body{color:#eee;background:#12151a}a{color:#b8d4ff}:target{background:#322c1c;outline-color:#d9ba63}}'''
def page(title,origin,body,description):
 return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(title)+' · Biblioteca SimpleSST</title><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'"><style>'+STYLE+'</style></head><body><header><h1>'+html.escape(title)+'</h1><p>'+html.escape(description)+' Consulta em '+DATE+'. Esta cópia não substitui a publicação oficial e não recebe atualizações automáticas.</p><p><a href="'+html.escape(origin,quote=True)+'" target="_blank" rel="noopener noreferrer">Procedência: documento original do órgão responsável</a> · <a href="/biblioteca/fontes-normativas.html">Índice da biblioteca e integridade dos arquivos</a></p></header><main>'+body+'</main></body></html>'
def publish_html(key,name,label,origin,body,description,raw):
 b=page(label,origin,body,description).encode();(OUT/name).write_bytes(b);docs[key]={'title':label,'path':'/biblioteca/'+name,'format':'html','origin':origin,'retrievedAt':DATE,'sha256':hashlib.sha256(b).hexdigest(),'sourceSha256':hashlib.sha256(raw).hexdigest(),'copyType':description};return docs[key]
def sanitize(node):
 for bad in node.find_all(['script','style','iframe','object','embed','form','input','button','link','meta','base']):bad.decompose()
 for tag in node.find_all(True):
  for a in list(tag.attrs):
   if a.lower().startswith('on') or a.lower() in ['style','src','srcset']:del tag[a]
  if tag.name=='a':
   href=tag.get('href','')
   if not (href.startswith('https://') or href.startswith('http://') or href.startswith('#')):tag.attrs.pop('href',None)
   tag['rel']='noopener noreferrer'
 return str(node)
raw=pathlib.Path(byurl[ES]['file']).read_bytes();soup=BeautifulSoup(raw,'html.parser');table=soup.find(id='24');assert table
for tr in table.find_all('tr'):
 text=tr.get_text(' ',strip=True);m=re.match(r'^(\d{2}\.\d{2}\.\d{3})\b',text)
 if m:tr['id']='codigo-'+m.group(1).replace('.','-')
publish_html('esocial','esocial-tabela24-s13-nt08-2026.html','eSocial · Tabela 24 · S-1.3 NT 08/2026',ES,sanitize(table),'Reprodução da Tabela 24 oficial; demais tabelas não integram este extrato.',raw)
# The official Angular application contains the legal display strings statically.
# Parse strings, do not execute downloaded code. Extraction script uses the TypeScript AST.
texts=json.loads((TEMP/'in-visible-texts.json').read_text());articles={}
for n in range(284,301):
 candidates=[i for i,x in enumerate(texts) if x['text']==f'Art. {n}.'];assert len(candidates)==1,(n,candidates)
 i=candidates[0];j=next(j for j in range(i+1,len(texts)) if re.fullmatch(r'Art\. \d+\.',texts[j]['text']))
 records=texts[i:j];parts=[x['text'] for x in records]
 # Drop the next subsection heading, never a normative paragraph.
 end=next((k for k,x in enumerate(parts) if re.match(r'^\s*(Subseção|Seção)\s',x)),len(parts));parts=parts[:end]
 text=''.join(parts).strip();assert text.startswith(f'Art. {n}.')
 articles[str(n)]={'text':text,'html':''.join(('<del>'+html.escape(x['text'])+'</del>') if x.get('deleted') else html.escape(x['text']) for x in records[:end])}
assert '1º de julho de 2020' in articles['298']['text'] and '13 de agosto de 2014' in articles['296']['text']
body='<nav>'+''.join(f'<a href="#art-{n}">Art. {n}</a>' for n in articles)+'</nav>'
for n,article in articles.items():body+=f'<section id="art-{n}"><h2>Artigo {n}</h2><pre>'+article['html']+'</pre></section>'
publish_html('in128','in128-2022-arts284-300-consulta-2026-12-13.html','INSS · IN 128/2022 · artigos 284 a 300',IN,body,'Transcrição dos textos de consulta dos artigos 284 a 300 expostos pelo Portal IN oficial; não é a íntegra da instrução normativa. Preservados os textos consultados e as marcas de supressão/alteração (tachado), com organização visual própria.',(TEMP/'portal-main.js').read_bytes())
raw=pathlib.Path(byurl[TST]['file']).read_bytes();soup=BeautifulSoup(raw,'html.parser');bodyNode=soup.body or soup
# Preserve all text of the public judgment, adding only a target at the relevant opening passage.
first=next(t for t in bodyNode.find_all(['p','div']) if '448' in t.get_text() and len(t.get_text())<4000);first['id']='sumula-448'
publish_html('tst','tst-acordao-b930b37b30da.html','TST · acórdão · higienização de sanitários',TST,sanitize(bodyNode),'Cópia de consulta do acórdão público; referência jurisprudencial complementar, sem transferência automática de enquadramento.',raw)
# Find precise PDF destinations, with a declared fallback to the legal scope, not a fabricated entry.
full=pdfs['nr15']; starts={'1':2,'2':4,'3':4,'4':9,'5':9,'6':9,'7':80,'8':80,'9':81,'10':81,'11':81,'12':88,'13':98,'13-A':104,'14':110}
end={'1':4,'2':4,'3':9,'4':9,'5':9,'6':79,'7':80,'8':81,'9':81,'10':81,'11':88,'12':98,'13':104,'13-A':110,'14':111}
# Exact table locations in the current official Chamber copy.
rps=pdfs['rps'];rpsItems={}
for i in range(241,246):
 for m in re.finditer(r'(?m)^\s*([1234]\.0\.\d{1,2})\s*$',rps[i].get_text()):rpsItems.setdefault(m.group(1),i+1)
assert rpsItems['2.0.1']==245 and rpsItems['3.0.1']==246
EScodes={tr['id'][7:].replace('-','.') for tr in table.find_all('tr',id=True)}
def citation(key,page=None,anchor=None,detail=None):
 doc=docs[key];url=doc['path']+(f'#page={page}' if page else '#'+anchor if anchor else '')
 return {'url':url,'label':doc['title']+((' · '+detail) if detail else (f' · p. {page}' if page else ''))}
def nr_target(url,ref,condition,subject,annex):
 key='nr15' if url==NR else 'nr15-'+re.search(r'anexo-(\d+)\.pdf',url).group(1)
 d=pdfs[key];low=0;high=len(d)
 if key=='nr15' and annex in starts:low=starts[annex]-1;high=end[annex]
 page=low+1;detail='Anexo '+annex if annex in starts else 'âmbito e relação de anexos'
 # Explicit absence cites the scope of the annex; it does not invent a substance's entry.
 if subject:
  target=norm(subject);scores=[]
  for i in range(low,high):
   t=normalized[key][i];score=10000 if target and target in t else 0
   if target:score+=sum(1 for w in target.split() if len(w)>3 and w in t)
   scores.append((score,-i,i))
  best=max(scores) if scores else (0,0,low)
  if best[0]>=10000:page=best[2]+1
 # An original reference can explicitly identify a physical page of its separate annex PDF.
 explicit=re.search(r'página\s+(\d+)',condition)
 if explicit and key!='nr15' and 1<=int(explicit[1])<=len(d):page=int(explicit[1])
 if 'asfixiante simples' in condition.lower():page=next((i+1 for i in range(low,high) if 'asfixiantes simples' in normalized[key][i]),low+1)
 return citation(key,page=page,detail=detail+f' · p. {page}')
plans={}
for family,path,key in [('QUI','chemical-rationales/plan.json','chemicalLegalReview'),('FIS','physical-review/rationales-plan.json','physicalReview'),('BIO','biological-rationales/plan.json','biologicalReview')]:
 for r in json.loads((API/'scripts'/path).read_text()):plans[r['id']]={**r,'type':family,'reviewKey':key}
for r in json.loads((API/'scripts/legal-temporality/plan.json').read_text()):
 for k in ['physicalReview','biologicalReview']:
  if k in r['patch']:plans[r['id']]['review']=r['patch'][k]
references={};coverage=[];contexts={}
for id,r in plans.items():
 review=r['review'];references[id]={};contexts[id]={};family=r['type'];subject=r.get('expectedReview',{}).get('subject','');annex=r.get('annex') or ''
 if family=='FIS':subject=review['nr15'].get('subject','')
 if family=='BIO':subject=review.get('itemText','');blocks={k:review['legalExplanations'][k] for k in ['nr15','previdenciary']}
 else:blocks={k:review[k] for k in ['nr15','previdenciary']}
 for scope,block in blocks.items():
  refs=block.get('sources') or [block.get('source')];references[id][scope]={};contexts[id][scope]=block.get('reference') or block.get('condition') or ''
  for u in refs:
   if not u:continue
   base=u.split('#')[0];ref=block.get('reference') or '';condition=block.get('condition') or '';links=[]
   if 'nr-15' in base:
    a=annex
    if not a:
     m=re.search(r'Anexo\s+(\d+(?:-A)?)',condition,re.I);a=m[1] if m else ''
    if family=='QUI' and block.get('status')=='NO_SPECIFIC_ENTRY':
     links=[citation('nr15',page=starts[k],detail='Âmbito químico · Anexo '+k+f' · p. {starts[k]}') for k in ['11','12','13']]
    elif family=='FIS' and not a and re.search(r'Anexos?\s+1\s+e\s+2',condition,re.I):
     links=[citation('nr15',page=starts[k],detail='Âmbito de ruído · Anexo '+k+f' · p. {starts[k]}') for k in ['1','2']]
    else:links=[nr_target(base,ref,condition,subject,a)]
   elif base in [RPS,ANN]:
    m=re.search(r'\b([1234]\.0\.\d{1,2})\b',ref)
    item=m[1] if m else ('1.0.'+str(int(r['code'].split('.')[1])) if family=='QUI' and r.get('code','') and r['code'].startswith('01.') else '1.0.0' if family=='QUI' else '2.0.0' if family=='FIS' else '3.0.1')
    links=[citation('rps',page=rpsItems.get(item,242 if family=='QUI' else 245 if family=='FIS' else 246),detail='Anexo IV · item '+item)]
   elif base==ES:
    code=review.get('previdenciary',{}).get('esocialCode') if family!='BIO' else review.get('esocialCode')
    links=[citation('esocial',anchor='codigo-'+code.replace('.','-') if code in EScodes else '24',detail='código '+code if code in EScodes else 'relação completa de agentes')]
   elif base==FUND:links=[citation('fundacentro',page=2,detail='item 3.2.4 · p. 2')]
   elif base==IN:links=[citation('in128',anchor='art-299',detail='art. 299')]
   elif base==TST:links=[citation('tst',anchor='sumula-448',detail='Súmula 448 · referência complementar')]
   if links:references[id][scope][u]=links;coverage.append((id,scope,u,links))
# Public provenance index: every document, exact hash, date and source; PDF citations remain integral bytes.
index=''
for key,d in docs.items():
 (OUT/(pathlib.Path(d['path']).name+'.metadata.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
 index+=f'<section id="{key}"><h2>'+html.escape(d['title'])+'</h2><p><a href="'+d['path']+'">Abrir cópia hospedada pelo SimpleSST</a></p><p>'+html.escape(d['copyType'])+'</p><p>Consulta: '+DATE+' · SHA-256: <code>'+d['sha256']+'</code></p><p><a href="'+html.escape(d['origin'],quote=True)+'">Fonte original do órgão responsável</a></p></section>'
(OUT/'fontes-normativas.html').write_text(page('Fontes normativas e bibliográficas do cadastro','https://www.simplesst.com.br',index,'Índice de cópias de consulta com procedência, edição e integridade. Os trechos citados não caracterizam automaticamente enquadramento.'))
targets={};checks=[]
for risk,scopes in references.items():
 row=plans[risk];review=row['review'];code=review.get('previdenciary',{}).get('esocialCode') if row['type']!='BIO' else review.get('esocialCode')
 for scope,sources in scopes.items():
  for origin,links in sources.items():
   condition=(review['legalExplanations'][scope] if row['type']=='BIO' else review[scope]).get('condition','')
   rawkey=json.dumps([risk,scope,contexts[risk][scope],condition,origin,code],ensure_ascii=False,separators=(',',':'))
   a=0x811c9dc5;b=0x9e3779b9;units=rawkey.encode('utf-16-le')
   for i in range(0,len(units),2):
    c=units[i]|(units[i+1]<<8);a=((a^c)*16777619)&0xffffffff;b=((b^c)*2246822519)&0xffffffff
   key=f'{a:08x}{b:08x}'
   assert key not in targets or targets[key]==links,('AMBIGUOUS_REFERENCE',scope,contexts[risk][scope])
   targets[key]=links;checks.append({'context':{'riskId':risk,'scope':scope,'context':contexts[risk][scope],'condition':condition,'code':code},'origin':origin,'expected':links})
(ROOT/'scripts/hosted-legal-sources/verification-plan.json').write_text(json.dumps(checks,ensure_ascii=False,separators=(',',':'))+'\n')
data={'version':'HOSTED_LEGAL_SOURCES_20261213','documents':docs,'nr15AnnexPages':starts,'rpsItems':rpsItems,'esocialCodes':sorted(EScodes),'targets':targets}
(ROOT/'src/core/utils/hosted-legal-sources.registry.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
(TEMP/'coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2))
print('Hosted documents',len(docs),'factors',len(references),'resolved citations',len(coverage),'RPS items',rpsItems)
