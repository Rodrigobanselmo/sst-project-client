import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveNavigationRoot } from './navigation-root';

const cases: Array<[string, string[], string]> = [
  ['general', ['Geral', 'Empresas'], 'Geral'],
  ['general', ['Geral', 'Grupo empresarial'], 'Geral'],
  ['general', ['Geral', 'Agenda'], 'Geral'],
  ['administration', ['Administração', 'Consumo de IA'], 'Administração'],
  [
    'administration',
    ['Administração', 'Gerenciamento de usuários', 'Histórico'],
    'Administração',
  ],
  [
    'librariesAndCuration',
    ['Bibliotecas e Curadoria', 'Indicadores Biológicos', 'Tabela 27 eSocial'],
    'Bibliotecas e Curadoria',
  ],
  [
    'technicalRegistrations',
    ['Cadastros Técnicos', 'Métodos de HO', 'Químicos'],
    'Cadastros Técnicos',
  ],
  [
    'companyManagement',
    ['Gestão e Operação', 'Gestão da empresa', 'Alertas'],
    'Gestão da empresa',
  ],
  [
    'companyManagement',
    [
      'Gestão e Operação',
      'Gestão da empresa',
      'Ações e Estabelecimentos',
      'Organograma',
    ],
    'Gestão da empresa',
  ],
  [
    'companyManagement',
    ['Gestão e Operação', 'Caracterização'],
    'Caracterização',
  ],
  [
    'companyManagement',
    ['Gestão e Operação', 'eSocial', 'Empresas atendidas'],
    'eSocial',
  ],
  [
    'companyManagement',
    ['Gestão e Operação', 'eSocial', 'Acompanhamento da empresa'],
    'eSocial',
  ],
  ['profile', ['Perfil'], 'Perfil'],
];

for (const [section, trail, expected] of cases) {
  test(trail.join(' → '), () => {
    assert.equal(resolveNavigationRoot({ section, trail }), expected);
  });
}

test('An unauthorized or unmatched destination does not invent a root', () => {
  assert.equal(resolveNavigationRoot(), undefined);
});
