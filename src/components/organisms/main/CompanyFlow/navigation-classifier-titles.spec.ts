/**
 * Classifier captions stay in classic navigation and disappear in roulette.
 * npx tsx src/components/organisms/main/CompanyFlow/navigation-classifier-titles.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createCustomTheme } from 'configs/theme';

import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { NavigationGroupTitle } from './NavigationGroupTitle';
import { navigationBracketPreviewSx } from './navigation-bracket-preview.styles';
import { shouldRenderNavigationClassifierTitles } from './navigation-classifier-titles';
import { NAVIGATION_ITEM_FONT_SIZE_PX } from './navigation-typography';

assert.equal(shouldRenderNavigationClassifierTitles(false), true);
assert.equal(shouldRenderNavigationClassifierTitles(true), false);

const classicMarkup = renderToStaticMarkup(
  createElement(
    CompactNavigationPreviewContext.Provider,
    { value: false },
    createElement(NavigationGroupTitle, null, 'Visualizações de Visão geral'),
  ),
);
assert.match(classicMarkup, /Visualizações de Visão geral/);
assert.match(classicMarkup, /data-navigation-redundant-title="true"/);
assert.match(classicMarkup, /font-size:\s*11px/);

const rouletteMarkup = renderToStaticMarkup(
  createElement(
    CompactNavigationPreviewContext.Provider,
    { value: true },
    createElement(NavigationGroupTitle, null, 'Visualizações de Visão geral'),
  ),
);
assert.equal(rouletteMarkup, '');

const expandedRouletteMarkup = renderToStaticMarkup(
  createElement(
    CompactNavigationPreviewContext.Provider,
    { value: true },
    createElement(
      'div',
      { 'data-navigation-expanded-rows': '5', 'aria-expanded': 'true' },
      createElement(
        NavigationGroupTitle,
        null,
        'Páginas de Programas e Laudos',
      ),
      createElement(NavigationGroupTitle, null, 'Origem dos modelos'),
      createElement(NavigationGroupTitle, null, 'Tipos de documento'),
    ),
  ),
);
assert.doesNotMatch(expandedRouletteMarkup, /Páginas de Programas e Laudos/);
assert.doesNotMatch(expandedRouletteMarkup, /Origem dos modelos/);
assert.doesNotMatch(expandedRouletteMarkup, /Tipos de documento/);

for (const mode of ['light', 'dark'] as const) {
  const previewSx = navigationBracketPreviewSx(
    createCustomTheme({ primaryColor: '#F6D040', interfaceTheme: mode }),
  );
  assert.deepEqual(previewSx['&& [data-navigation-redundant-title="true"]'], {
    display: 'none',
  });
  assert.equal(
    previewSx['&& [data-compact-navigation-node="true"]'].fontSize,
    `${NAVIGATION_ITEM_FONT_SIZE_PX}px`,
  );
}

const srcRoot = join(__dirname, '../../../..');
const captionFiles = [
  'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav.tsx',
  'components/organisms/main/CompanyFlow/CharacterizationAreaSelector.tsx',
  'components/organisms/main/CompanyFlow/RiskAreaSelector.tsx',
  'components/organisms/main/CompanyFlow/CharacterizationRecordNavigation.tsx',
  'components/organisms/pgrModelBuilder/DocumentModelsNavigation.tsx',
];

for (const relative of captionFiles) {
  const source = readFileSync(join(srcRoot, relative), 'utf8');
  assert.match(source, /NavigationGroupTitle/);
  assert.doesNotMatch(source, /data-navigation-redundant-title/);
}

const hostSource = readFileSync(
  join(
    srcRoot,
    'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav.tsx',
  ),
  'utf8',
);
assert.doesNotMatch(hostSource, /MutationObserver/);
assert.doesNotMatch(hostSource, /syncNavigationClassifierTitles/);

const titlesSource = readFileSync(
  join(
    srcRoot,
    'components/organisms/main/CompanyFlow/navigation-classifier-titles.ts',
  ),
  'utf8',
);
assert.doesNotMatch(titlesSource, /fontSizePx/);
assert.doesNotMatch(titlesSource, /isNavigationClassifierTitleCandidate/);

// Enforce the classifier contract only at the migrated, authorized call sites.
// Applied/consolidated forms and other excluded pages retain their published
// implementation; release scope validation checks their byte-for-byte identity.
for (const relative of [
  ...captionFiles,
  'components/organisms/main/CompanyFlow/NavigationGroupTitle.tsx',
  'components/organisms/main/CompanyFlow/navigation-classifier-titles.ts',
  'components/organisms/main/CompanyFlow/navigation-bracket-preview.styles.ts',
]) {
  const source = readFileSync(join(srcRoot, relative), 'utf8');
  if (!source.includes('data-navigation-redundant-title')) continue;
  assert.ok(
    relative.endsWith('NavigationGroupTitle.tsx') ||
      relative.endsWith('navigation-classifier-titles.ts') ||
      relative.endsWith('navigation-bracket-preview.styles.ts'),
    `${relative} still marks classifier captions outside NavigationGroupTitle`,
  );
}

console.log('navigation-classifier-titles.spec.ts OK');
