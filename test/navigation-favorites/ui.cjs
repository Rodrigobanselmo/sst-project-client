const { build } = require('esbuild');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
(async () => {
  const root = resolve(__dirname, '../..');
  const bundle = await build({
    stdin: {
      contents: `
 import React,{useState} from 'react';import {Provider} from 'react-redux';import {createStore} from 'redux';const store=createStore((state={modal:{currentModal:[],pileModal:[]}})=>state);import {createRoot} from 'react-dom/client';
 import {ThemeProvider,createTheme,CssBaseline} from '@mui/material';
 import {getInternalNavigationFavorites} from 'components/organisms/main/CompanyFlow/internal-navigation-favorites';
 import {GridNavigationSelector} from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
 function App(){const [user,setUser]=useState(1),[company,setCompany]=useState('a'),[limited,setLimited]=useState(false);
 const items=[{id:'home',label:'Início',href:'/company/'+company+'/home',group:'companyManagement'},{id:'risk',label:'Riscos',href:'/company/'+company+'/risk',group:'companyManagement'},{id:'catalog',label:'Catálogo',href:'/company/'+company+'/catalog',group:'librariesAndCuration'}].filter(x=>!limited||x.id!=='risk');
 const internal=limited?[]:getInternalNavigationFavorites({companyId:company,tabWorkspaceId:'workspace-1',showAiProfiles:false});
 return <><GridNavigationSelector id="characterization-area" title="Seções" triggerLabel="Abrir seções" favoriteUserId={user} activeId="2" items={internal.filter(x=>['characterization-area:2','characterization-area:1'].includes(x.id)).map(x=>({...x,id:x.id.split(':')[1]}))}/><button onClick={()=>setUser(user===1?2:1)}>Trocar usuário</button><button onClick={()=>setCompany(company==='a'?'b':'a')}>Trocar empresa</button><button onClick={()=>setLimited(!limited)}>Trocar permissão</button><GridNavigationSelector id="favorites-test" title="Central" triggerLabel="Abrir central" navigationCenter favoriteUserId={user} favoriteCatalog={[...items,...internal]} activeId="home" items={items} groups={[{id:'companyManagement',label:'Módulos'},{id:'librariesAndCuration',label:'Bibliotecas'}]}/></>}
 createRoot(document.getElementById('root')).render(<ThemeProvider theme={createTheme({spacing:n=>n*2,palette:{mode:'dark'}})}><CssBaseline/><Provider store={store}><App/></Provider></ThemeProvider>);
 `,
      resolveDir: root,
      loader: 'tsx',
    },
    bundle: true,
    write: false,
    platform: 'browser',
    jsx: 'automatic',
    tsconfig: resolve(root, 'tsconfig.json'),
    define: { 'process.env.NODE_ENV': '"test"' },
    plugins: [
      {
        name: 'router',
        setup(b) {
          b.onResolve({ filter: /^next\/(router|link)$/ }, (a) => ({
            path: a.path,
            namespace: 'mock',
          }));
          b.onLoad({ filter: /.*/, namespace: 'mock' }, (a) => ({
            contents:
              a.path === 'next/router'
                ? `export const useRouter=()=>({events:{on(){},off(){}}});`
                : `import React from 'react';export default React.forwardRef(({shallow,...props},ref)=><a ref={ref} {...props}/>);`,
            loader: 'tsx',
            resolveDir: root,
          }));
        },
      },
    ],
  });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error('PAGE', e.message);
    });
    await page.route('http://favorites.test/**', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body:
          '<div id="root"></div><script>' +
          bundle.outputFiles[0].text +
          '</script>',
      }),
    );
    await page.goto('http://favorites.test/');
    const open = () =>
      page.getByRole('button', { name: 'Abrir central', exact: true }).click();
    await open();
    const fav = page.getByRole('region', { name: 'Favoritos', exact: true });
    await fav.getByText('Marque a estrela', { exact: false }).waitFor();
    for (const label of ['Início', 'Riscos', 'Catálogo'])
      await page
        .getByRole('button', {
          name: 'Adicionar ' + label + ' aos favoritos',
          exact: true,
        })
        .click();
    assert.deepEqual(await fav.getByRole('link').allTextContents(), [
      'Início',
      'Riscos',
      'Catálogo',
    ]);
    assert.equal(
      await page.getByRole('link', { name: 'Riscos', exact: true }).count(),
      2,
    );
    await fav
      .getByRole('button', { name: 'Mover Catálogo para antes', exact: true })
      .click();
    assert.deepEqual(await fav.getByRole('link').allTextContents(), [
      'Início',
      'Catálogo',
      'Riscos',
    ]);
    await page.reload();
    await open();
    assert.deepEqual(await fav.getByRole('link').allTextContents(), [
      'Início',
      'Catálogo',
      'Riscos',
    ]);
    const search = page.getByRole('textbox', { name: 'Encontrar recurso' });
    await search.fill('catalogo');
    assert.deepEqual(await fav.getByRole('link').allTextContents(), [
      'Catálogo',
    ]);
    await search.fill('');
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await page
      .getByRole('button', { name: 'Trocar usuário', exact: true })
      .click();
    await open();
    assert.equal(await fav.getByRole('link').count(), 0);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await page
      .getByRole('button', { name: 'Trocar usuário', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Trocar empresa', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Trocar permissão', exact: true })
      .click();
    await open();
    assert.deepEqual(await fav.getByRole('link').allTextContents(), [
      'Início',
      'Catálogo',
    ]);
    assert.equal(
      await fav
        .getByRole('link', { name: 'Catálogo', exact: true })
        .getAttribute('href'),
      '/company/b/catalog',
    );
    await fav
      .getByRole('button', { name: 'Mover Catálogo para antes', exact: true })
      .click();
    assert.deepEqual(await fav.getByRole('link').allTextContents(), [
      'Catálogo',
      'Início',
    ]);
    await fav
      .getByRole('button', {
        name: 'Remover Catálogo dos favoritos',
        exact: true,
      })
      .click();
    assert.equal(
      await fav.getByRole('link', { name: 'Catálogo', exact: true }).count(),
      0,
    );
    assert.equal(
      await page.getByRole('link', { name: 'Catálogo', exact: true }).count(),
      1,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
      false,
    );
    const searchRect = await search.boundingBox(),
      favRect = await fav.boundingBox();
    assert.ok(favRect.y > searchRect.y + searchRect.height);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await page
      .getByRole('button', { name: 'Trocar permissão', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Abrir seções', exact: true })
      .click();
    for (const label of ['GSE', 'Elementos Caracterizados']) {
      await page
        .getByRole('button', {
          name: `Adicionar ${label} aos favoritos`,
          exact: true,
        })
        .click();
      await page
        .getByRole('button', {
          name: `Remover ${label} dos favoritos`,
          exact: true,
        })
        .waitFor();
    }
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await open();
    for (const [label, active] of [
      ['GSE', '2'],
      ['Elementos Caracterizados', '1'],
    ]) {
      const destination = new URL(
        await fav
          .getByRole('link', { name: label, exact: true })
          .getAttribute('href'),
        'http://favorites.test',
      );
      assert.equal(destination.pathname, '/dashboard/empresas/b/novo/sst');
      assert.equal(destination.searchParams.get('active'), active);
      assert.equal(
        destination.searchParams.get('tabWorkspaceId'),
        'workspace-1',
      );
    }
    await page.reload();
    await open();
    assert.equal(
      await fav.getByRole('link', { name: 'GSE', exact: true }).count(),
      1,
    );
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await page
      .getByRole('button', { name: 'Abrir seções', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Remover GSE dos favoritos', exact: true })
      .click();
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await open();
    assert.equal(
      await fav.getByRole('link', { name: 'GSE', exact: true }).count(),
      0,
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS: adicionar/remover sem navegar, cópia do atalho, ordenação, persistência, isolamento por usuário, empresa/permissões, pesquisa e layout estreito.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
