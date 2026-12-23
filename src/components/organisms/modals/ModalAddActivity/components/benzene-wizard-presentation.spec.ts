import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { BENZENE_ID } from 'core/utils/benzene-assessment';
import { BenzeneWizardTimeline } from './BenzeneActivityWizard';
import { BenzeneAssessmentForm } from './ActivityForm/BenzeneAssessmentForm';
jest.mock('./ActivityForm', () => ({ ActivityForm: () => null }));
jest.mock('components/molecules/SModal', () => ({
  SModalButtons: () => null,
  SModalHeader: () => null,
  SModalPaper: () => null,
}));
jest.mock('@v2/components/atoms/SActionButton/SActionButton', () => ({
  SActionButton: ({ children, appearance, ...props }: any) =>
    React.createElement('button', props, children),
}));
const draft = {
  realActivity: 'Coleta manual de amostras.',
  activities: [
    { normativeCode: 'BENZENE_13_OTHER', activityType: 'INSALUBRIDADE' },
  ],
  benzeneAssessment: {
    version: 1,
    justification: 'Justificativa técnica preservada.',
  },
  benzenePrevention: {
    version: 1,
    composition: 'Composição registrada para o PGR.',
  },
};
const props: any = {
  data: {
    risk: { id: BENZENE_ID, name: 'Benzeno', insalubridade: 'BENZENO_13A' },
    epis: [],
    exposure: 'HI',
    occupationalRiskData: {
      probability: 3,
      generateSources: [{ name: 'Coleta manual' }],
    },
  },
  watch: (field: keyof typeof draft) => draft[field],
  setValue: jest.fn(),
};
it.each(['light', 'dark'] as const)(
  'shows four numbered steps, current position and locked future steps in %s',
  (mode) => {
    const onSelect = jest.fn();
    const html = renderToStaticMarkup(
      React.createElement(
        ThemeProvider,
        { theme: createTheme({ palette: { mode } }) },
        React.createElement(BenzeneWizardTimeline, {
          step: 0,
          visited: 0,
          onSelect,
        }),
      ),
    );
    expect(html).toContain('Etapas da avaliação do benzeno');
    expect(html).toContain('aria-current="step"');
    expect((html.match(/disabled=""/g) || []).length).toBe(3);
    for (let i = 1; i <= 4; i++) expect(html).toContain(`Etapa ${i}:`);
    expect(onSelect).not.toHaveBeenCalled();
  },
);
it('separates the occupational foundation and the PGR fields while preserving values', () => {
  const assessment = renderToStaticMarkup(
    React.createElement(BenzeneAssessmentForm, {
      ...props,
      section: 'assessment',
      showDiagnostic: false,
    }),
  );
  const prevention = renderToStaticMarkup(
    React.createElement(BenzeneAssessmentForm, {
      ...props,
      section: 'prevention',
    }),
  );
  expect(assessment).toContain('Justificativa técnica preservada.');
  expect(assessment).not.toContain('PPEOB — situação');
  expect(prevention).toContain('Composição registrada para o PGR.');
  expect(prevention).not.toContain('Justificativa técnica de enquadramento');
  expect(props.setValue).not.toHaveBeenCalled();
});
