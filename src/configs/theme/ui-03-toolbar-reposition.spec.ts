/**
 * UI-03: reposicionamentos autorizados de ACGIH/BEI.
 * npx tsx src/configs/theme/ui-03-toolbar-reposition.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (rel: string) => readFileSync(resolve(rel), 'utf8');

const indicators = read(
  'src/@v2/pages/master/acgih-bei-indicators/AcgihBeiIndicatorListPage.tsx',
);
assert.equal(
  indicators.indexOf('Ver análise de elegibilidade') <
    indicators.indexOf('<AcgihBeiIndicatorImportExportMenu />'),
  true,
);
assert.equal(
  indicators.indexOf('<AcgihBeiIndicatorImportExportMenu />') <
    indicators.indexOf('Novo'),
  true,
);
assert.equal(indicators.includes('mt: 0.5'), false);

const comparison = read(
  'src/@v2/pages/master/acgih-bei-comparison/AcgihBeiComparisonListPage.tsx',
);
assert.equal(
  comparison.indexOf('Voltar à base ACGIH/BEI') <
    comparison.indexOf('Abrir Biblioteca Risco × Exame'),
  true,
);
assert.equal(
  comparison.indexOf('Abrir Biblioteca Risco × Exame') <
    comparison.indexOf('Exportar Excel'),
  true,
);
assert.equal(comparison.includes('Filtros'), true);
assert.equal(comparison.includes('quickFilters.map'), false);
assert.equal(comparison.includes('decisionQuickFilters.map'), false);
assert.equal(comparison.includes('AcgihBeiFiltersDialog'), true);
assert.equal(
  read(
    'src/@v2/pages/master/acgih-bei-comparison/components/AcgihBeiFiltersDialog.tsx',
  ).includes('Filtros rápidos'),
  true,
);
assert.equal(
  read(
    'src/@v2/pages/master/acgih-bei-comparison/components/AcgihBeiFiltersDialog.tsx',
  ).includes('Decisão técnica'),
  true,
);

const promotion = read(
  'src/@v2/pages/master/acgih-promotion-preview/AcgihPromotionPreviewPage.tsx',
);
assert.equal(
  promotion.indexOf('Voltar à comparação ACGIH/BEI') <
    promotion.indexOf('Ir para Correlação'),
  true,
);
assert.equal(
  promotion.indexOf('Ir para Correlação') <
    promotion.indexOf('Promover elegíveis (recorte operacional)'),
  true,
);
assert.equal(promotion.includes('action={'), false);

const correlation = read(
  'src/@v2/pages/master/acgih-risk-correlation/AcgihRiskCorrelationPage.tsx',
);
assert.equal(
  correlation.indexOf('Ir para Promoção ACGIH/BEI (preview)') <
    correlation.indexOf('Consolidar vínculos com Fatores de Risco'),
  true,
);
assert.equal(correlation.includes('Promover ACGIH/BEI faltantes'), true);
assert.equal(correlation.includes('Confirmar pendentes seguros'), true);
assert.equal(correlation.includes('canPromoteMissing'), true);
assert.equal(correlation.includes('canConfirmSafePending'), true);
assert.equal(correlation.includes('Resolver exames ACGIH/BEI'), true);
assert.equal(correlation.includes('flexWrap="wrap"'), true);
assert.equal(
  correlation.lastIndexOf('Consolidar vínculos com Fatores de Risco') <
    correlation.lastIndexOf('Resolver exames ACGIH/BEI'),
  true,
);
assert.equal(
  correlation.lastIndexOf('Ir para Promoção ACGIH/BEI (preview)') <
    correlation.lastIndexOf('Promover ACGIH/BEI faltantes'),
  true,
);

console.log('ui-03-toolbar-reposition.spec.ts ok');
