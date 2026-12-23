import { expect, it, jest } from '@jest/globals';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { BenzeneDiagnostic } from './BenzeneDiagnostic';
import {
  BENZENE_ID,
  BENZENE_OTHER,
  benzeneScenarioContext,
} from 'core/utils/benzene-assessment';

jest.mock('react-query', () => ({
  useQueryClient: () => ({ refetchQueries: jest.fn() }),
}));
jest.mock('core/hooks/useGetCompanyId', () => ({
  useGetCompanyId: () => ({ companyId: 'local-gaia' }),
}));
jest.mock('@v2/components/atoms/SActionButton/SActionButton', () => ({
  SActionButton: (props: any) =>
    React.createElement('button', { disabled: props.disabled }, props.children),
}));
jest.mock('./EsocialFormSection', () => ({
  EsocialFormSection: (props: any) =>
    React.createElement(
      'section',
      { 'aria-label': props.title },
      props.children,
    ),
}));

function scenario() {
  const risk = { id: BENZENE_ID, severity: 5 };
  const row: any = {
    probability: 3,
    exposure: 'HI',
    generateSources: [{ name: 'Amostragem' }],
    adms: [],
    engs: [],
    epis: [],
    activities: {
      realActivity: 'Cenário de teste: coleta manual de amostras.',
      activities: [
        { normativeCode: BENZENE_OTHER, activityType: 'INSALUBRIDADE' },
      ],
      benzeneAssessment: {
        version: 1,
        justification: 'Justificativa original preservada.',
        professionalMode: 'CURRENT_OCCUPATIONAL_RISK',
        professionalAdopted: true,
      },
    },
  };
  row.activities.benzeneAssessment.professionalContext = benzeneScenarioContext(
    risk,
    row,
  );
  return { risk, row };
}
it.each(['dark', 'light'] as const)(
  'apresenta resultado destacado e narrativa sem alerta no tema %s',
  (mode) => {
    const props = scenario();
    const theme = createTheme({
      palette: { mode, primary: { main: '#c48a17' } },
    });
    const html = renderToStaticMarkup(
      React.createElement(ThemeProvider, { theme }, React.createElement(BenzeneDiagnostic, props)),
    );
    expect(html).toMatch(
      /<strong[^>]*>Insalubridade caracterizada em grau máximo \(40%\)\.<\/strong>/,
    );
    expect(html).not.toContain('MuiAlert');
    expect(html).not.toContain('role="alert"');
    expect(html.indexOf(props.row.activities.realActivity)).toBeLessThan(
      html.indexOf('Diante das condições observadas'),
    );
    expect(html).toContain('Base técnica e legal');
    expect(html).not.toContain('Justificativa original preservada.');
    expect(html).not.toMatch(/posicionamento técnico próprio|critério profissional|referência selecionada/i);
    expect(html).toContain('/biblioteca/nr15-texto-oficial-2025.pdf#page=101');
    expect(html).toContain('/biblioteca/nr15-texto-oficial-2025.pdf#page=104');
    if (mode === 'dark') expect(html).toContain('color:#c48a17');
  },
);
it('cenário desatualizado não mantém conclusão de caracterização em destaque', () => {
  const props = scenario();
  props.row.probability = 1;
  const html = renderToStaticMarkup(
    React.createElement(ThemeProvider, { theme: createTheme() }, React.createElement(BenzeneDiagnostic, props)),
  );
  expect(html).toMatch(
    /<strong[^>]*>Conclusão de insalubridade pendente de revisão\.<\/strong>/,
  );
  expect(html).not.toContain('MuiAlert');
});
it('não apresenta conclusão de benzeno para outro agente', () => {
  const props = scenario();
  props.risk.id = 'outro-agente';
  expect(renderToStaticMarkup(React.createElement(BenzeneDiagnostic, props))).toBe('');
});
it('separa complemento do PGR do texto de diagnóstico e preserva recomendação pendente', () => {
  const props = scenario();
  props.row.engs = [{ medName: 'Controle existente LDAR' }];
  props.row.recs = [{ id: 'r', recName: 'Recomendação de circuito fechado' }];
  props.row.dataRecs = [{ recMedId: 'r', status: 'PENDING' }];
  props.row.activities.benzenePrevention = { version: 1, ppeob: 'PPEOB reservado ao PGR' };
  const before = JSON.stringify(props);
  const html = renderToStaticMarkup(React.createElement(ThemeProvider, { theme: createTheme({ palette: { mode: 'dark' } }) }, React.createElement(BenzeneDiagnostic, props)));
  const start = html.indexOf('aria-label="PGR — Gestão da exposição ao benzeno"');
  expect(start).toBeGreaterThan(0);
  expect(html.slice(0, start)).not.toContain('PPEOB reservado ao PGR');
  expect(html.slice(start)).toContain('PPEOB reservado ao PGR');
  expect(html.slice(start)).toContain('Controle existente LDAR');
  expect(html.slice(start)).toContain('Recomendação de circuito fechado');
  expect(html.slice(start)).toContain('Pendente');
  expect(JSON.stringify(props)).toBe(before);
});
