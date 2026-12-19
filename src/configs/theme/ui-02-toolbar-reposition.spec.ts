/**
 * UI-02: reposicionamentos pontuais autorizados.
 * npx tsx src/configs/theme/ui-02-toolbar-reposition.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (rel: string) => readFileSync(resolve(rel), 'utf8');

const procedures = read(
  'src/@v2/pages/master/esocial-procedures/EsocialProcedureListPage.tsx',
);
assert.equal(procedures.includes('Excel (curadoria)'), false);
assert.equal(procedures.includes('<EsocialProcedureImportExportMenu />'), true);
assert.equal(
  procedures.indexOf('Somente curados') <
    procedures.indexOf('<EsocialProcedureImportExportMenu />'),
  true,
);
assert.equal(procedures.includes('md: '), true);

const library = read(
  'src/@v2/pages/companies/forms/components/FormContent/components/PreliminaryLibraryContent/PreliminaryLibraryContent.tsx',
);
assert.equal(library.includes('sm: 280'), true);
assert.equal(library.includes('Todas as categorias'), true);
assert.equal(library.includes('Buscar perguntas'), true);
assert.equal(
  library.indexOf('Buscar perguntas') < library.indexOf('Todas as categorias'),
  true,
);
assert.equal(
  library.indexOf('Todas as categorias') < library.indexOf('Adicionar'),
  true,
);

const epis = read(
  'src/components/organisms/tables/EpisAndCaTable/EpisAndCaTable.tsx',
);
assert.equal(epis.includes('Última atualização:'), true);
assert.equal(epis.includes('Versão'), true);
assert.equal(epis.includes('registros'), true);
assert.equal(
  epis.indexOf('toolbarBeforeFilter') < epis.indexOf('Importar base CAEPI'),
  true,
);
assert.equal(epis.includes('Importar base CAEPI'), true);
assert.equal(epis.includes('commandActions'), true);
assert.equal(epis.includes('editorCommandSearchSx'), true);
assert.equal(epis.includes('tableUtilityPillButtonProps'), false);
assert.equal(epis.includes('command: true'), true);

const campaigns = read(
  'src/@v2/pages/companies/ho-monitoring/ho-monitoring.page.tsx',
);
const consolidation = read(
  'src/@v2/pages/companies/ho-monitoring/ho-consolidation.tsx',
);
assert.equal(campaigns.includes('listHeaderAction'), true);
assert.equal(campaigns.includes('Nova campanha'), true);
assert.equal(campaigns.includes('appearance="brand-icon"'), true);
assert.equal(campaigns.includes('appearance="brand-heavy"'), false);
assert.equal(consolidation.includes('Campanhas salvas no sistema'), true);
assert.equal(consolidation.includes('{listHeaderAction}'), true);

const subtypes = read(
  'src/@v2/pages/master/risk-sub-type-curation/RiskSubTypeCurationPage.tsx',
);
assert.equal(
  subtypes.indexOf('Buscar subtipo...') < subtypes.indexOf('Criar subtipo'),
  true,
);
assert.equal(subtypes.includes('Aplicar aos selecionados'), true);

console.log('ui-02-toolbar-reposition.spec.ts ok');
