import assert from 'node:assert/strict';
import {
  standardCoverSvg,
  standardCoverLayout,
  coverTitleColor,
} from './standard-cover';
assert.throws(() => standardCoverSvg('"/><script/>', 'left'));
assert.equal(coverTitleColor('#FFFFFF'), '000000');
assert.equal(coverTitleColor('#102040'), 'FFFFFF');
for (const cutout of ['left', 'right', 'alternating'] as const) {
  const layout = standardCoverLayout(cutout);
  const svg = standardCoverSvg('#E19B40', cutout);
  assert.ok(svg.includes('fill="#E19B40"'));
  assert.ok(layout.logoX >= 0 && layout.logoX + layout.maxLogoWidth < 790);
  assert.ok(layout.companyY >= 500 && layout.companyY < 700);
  assert.equal(layout.establishmentLogoX, layout.companyX);
  assert.ok(layout.establishmentLogoY >= layout.companyY + 60);
  assert.ok(
    layout.establishmentLogoY + layout.maxEstablishmentLogoHeight <= 700,
  );
  assert.equal(layout.maxEstablishmentLogoWidth, 240);
  assert.equal((svg.match(/fill="white"/g) || []).length, 3);
}
console.log('Cores, recortes e posições da capa padrão verificados.');
