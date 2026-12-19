import assert from 'node:assert/strict';
import { isUi04ToolbarEnabled } from './ui04-toolbar-scope';

const allowed = [
  '/dashboard/empresas/[companyId]/novo/[stage]',
  '/dashboard/empresas/acme/novo/sst?active=5&linkageView=risk',
  '/dashboard/empresas/acme/formularios/aplicados',
  '/dashboard/empresas/acme/formularios/modelos/abc',
  '/dashboard/dados/acgih-bei',
];
const protectedRoutes = [
  '/dashboard/empresas/[companyId]/formularios/aplicados/[id]',
  '/dashboard/empresas/acme/formularios/aplicados/abc?formPage=participants',
  '/dashboard/empresas/acme/formularios/aplicados/abc/edit',
  '/dashboard/empresas/acme/formularios/aplicados/abc/participantes/employee',
  '/dashboard/empresas/acme/formularios/consolidado',
  '/dashboard/empresas/acme/formularios/consolidado?tab=analytics',
  '/formulario/abc',
  '/formulario/[id]',
];
for (const route of [...allowed, ...protectedRoutes]) {
  assert.equal(
    isUi04ToolbarEnabled(false, route),
    false,
    `opt-in required: ${route}`,
  );
}
for (const route of allowed)
  assert.equal(isUi04ToolbarEnabled(true, route), true, route);
// A shared editor/table opened in an applied form's modal retains its route scope.
for (const route of protectedRoutes)
  assert.equal(isUi04ToolbarEnabled(true, route), false, route);
console.log('UI-04: explicit opt-in and protected form routes passed.');
