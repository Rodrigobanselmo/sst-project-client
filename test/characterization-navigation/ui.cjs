// Component integration: real selector, query cache, portal and branch; only API calls are fixtures.
const { build } = require('esbuild');
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
const root = resolve(__dirname, '../..');
(async () => {
  const bundle = await build({
    stdin: {
      contents: `
      import React, {useState} from 'react';
      import {Provider} from 'react-redux';
      import {createStore} from 'redux';
      const store=createStore((state={modal:{currentModal:[],pileModal:[]}})=>state);
      import {createRoot} from 'react-dom/client';
      import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
      import {ThemeProvider, createTheme, CssBaseline} from '@mui/material';
      import {CharacterizationRecordProvider} from 'components/organisms/main/CompanyFlow/CharacterizationRecordContext';
      import {Wizard} from 'react-use-wizard';
      import {CharacterizationRecordPages} from 'components/organisms/main/CompanyFlow/CharacterizationRecordPages';
      import {CharacterizationRecordNavigation} from 'components/organisms/main/CompanyFlow/CharacterizationRecordNavigation';
      import {CharacterizationAreaSelector} from 'components/organisms/main/CompanyFlow/CharacterizationAreaSelector';
      const params = new URLSearchParams(location.search);
      const kind = params.get('kind') || 'gse';
      const theme = createTheme({spacing:n=>n*2, palette:{mode:params.get('mode') || 'dark', primary:{main:'#b893e8', border:'#b893e8', softBackground:'#eee5fa', softBackgroundHover:'#e5d5fa', onSoftBackground:'#241335'}}});
      function EditorPages() {
        const [draft,setDraft]=useState('');
        const labels=kind==='gse'?['Dados','Cargos','Fatores de Riscos']:['Dados','Cargos','Áudios e Vídeos','Rastreabilidade Técnica','Fatores de Riscos'];
        return <Wizard header={<CharacterizationRecordPages kind={kind} enabled options={labels.map(label=>({label}))} fallback={<div role="tablist"/>}/>}>{labels.map(label=><section key={label} aria-label={'Conteúdo '+label}>{label==='Dados'?<input aria-label="Nome em edição" value={draft} onChange={e=>setDraft(e.target.value)}/>:<p>{'Página '+label}</p>}</section>)}</Wizard>;
      }
      function Harness() {
        const [scope,setScope] = useState('a');
        const [id,setId] = useState('a-1');
        const [open,setOpen] = useState(true);
        return <div style={{padding:24,maxWidth:1100}}>
          <h1>Caracterização</h1><button onClick={()=>{setScope('b');setId('b-1')}}>Trocar estabelecimento</button>
          <section aria-label="Central de navegação"><CharacterizationAreaSelector companyId="company-1" root={<button>Caracterização</button>}/></section>
          {open && <CharacterizationRecordNavigation key={scope+id} kind={kind} companyId="company-1" workspaceId={scope} value={{id,name:'Registro '+id}} onBack={()=>setOpen(false)} onSelect={setId}/>}
          {open ? <EditorPages key={scope+id}/> : <p>Lista de registros</p>}
        </div>;
      }
      createRoot(document.getElementById('root')).render(<Provider store={store}><ThemeProvider theme={theme}><CssBaseline/><QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><CharacterizationRecordProvider><Harness/></CharacterizationRecordProvider></QueryClientProvider></ThemeProvider></Provider>);
    `,
      resolveDir: root,
      loader: 'tsx',
    },
    bundle: true,
    write: false,
    platform: 'browser',
    jsx: 'automatic',
    tsconfig: resolve(root, 'tsconfig.json'),
    define: { 'process.env.NODE_ENV': '"test"', 'process.env': '{}' },
    plugins: [
      {
        name: 'fixture-api',
        setup(b) {
          b.onResolve(
            { filter: /^(next\/router|core\/hooks\/useAccess)$/ },
            (args) => ({ path: args.path, namespace: 'navigation-fixture' }),
          );
          b.onLoad(
            { filter: /.*/, namespace: 'navigation-fixture' },
            (args) => ({
              contents:
                args.path === 'next/router'
                  ? `const events={on(){},off(){}}; export function useRouter(){return {pathname:'/dashboard/empresas/[companyId]/novo/[stage]',asPath:'/dashboard/empresas/company-1/novo/sst',query:{companyId:'company-1',stage:'sst',active:new URLSearchParams(location.search).get('kind')==='element'?'1':'2',tabWorkspaceId:'a'},events,push:async()=>true}}`
                  : 'export function useAccess(){return {isMaster:false,isValidPermissions:()=>true}}',
              loader: 'js',
            }),
          );
          b.onResolve(
            {
              filter:
                /^(core\/services\/hooks\/queries\/useQueryGhos\/useQueryGhos|@v2\/services\/security\/characterization\/characterization\/browse-characterization\/service\/browse-characterization.service)$/,
            },
            (args) => ({ path: args.path, namespace: 'fixture' }),
          );
          b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents: `
        async function page(scope,search,offset=0,limit=30) {
          window.requests=(window.requests||[]).concat([{scope,search,offset}]);
          if(new URLSearchParams(location.search).has('error')) throw Error('API unavailable');
          const count=new URLSearchParams(location.search).has('single')?1:65;
          const all=Array.from({length:count},(_,i)=>({id:scope+'-'+(i+1),name:'Registro '+scope+'-'+(i+1)}));
          const found=all.filter(x=>!search||x.name.includes(search));
          return {data:found.slice(offset,offset+limit),count:found.length};
        }
        export async function queryRisks(p,q){return page(q.workspaceId,q.search,p.skip,p.take)}
        export async function browseCharacterization(q){const p=await page(q.workspaceId,q.filters.search,(q.pagination.page-1)*q.pagination.limit,q.pagination.limit);return {results:p.data,pagination:{total:p.count,nextPage:q.pagination.page*q.pagination.limit<p.count?q.pagination.page+1:undefined}}}
      `,
            loader: 'js',
          }));
        },
      },
    ],
  });
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
    const page = await browser.newPage();
    page.setDefaultTimeout(10_000);
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error('PAGE', e.message);
    });
    const base = 'http://navigation.test';
    await page.route('http://navigation.test/**', (route) =>
      route.fulfill({
        contentType: route.request().url().endsWith('/bundle.js')
          ? 'text/javascript'
          : 'text/html',
        body: route.request().url().endsWith('/bundle.js')
          ? bundle.outputFiles[0].text
          : '<html><body><div id="root"></div><script src="/bundle.js"></script></body></html>',
      }),
    );
    const returnThroughNavigation = async (kind) => {
      assert.equal(
        await page
          .getByRole('button', { name: 'Voltar para a lista', exact: true })
          .count(),
        0,
      );
      if (kind === 'element')
        await page.locator('#characterization-area-switcher').click();
      await page
        .getByRole('button', {
          name: kind === 'gse' ? 'Gestão de GSEs' : 'Elementos Caracterizados',
          exact: true,
        })
        .click();
      await page.getByText('Lista de registros').waitFor();
    };
    for (const kind of ['gse', 'element']) {
      await page.goto(base + '/?kind=' + kind + '&single');
      await page.getByText('Registro a-1', { exact: true }).waitFor();
      assert.equal(
        await page
          .getByRole('button', { name: /^Trocar (GSE|Elemento)/ })
          .count(),
        0,
      );
      await returnThroughNavigation(kind);
      for (const mode of ['dark', 'light']) {
        await page.setViewportSize({
          width: mode === 'dark' ? 1440 : 390,
          height: 900,
        });
        await page.goto(base + '/?kind=' + kind + '&mode=' + mode);
        await page
          .getByRole('button', { name: /^Trocar (GSE|Elemento)/ })
          .click();
        await page.getByText('Registro a-2', { exact: true }).click();
        await page.getByRole('button',{name:/^Trocar (GSE|Elemento).*Registro a-1$/}).waitFor({state:'hidden'});
        await page
          .getByRole('button', { name: /^Trocar (GSE|Elemento).*Registro a-2/ })
          .waitFor();
        await page
          .getByRole('button', { name: /^Trocar (GSE|Elemento)/ })
          .click();
        await page.getByPlaceholder(/pesquisar/i).fill('a-65');
        await page.getByText('Registro a-65', { exact: true }).click();
        await page
          .getByRole('button', {
            name: /^Trocar (GSE|Elemento).*Registro a-65/,
          })
          .waitFor();
        await page
          .getByRole('button', { name: 'Trocar estabelecimento' })
          .click();
        await page
          .getByRole('button', { name: /^Trocar (GSE|Elemento).*Registro b-1/ })
          .click();
        await page.getByText('Registro b-2', { exact: true }).waitFor();
        assert.equal(
          await page.getByText('Registro a-1', { exact: true }).count(),
          0,
        );
        await page.keyboard.press('Escape');
        const pages=page.getByRole('navigation',{name:kind==='gse'?'Páginas do GSE':'Páginas do elemento caracterizado',exact:true});
        assert.equal(await page.getByRole('tab').count(), 0);
        assert.equal(await pages.getByRole('button').count(),kind==='gse'?3:5);
        assert.deepEqual(await pages.getByRole('button').allTextContents(),kind==='gse'?['Fatores de Riscos','Dados','Cargos']:['Fatores de Riscos','Dados','Cargos','Rastreabilidade Técnica','Áudios e Vídeos']);
        if(mode==='dark') assert.equal(await pages.getByRole('button').evaluateAll(es=>new Set(es.map(e=>Math.round(e.getBoundingClientRect().top))).size),1);
        await page.getByLabel('Nome em edição').fill('Rascunho preservado');
        await pages.getByRole('button',{name:'Cargos',exact:true}).click();
        await page.getByText('Página Cargos',{exact:true}).waitFor();
        assert.equal(await pages.getByRole('button',{name:'Cargos',exact:true}).getAttribute('aria-current'),'page');
        await pages.getByRole('button',{name:'Fatores de Riscos',exact:true}).click();
        await page.getByText('Página Fatores de Riscos',{exact:true}).waitFor();
        await pages.getByRole('button',{name:'Dados',exact:true}).click();
        assert.equal(await page.getByLabel('Nome em edição').inputValue(),'Rascunho preservado');
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
        );
        await page.screenshot({
          path:
            '/tmp/characterization-navigation-' + kind + '-' + mode + '.png',
        });
      }
      await page.goto(base + '/?kind=' + kind);
      await page.getByRole('button',{name:/^Trocar (GSE|Elemento)/}).click();
      const back=page.getByRole('button',{name:'Voltar para a lista',exact:true});
      const backRect=await back.boundingBox();
      const clearRect=await page.getByText('Limpar',{exact:true}).boundingBox();
      assert.ok(backRect.x<clearRect.x);
      await back.click();
      await page.getByText('Lista de registros').waitFor();
      await page.goto(base + '/?kind=' + kind + '&error');
      await page.getByRole('alert').waitFor();
      await returnThroughNavigation(kind);
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS: GSE/elemento, único/múltiplos, busca além da primeira página, troca de estabelecimento, retorno, falha de API, páginas filhas, destaque ativo, preservação de rascunho e largura desktop/mobile nos temas claro/escuro.',
    );
  } finally {
    await browser?.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
