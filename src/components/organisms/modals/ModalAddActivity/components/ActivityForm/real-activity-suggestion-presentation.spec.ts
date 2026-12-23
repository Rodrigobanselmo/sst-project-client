import { expect, it, jest } from '@jest/globals';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { RealActivitySuggestion } from './RealActivitySuggestion';
jest.mock('@v2/components/atoms/SActionButton/SActionButton', () => ({
  SActionButton: ({ children, appearance, ...props }: any) =>
    React.createElement('button', props, children),
}));
it.each(['light', 'dark'] as const)(
  'apresenta proposta separada sem adotar automaticamente no modo %s',
  (mode) => {
    const onAdopt = jest.fn();
    const currentText = 'Atividade original do profissional';
    const html = renderToStaticMarkup(
      React.createElement(
        ThemeProvider,
        { theme: createTheme({ palette: { mode } }) },
        React.createElement(RealActivitySuggestion, {
          risk: { name: 'Benzeno' },
          row: {
            generateSources: [{ name: 'Fonte registrada' }],
            engs: [{ medName: 'LDAR' }],
          },
          currentText,
          onGenerate: jest.fn(async () => ({
            paragraph: 'A atividade consiste na coleta manual.',
          })),
          onAdopt,
        }),
      ),
    );
    expect(onAdopt).not.toHaveBeenCalled();
    expect(html).not.toContain('Fontes geradoras registradas:');
    expect(html).toContain('Gerar sugestão com IA');
    expect(html).not.toContain('Usar no lugar do texto atual');
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Usar sugestão<\/button>/);
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Editar sugestão<\/button>/);
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Ignorar sugestão<\/button>/);
    expect(html).toContain('Ignorar sugestão');
    expect(html).not.toContain('Confirmar substituição');
  },
);
it('campo vazio oferece adoção sem alterar o formulário durante render', () => {
  const onAdopt = jest.fn();
  const html = renderToStaticMarkup(
    React.createElement(RealActivitySuggestion, {
      risk: { name: 'Benzeno' },
      row: { generateSources: [{ name: 'Fonte' }] },
      currentText: '',
      onGenerate: jest.fn(async () => ({
        paragraph: 'A atividade consiste na coleta manual.',
      })),
      onAdopt,
    }),
  );
  expect(html).toContain('Gerar sugestão com IA');
  expect(html).toMatch(/<button[^>]*disabled[^>]*>Usar sugestão<\/button>/);
  expect(onAdopt).not.toHaveBeenCalled();
});
it('sem fonte não oferece adoção de texto inventado', () => {
  const onAdopt = jest.fn();
  const html = renderToStaticMarkup(
    React.createElement(RealActivitySuggestion, {
      risk: { name: 'Benzeno' },
      row: {},
      currentText: 'Texto preservado',
      onGenerate: jest.fn(async () => ({
        paragraph: 'A atividade consiste na coleta manual.',
      })),
      onAdopt,
    }),
  );
  expect(html).toContain('Cadastre a fonte geradora');
  expect(html).not.toContain('Usar sugestão');
  expect(onAdopt).not.toHaveBeenCalled();
});
