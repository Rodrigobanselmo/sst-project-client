/**
 * UI-04: acabamento óptico oficial das barras de ferramentas.
 * npx tsx src/configs/theme/ui-04-toolbar-glass.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (rel: string) => readFileSync(resolve(rel), 'utf8');

const tokens = read('src/configs/theme/toolbar-glass.ts');
assert.equal(tokens.includes('toolbarOpticalGlassSx'), true);
assert.equal(tokens.includes('linear-gradient'), true);
assert.equal(tokens.includes('boxShadow'), true);
assert.equal(tokens.includes('borderRadius: 0'), true);
assert.equal(tokens.includes('maskImage'), true);
assert.equal(tokens.includes('72px'), true);
assert.equal(tokens.includes('&::before'), true);
assert.equal(tokens.includes('&::after'), true);
assert.equal(tokens.includes('zIndex: 2'), true);
assert.equal(tokens.includes('rgba(255,255,255,0.08)'), true);
assert.equal(
  /borderBottomColor: dark \? 'rgba\(0,0,0,0\.58\)'/.test(tokens),
  false,
);
assert.equal(tokens.includes('toolbarCompactFilterFieldSx'), true);
assert.equal(tokens.includes('toolbarOpticalGlassCompactSx'), true);
assert.equal(/minHeight: '32px'/.test(tokens), true);
assert.equal(tokens.includes('toolbarCompactSearchFieldSx'), true);
assert.equal(tokens.includes('toolbarInlineSearchFieldSx'), true);
assert.equal(/minHeight: '56px'/.test(tokens), false);
assert.equal(
  read(
    'src/@v2/components/atoms/SToolbarBar/SToolbarFilterSelect.tsx',
  ).includes('SToolbarFilterSelect'),
  true,
);

const bar = read('src/@v2/components/atoms/SToolbarBar/SToolbarBar.tsx');
assert.equal(bar.includes('data-toolbar-glass="true"'), true);
assert.equal(bar.includes('data-toolbar-finish="optical"'), true);
assert.equal(bar.includes('toolbarOpticalGlassSx'), true);
assert.equal(bar.includes('toolbarGlassSx'), false);
assert.equal(/finish = 'pilot'/.test(bar), false);

const legacySearch = read(
  'src/components/atoms/STable/components/STableSearch/index.tsx',
);
assert.equal(legacySearch.includes('SToolbarBar'), true);
assert.equal(legacySearch.includes('glass = false'), true);
assert.equal(legacySearch.includes('toolbarSearchFieldSx'), true);

const v2Search = read(
  'src/@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch.tsx',
);
assert.equal(v2Search.includes('SToolbarBar'), true);
assert.equal(v2Search.includes('glass = false'), true);
assert.equal(v2Search.includes('toolbarSearchFieldSx'), true);

const header = read(
  'src/components/organisms/main/Header/ActionDisplayControl.tsx',
);
assert.equal(header.includes('FormatListBulletedOutlined'), true);
assert.equal(header.includes('ViewCompactOutlined'), false);
assert.equal(header.includes('Apresentação dos comandos'), true);
assert.equal(header.includes('Ícones e textos'), true);
assert.equal(header.includes('Somente ícones'), true);
assert.equal(header.includes('Somente textos'), true);
assert.equal(header.includes('Definir exceções'), true);

const epis = read(
  'src/components/organisms/tables/EpisAndCaTable/EpisAndCaTable.tsx',
);
assert.equal(epis.includes('<STableSearch'), true);
assert.equal(epis.includes('<SToolbarBar'), false);
assert.equal(
  epis.includes(
    '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination',
  ),
  true,
);
assert.equal(/borderRadius: '999px'/.test(epis), true);
assert.equal(epis.includes('bgcolor: '), true);
assert.equal(epis.includes('transparent'), true);
assert.equal(epis.includes('background.paper'), false);
assert.equal(epis.includes('outlinedTableRowSx'), true);
assert.equal(epis.includes('outlinedTableHeaderSx'), true);
assert.equal(epis.includes('Importar base CAEPI'), true);
assert.equal(epis.includes('toolbarOpticalGlassCompactSx'), false);
assert.equal(epis.includes('editorCommandSearchSx'), true);
assert.equal(epis.includes('emptySx={{ backgroundColor: '), true);

const indicators = read(
  'src/@v2/pages/master/acgih-bei-indicators/AcgihBeiIndicatorListPage.tsx',
);
assert.equal(indicators.includes('<SToolbarBar'), true);
assert.equal(indicators.includes('toolbarSearchFieldSx'), true);
assert.equal(indicators.includes('toolbarInlineSearchFieldSx'), true);
assert.equal(indicators.includes('SToolbarFilterSelect'), true);
assert.equal(indicators.includes('toolbarCompactFilterFieldSx'), false);
assert.equal(indicators.includes('Matriz biológica'), true);
assert.equal(indicators.includes('Rascunhos'), true);
assert.equal(indicators.includes('Baixa confiança'), true);
assert.equal(indicators.includes('Filtros rápidos:'), false);
assert.equal(indicators.includes('Novo indicador'), false);
assert.equal(/^\s*Novo\s*$/m.test(indicators), true);
assert.equal(
  indicators.indexOf('Buscar (substância, CAS ou determinante)') <
    indicators.indexOf('Matriz biológica'),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/master/acgih-bei-indicators/components/AcgihBeiIndicatorImportExportMenu.tsx',
  ).includes('Excel (curadoria)'),
  false,
);

const comparison = read(
  'src/@v2/pages/master/acgih-bei-comparison/AcgihBeiComparisonListPage.tsx',
);
assert.equal(comparison.includes('<SToolbarBar'), true);
assert.equal(comparison.includes('toolbarSearchFieldSx'), true);
assert.equal(comparison.includes('toolbarOpticalGlassCompactSx'), false);
assert.equal(comparison.includes('AcgihBeiFiltersDialog'), true);
assert.equal(comparison.includes('toolbarFilterFieldSx'), false);
assert.equal(comparison.includes('Filtros'), true);
assert.equal(comparison.includes('Filtros rápidos'), false);
assert.equal(comparison.includes('Exportar Excel'), true);
assert.equal(
  comparison.indexOf('Buscar (substância, CAS ou determinante)') <
    comparison.indexOf('Filtros'),
  true,
);

const promotion = read(
  'src/@v2/pages/master/acgih-promotion-preview/AcgihPromotionPreviewPage.tsx',
);
assert.equal(promotion.includes('<SToolbarBar'), true);
assert.equal(promotion.includes('toolbarSearchFieldSx'), true);
assert.equal(promotion.includes('<Switch'), false);
assert.equal(promotion.includes('checkedIcon={<CheckCircle />}'), true);
assert.equal(promotion.includes('Incluir divergências reais'), true);
assert.equal(
  promotion.includes('Promover elegíveis (recorte operacional)'),
  true,
);

const expanded = [
  'src/@v2/pages/companies/forms/components/FormContent/components/PreliminaryLibraryContent/PreliminaryLibraryContent.tsx',
  'src/@v2/pages/master/acgih-risk-correlation/AcgihRiskCorrelationPage.tsx',
  'src/@v2/pages/master/esocial-procedures/EsocialProcedureListPage.tsx',
  'src/@v2/pages/master/risk-sub-type-curation/RiskSubTypeCurationPage.tsx',
  'src/@v2/pages/master/exam-risk-rules/ExamRiskRuleListPage.tsx',
  'src/@v2/pages/companies/ho-methods/components/HoMethodsPageContent.tsx',
  'src/@v2/pages/companies/characterization-ai-profiles/components/CharacterizationAiProfilesPageContent.tsx',
  'src/@v2/pages/master/frps-explainability-library/components/FrpsExplainabilityLibraryFiltersBar.tsx',
  'src/components/organisms/main/CompanyFlow/RiskCommandBar.tsx',
  'src/components/organisms/main/CompanyFlow/RiskEditorActionsContext.tsx',
  'src/components/organisms/tables/HierarchyHomoTable/HierarchyHomoTable.tsx',
  'src/components/organisms/main/Tree/OrgTree/components/RiskToolV2/components/RiskToolHeader/RiskToolGhoHorizontal/index.tsx',
  'src/components/organisms/main/Tree/OrgTree/components/GhoTool/components/HierarchyFilter/index.tsx',
  'src/@v2/pages/companies/risk-inventory/RiskInventoryTabContent.tsx',
  'src/@v2/pages/companies/risk-technical-data/RiskTechnicalDataView.tsx',
  'src/@v2/pages/companies/characterization-edit/CharacterizationEditView.tsx',
  'src/components/organisms/modals/ModalAddGHO/components/GhoFormContent.tsx',
  'src/components/organisms/forms/OsForm/index.tsx',
  'src/components/organisms/pgrModelBuilder/PgrModelBuilderPage.tsx',
  'src/components/organisms/documentModel/editor-v2/integration/DocumentEditorV2Toolbar.tsx',
  'src/@v2/pages/companies/exposure-group-assistant/components/ExposureGroupAssistantPageContent.tsx',
  'src/components/organisms/tables/RiskCompanyTable/AddRiskFlowModal.tsx',
  'src/components/organisms/modals/ModalSelectHierarchy/HierarchyLinkTree.tsx',
  'src/@v2/components/forms/fields/SEditor/SEditor.tsx',
  'src/components/organisms/characterization-content-editor/CharacterizationContentEditor.tsx',
];
for (const rel of expanded) {
  const source = read(rel);
  assert.equal(
    source.includes('SToolbarBar') ||
      source.includes('STableSearch') ||
      source.includes('RiskCommandBar') ||
      source.includes('toolbarGlass'),
    true,
  );
}
assert.equal(
  read(
    'src/@v2/pages/master/frps-explainability-library/components/FrpsExplainabilityLibraryFiltersBar.tsx',
  ).includes('Filtros'),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/master/exam-risk-rules/ExamRiskRuleListPage.tsx',
  ).includes('SToolbarFilterSelect'),
  true,
);
assert.equal(
  read('src/components/organisms/tables/DocTable/index.tsx').includes(
    'SToolbarFilterSelect',
  ),
  true,
);
assert.equal(
  read('src/components/organisms/tables/RisksTable/RisksTable.tsx').includes(
    'SToolbarFilterSelect',
  ),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/companies/risk-technical-data/RiskTechnicalDataView.tsx',
  ).includes('SToolbarBar'),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/companies/risk-technical-data/RiskTechnicalDataView.tsx',
  ).includes('appearance="command"'),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/companies/risk-technical-data/RiskTechnicalDataView.tsx',
  ).includes(`ml: 'auto'`),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/companies/risk-technical-data/RiskTechnicalDataView.tsx',
  ).includes('Configurar colunas'),
  true,
);
assert.equal(
  read(
    'src/components/organisms/tables/ExamsRiskTable/ExamsRiskTable.tsx',
  ).includes('<Switch'),
  false,
);

const hoMonitoring = read(
  'src/@v2/pages/companies/ho-monitoring/ho-monitoring.page.tsx',
);
assert.equal(hoMonitoring.includes('Nova campanha'), true);
assert.equal(hoMonitoring.includes('Salvar rascunho local'), true);
assert.equal(hoMonitoring.includes('SToolbarBar'), true);

assert.equal(
  read(
    'src/@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormApplicationActionsBar.tsx',
  ).includes('SToolbarBar'),
  false,
);
assert.equal(
  read(
    'src/@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/FormQuestionsDashboard.tsx',
  ).includes('SToolbarBar'),
  false,
);
assert.equal(
  read(
    'src/@v2/pages/companies/forms/components/FormContent/components/FormApplicationTable/FormApplicationTable.tsx',
  ).includes('STableSearch'),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormParticipantsTable/FormParticipantsTable.tsx',
  ).includes('glass'),
  false,
);
assert.equal(
  read(
    'src/@v2/pages/companies/forms/pages/consolidated/components/FormConsolidatedRiskAnalysisSection/FormConsolidatedRiskAnalysisSection.tsx',
  ).includes('SToolbarBar'),
  false,
);
assert.equal(
  read('src/components/molecules/form/draft-editor/DraftEditor.tsx').includes(
    '.rdw-editor-toolbar::before',
  ),
  true,
);
assert.equal(
  read('src/components/molecules/form/draft-editor/DraftEditor.tsx').includes(
    'z-index: 2',
  ),
  true,
);
assert.equal(
  read('src/components/molecules/form/draft-editor/DraftEditor.tsx').includes(
    'rgba(255,255,255,0.08)',
  ),
  true,
);
assert.equal(
  /appearance="command"[\s\S]*Expandir todos/.test(
    read(
      'src/components/organisms/tables/RiskCompanyTable/RiskCompanyTable.tsx',
    ),
  ),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/companies/forms/pages/application/components/AddLibraryQuestionDialog/AddLibraryQuestionDialog.tsx',
  ).includes('SToolbarBar'),
  false,
);

const presenceMap = read(
  'src/@v2/pages/companies/sector-risk-presence/SectorRiskPresenceView.tsx',
);
assert.equal(presenceMap.includes('SToolbarBar'), true);
assert.equal(/'command'/.test(presenceMap), true);
assert.equal(/'brand-icon'/.test(presenceMap), true);
assert.equal(/'brand-light'/.test(presenceMap), false);
assert.equal(/'glass'/.test(presenceMap), false);
assert.equal(presenceMap.includes('Riscos nas linhas'), true);
assert.equal(presenceMap.includes('Setores nas linhas'), true);
assert.equal(presenceMap.includes('Organizar por:'), false);
assert.equal(/ml: 'auto'/.test(presenceMap), true);
assert.equal(
  read('docs/ui-04-toolbar-standard.md').includes(
    'O lado esquerdo da barra de ferramentas é reservado exclusivamente aos campos de pesquisa ou localização',
  ),
  true,
);
assert.equal(
  read('docs/ui-04-toolbar-standard.md').includes(
    'Evitar rótulos introdutórios, textos redundantes e elementos explicativos desnecessários nas barras de ferramentas quando os próprios comandos forem suficientemente autoexplicativos.',
  ),
  true,
);

console.log('ui-04-toolbar-glass.spec.ts ok');
