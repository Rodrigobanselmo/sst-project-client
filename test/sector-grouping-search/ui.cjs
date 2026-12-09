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
 import {SectorGroupingPlanner} from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/PsychosocialCampaignReports/SectorGroupingPlanner';
 const sector=(id,name,responded)=>({id,name,responded,establishment:'Unidade São Paulo',anonymityMinimum:3});
 createRoot(document.getElementById('root')).render(<ThemeProvider theme={createTheme({spacing:n=>n*2,palette:{mode:'dark'}})}>
 <SectorGroupingPlanner sectors={[sector('1','Marketing RJ',1)]} otherSectors={[sector('2','Marketing São Paulo',8),sector('3','Já agrupado',10)]} existingGroupMemberIds={['3']} consolidated companyId="company" applicationId="application"/>
 </ThemeProvider>);
 `,
      loader: 'tsx',
      resolveDir: root,
    },
    plugins: [
      {
        name: 'isolate-persistence',
        setup(build) {
          build.onResolve({ filter: /^\.\/ConsolidateSectorGroup$/ }, () => ({
            path: 'consolidate',
            namespace: 'fixture',
          }));
          build.onResolve(
            { filter: /browse-form-questions-answers-risks.service$/ },
            () => ({ path: 'risks', namespace: 'mock-service' }),
          );
          build.onLoad({ filter: /.*/, namespace: 'mock-service' }, () => ({
            contents: `export async function browseFormQuestionsAnswersRisks(){return {eligibleEntityMap: Object.fromEntries([['1','Marketing RJ'],['2','Marketing São Paulo'],['3','Já agrupado']].map(([id,name])=>[id,{id,name,companyId:'company',companyName:'Empresa Exemplo',establishment:'Unidade São Paulo',hierarchyPath:[{id:'directory',name:'Comercial',type:'DIRECTORY'}]}]))}}`,
            loader: 'js',
          }));
          build.onResolve({ filter: /^core\/hooks\/useModal$/ }, () => ({
            path: 'modal-hook',
            namespace: 'mock-hook',
          }));
          build.onLoad({ filter: /.*/, namespace: 'mock-hook' }, () => ({
            contents: 'export const useModal=()=>({onCloseModal:()=>{}})',
            loader: 'js',
          }));
          build.onResolve(
            { filter: /browse-hierarchy-groups.service$/ },
            () => ({ path: 'groups', namespace: 'mock-groups' }),
          );
          build.onLoad({ filter: /.*/, namespace: 'mock-groups' }, () => ({
            contents:
              'export async function browseHierarchyGroups(){return []}',
            loader: 'js',
          }));
          build.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({
            contents: `export const ConsolidateSectorGroup=({draft,onConsolidated})=><><output data-draft>{JSON.stringify(draft)}</output><button onClick={()=>onConsolidated(draft.hierarchyIds)}>Salvar grupo de teste</button></>`,
            loader: 'tsx',
            resolveDir: root,
          }));
        },
      },
    ],
    bundle: true,
    write: false,
    platform: 'browser',
    jsx: 'automatic',
    tsconfig: resolve(root, 'tsconfig.json'),
    define: { 'process.env.NODE_ENV': '"test"' },
  });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('http://risk-sections.test/**', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body:
          '<div id="root"></div><script>' +
          bundle.outputFiles[0].text +
          '</script>',
      }),
    );
    await page.goto('http://risk-sections.test');
    const search = page.getByRole('textbox', {
      name: 'Buscar setores na estrutura da empresa',
    });
    assert.equal(
      await page
        .getByText('Marketing São Paulo · Unidade São Paulo', { exact: true })
        .count(),
      0,
    );
    await search.click();
    const dialog = page.getByRole('dialog');
    const status = dialog.getByRole('combobox', {
      name: 'Disponibilidade do diagnóstico',
    });
    await status.click();
    await page
      .getByRole('option', { name: 'Com diagnóstico', exact: true })
      .click();
    assert.equal(
      await dialog.getByRole('checkbox', { name: /Marketing RJ/ }).count(),
      0,
    );
    await dialog.getByRole('checkbox', { name: /Marketing São Paulo/ }).check();
    await status.click();
    await page
      .getByRole('option', {
        name: 'Sem diagnóstico — protegido ou sem base válida',
        exact: true,
      })
      .click();
    assert.equal(
      await dialog
        .getByRole('checkbox', { name: /Marketing São Paulo/ })
        .count(),
      0,
    );
    assert.equal(
      await dialog.getByRole('checkbox', { name: /Marketing RJ/ }).count(),
      1,
    );
    await status.click();
    await page
      .getByRole('option', { name: 'Todos os setores', exact: true })
      .click();
    assert.ok(
      await dialog
        .getByRole('checkbox', { name: /Marketing São Paulo/ })
        .isChecked(),
    );
    assert.equal(
      await dialog.getByRole('checkbox', { name: /Já agrupado/ }).count(),
      0,
    );
    assert.ok(
      await dialog
        .getByRole('combobox', { name: 'Diretoria', exact: true })
        .isVisible(),
    );
    await dialog
      .getByRole('button', { name: 'Adicionar ao planejamento', exact: true })
      .click();
    const diagnosed = page.getByRole('button', {
      name: 'Marketing São Paulo · Unidade São Paulo',
      exact: true,
    });
    await diagnosed.dragTo(
      page.getByText('Grupo 1', { exact: true }).locator('..'),
    );

    await page
      .getByRole('button', {
        name: 'Marketing RJ · Unidade São Paulo',
        exact: true,
      })
      .click();
    await page
      .getByRole('button', { name: 'Adicionar setor selecionado', exact: true })
      .first()
      .click();
    await page
      .getByRole('textbox', { name: 'Nome do grupo 1' })
      .fill('Marketing combinado');
    const draft = JSON.parse(
      await page.locator('[data-draft]').first().textContent(),
    );
    assert.deepEqual(draft, {
      name: 'Marketing combinado',
      hierarchyIds: ['2', '1'],
    });
    assert.ok(
      await page
        .getByText('9 respondentes · mínimo 3', { exact: true })
        .isVisible(),
    );
    await page
      .getByRole('button', { name: 'Salvar grupo de teste', exact: true })
      .click();
    assert.equal(
      await page
        .getByRole('button', {
          name: 'Marketing São Paulo · Unidade São Paulo',
          exact: true,
        })
        .count(),
      0,
    );
    assert.equal(
      await page
        .getByRole('button', {
          name: 'Marketing RJ · Unidade São Paulo',
          exact: true,
        })
        .count(),
      0,
    );
    await search.click();
    assert.equal(await dialog.getByRole('checkbox').count(), 0);
    await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await search.isVisible());
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        ),
        false,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS: seletor de estrutura, inclusão, arrastar, grupo misto, contagem, exclusão de agrupados e layouts desktop/estreito.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
