import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { RadiationForm } from 'components/organisms/modals/ModalAddQuantity/components/RadiationForm';
jest.mock('@v2/features/sst-operational/Annex5RadiologicalFields',()=>({Annex5RadiologicalFields:()=>null}));
jest.mock('components/molecules/form/input', () => ({ InputForm: () => null }));
const render = (patch: any, mode: 'light' | 'dark') =>
  renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      { theme: createTheme({ palette: { mode } }) },
      React.createElement(RadiationForm, {
        data: { type: 'RADIATION', doseFB: '4', doseEye: '', doseSkin: '', doseHand: '', doseFBPublic: '', doseEyePublic: '', doseSkinPublic: '', ...patch.data },
        radiationIntent: patch.intent || '',
        setRadiationIntent: () => undefined,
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
  expect(render({ data: { doseFB: '' } }, 'dark')).not.toContain(
    'Como deseja salvar',
  ));
it('exposes historical results with their own date and basis separately from the current result', () => {
  const text = render(
    {
      data: {
        radiationMeasurementTimeline: {
          version: 1,
          history: [
            {
              measurement: {
                type: 'RADIATION',
                doseFB: '2', doseEye: '', doseSkin: '', doseHand: '', doseFBPublic: '', doseEyePublic: '', doseSkinPublic: '',
                measuredOn: '2025-02-10',
                selectedMeasurement: 'doseFB',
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
    'Histórico de medições',
    'Medição anterior',
    'Corpo inteiro — ocupacional',
    '10/02/2025',
    'Fundamento anterior',
  ])
    expect(text).toContain(value);
});

it('separates corrections and displays the changed fields instead of repeating complete results',()=>{
 const measurement={type:'RADIATION',doseFB:'2',doseEye:'',doseSkin:'',doseHand:'',doseFBPublic:'',doseEyePublic:'',doseSkinPublic:'',measuredOn:'2026-01-01'};
 const text=render({data:{radiationMeasurementTimeline:{version:1,history:[{measurement,change:'CORRECTION',replacedAt:'2026-12-29T12:00:00Z'}]}}},'dark');
 expect(text).toContain('Correções do registro');expect(text).not.toContain('Histórico de medições (');expect(text).toContain('2 mSv → 4 mSv');
});
