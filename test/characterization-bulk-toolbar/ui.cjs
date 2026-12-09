const { build } = require('esbuild');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
(async () => {
  const root = resolve(__dirname, '../..');
  const bundle = await build({
    stdin: {
      contents: `
 import React from 'react';import {createRoot} from 'react-dom/client';import {ThemeProvider,createTheme} from '@mui/material';
 import {CharacterizationTableSelection} from '@v2/pages/companies/characterizations/components/CharacterizationTable/components/CharacterizationTableSelection/CharacterizationTableSelection';
 window.actions=[];
 createRoot(document.getElementById('root')).render(<ThemeProvider theme={createTheme({spacing:n=>n*2,palette:{mode:location.search.includes('light')?'light':'dark'}})}>
 <CharacterizationTableSelection table="test" stages={[{id:7,name:'Em revisão',color:'#4285f4'}]} rows={[]} onEditMany={v=>window.actions.push(v)} onDeleteMany={async()=>false} canBulkUnlink onBulkUnlink={async()=>false} canBulkStatus onBulkStatus={async()=>false} previewBulkStatus={async()=>({eligibleElements:1,alreadyInTargetStatus:0,blockedElements:0})}/>
 </ThemeProvider>);`,
      loader: 'tsx',
      resolveDir: root,
    },
    bundle: true,
    write: false,
    platform: 'browser',
    jsx: 'automatic',
    tsconfig: resolve(root, 'tsconfig.json'),
    define: { 'process.env.NODE_ENV': '"test"' },
    plugins: [
      {
        name: 'fixture-state',
        setup(b) {
          b.onResolve({ filter: /useTableSelect$/ }, () => ({
            path: 'selection',
            namespace: 'mock',
          }));
          b.onResolve({ filter: /usePreventAction$/ }, () => ({
            path: 'confirmation',
            namespace: 'mock',
          }));
          b.onLoad({ filter: /.*/, namespace: 'mock' }, (args) => ({
            contents:
              args.path === 'selection'
                ? `export const TablesSelectEnum={};export const useTableSelect=select=>select({versions:{test:1},getIds:()=>()=>['element-1'],clear:()=>()=>window.actions.push('clear')});`
                : `export const usePreventAction=()=>({preventDelete:(callback,message,options)=>window.actions.push({confirmation:options.title})});`,
            loader: 'js',
          }));
        },
      },
    ],
  });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('http://toolbar.test/**', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body:
          '<div id="root"></div><script>' +
          bundle.outputFiles[0].text +
          '</script>',
      }),
    );
    for (const mode of ['dark', 'light']) {
      await page.goto('http://toolbar.test/?' + mode);
      const stage = page.getByRole('button', {
        name: 'Atualizar etapa',
        exact: true,
      });
      await stage.waitFor();
      assert.equal(
        await stage.evaluate((e) => getComputedStyle(e).borderRadius),
        '999px',
      );
      if (mode === 'dark')
        assert.notEqual(
          await stage.evaluate((e) => getComputedStyle(e).color),
          'rgb(0, 0, 0)',
        );
      await stage.click();
      await page
        .getByRole('menuitem', { name: 'Em revisão', exact: true })
        .click();
      assert.deepEqual((await page.evaluate(() => window.actions))[0], {
        ids: ['element-1'],
        stageId: 7,
      });
      await page
        .getByRole('button', { name: 'Atualizar status', exact: true })
        .click();
      await page
        .getByRole('menuitem', { name: 'Ativar elementos', exact: true })
        .click();
      await page
        .getByRole('button', {
          name: 'Remover vínculos de cargos',
          exact: true,
        })
        .click();
      await page.getByRole('button', { name: 'Excluir', exact: true }).click();
      assert.equal(
        (await page.evaluate(() => window.actions)).filter(
          (a) => a.confirmation,
        ).length,
        3,
      );
      await page.setViewportSize({ width: 390, height: 844 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS: toolbar arredondada, modos claro/escuro, etapa, status, confirmações e largura estreita.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
