import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { VibrationForm } from 'components/organisms/modals/ModalAddQuantity/components/VibrationForm';
jest.mock('components/molecules/form/input', () => ({ InputForm: () => null }));
const render = (patch: any, mode: 'light' | 'dark') =>
  renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      { theme: createTheme({ palette: { mode } }) },
      React.createElement(VibrationForm, {
        data: { type: 'VL', aren: '4', vdvr: '', ...patch.data },
        vibrationIntent: patch.intent || '',
        setVibrationIntent: () => undefined,
        loading: false,
        control: {},
        setValue: () => undefined,
      } as any),
    ),
  );
it.each(['light', 'dark'] as const)(
  'offers explicit saving choices and optional date without changing the current result in %s',
  (mode) => {
    const text = render({}, mode);
    expect(text).toContain('Como deseja salvar esta atualização?');
    expect(text).toContain('A data da medição é opcional');
    expect(render({ intent: 'NEW_MEASUREMENT' }, mode)).toContain(
      'O resultado anterior será guardado no histórico',
    );
    expect(render({ intent: 'CORRECTION' }, mode)).toContain(
      'A versão anterior ficará preservada como revisão',
    );
  },
);
it('does not ask for replacement on the first measurement', () =>
  expect(render({ data: { aren: '' } }, 'dark')).not.toContain(
    'Como deseja salvar',
  ));
it('exposes historical results with their own date and basis separately from the current result', () => {
  const text = render(
    {
      data: {
        vibrationMeasurementTimeline: {
          version: 1,
          history: [
            {
              measurement: {
                type: 'VL',
                aren: '2',
                measuredOn: '2025-02-10',
                selectedMeasurement: 'aren',
                selectionReason: 'Fundamento anterior',
              },
              change: 'NEW_MEASUREMENT',
              replacedAt: '2026-12-29T12:00:00Z',
            },
          ],
        },
      },
    },
    'dark',
  );
  for (const value of [
    'Histórico de medições e correções',
    'Medição anterior',
    'aren: ',
    '10/02/2025',
    'Fundamento anterior',
  ])
    expect(text).toContain(value);
});
