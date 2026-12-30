import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Annex13SubTimeline, Annex13Timeline } from './Annex13Timeline';
const sections: any[] = [
  {
    id: 'activity',
    number: '1.1',
    title: 'Descrever atividade',
    state: 'complete',
    help: '',
  },
  {
    id: 'evidence',
    number: '1.2.1',
    title: 'Conferir condições',
    state: 'pending',
    help: '',
    depth: 1,
  },
  {
    id: 'ai',
    number: '1.3',
    title: 'Apoio da IA',
    state: 'optional',
    help: '',
  },
  {
    id: 'exposure',
    number: '1.4',
    title: 'Exposição',
    state: 'info',
    help: '',
  },
];
const render = (Component: any, props: any, mode: 'light' | 'dark') =>
  renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      {
        theme: createTheme({
          palette: {
            mode,
            primary: { main: '#f7da37', contrastText: '#000000' },
          },
        }),
      },
      React.createElement(Component, props),
    ),
  );
it.each(['light', 'dark'] as const)(
  'uses circular status markers and keeps hierarchical numbers in the labels in %s',
  (mode) => {
    const before = JSON.stringify(sections);
    const text = render(
      Annex13SubTimeline,
      {
        step: 0,
        sections,
        active: 'evidence',
        stepLabel: 'Atividade real',
        onSelect: () => undefined,
      },
      mode,
    );
    expect(text.match(/data-testid="CheckIcon"/g) || []).toHaveLength(1);
    for (const state of ['complete', 'pending', 'optional', 'info'])
      expect(text).toContain(`data-step-status="${state}"`);
    const visible = text
      .replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
      .replace(/<[^>]+>/g, '');
    expect(visible).toContain('1.1 Descrever atividade');
    expect(visible).toContain('1.2.1 Conferir condições');
    expect(visible).toContain('1.3 Apoio da IA');
    expect(text).toContain('border-radius:50%');
    expect(text).toContain('background-color:#f7da37');
    expect(text).toContain('color:#000000');
    expect(text).toContain('aria-current="step"');
    expect(JSON.stringify(sections)).toBe(before);
  },
);
it('also numbers the horizontal labels while keeping the complete check', () => {
  const text = render(
    Annex13Timeline,
    {
      step: 0,
      accessible: 0,
      steps: [{ label: 'Atividade real' }],
      sections: [[sections[0]]],
      onSelect: () => undefined,
    },
    'dark',
  );
  expect(text.replace(/<[^>]+>/g, '')).toContain('1. Atividade real');
  expect(text).toContain('Mui-completed');
});
