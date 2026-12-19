/**
 * Seletores do header: um único contorno externo de interação.
 * npx tsx src/components/organisms/main/Header/header-chip-outline.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (rel: string) => readFileSync(resolve(rel), 'utf8');

const shell = read('src/components/organisms/main/Header/Tenant/Tenant.tsx');
assert.equal(shell.includes('data-header-chip-shell="true"'), true);
assert.equal(shell.includes('&:focus-within'), true);
assert.equal(shell.includes('MuiOutlinedInput-notchedOutline'), true);
assert.equal(shell.includes('border: none !important'), true);

const preset = read(
  'src/@v2/components/organisms/workspace/documentsHeaderChipSelectPreset.ts',
);
assert.equal(preset.includes('headerChipInnerFieldResetSx'), true);
assert.equal(/border: 'none !important'/.test(preset), true);

const fields = read('src/configs/theme/borderless-fields.ts');
assert.equal(fields.includes('[data-header-chip-shell="true"]'), true);
assert.equal(/borderWidth: '0 !important'/.test(fields), true);

for (const file of [
  'src/components/organisms/main/Header/HeaderCompanySelect/HeaderCompanySelect.tsx',
  'src/components/organisms/main/Header/HeaderWorkspaceSelect/HeaderWorkspaceSelect.tsx',
  'src/components/organisms/main/Header/HeaderBusinessGroupSelect/HeaderBusinessGroupSelect.tsx',
]) {
  const src = read(file);
  assert.equal(src.includes('STBox'), true);
  assert.equal(src.includes('documentsHeaderChipShellSx'), true);
}

console.log('header-chip-outline.spec.ts ok');
