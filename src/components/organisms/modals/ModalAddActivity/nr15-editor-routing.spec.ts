import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ModalAddActivity } from './index';
let mockData: any;
jest.mock('./hooks/useModalAddActivity', () => ({
  useModalAddActivity: () => ({
    data: mockData,
    registerModal: () => ({}),
    loading: false,
  }),
}));
jest.mock('components/molecules/SModal', () => ({
  __esModule: true,
  default: ({ children }: any) => children,
  SModalPaper: ({ children }: any) => children,
  SModalHeader: () => null,
  SModalButtons: () => null,
}));
jest.mock('./components/Nr15QuantitativeWizard', () => ({
  Nr15QuantitativeWizard: () => 'nr15-quantitative',
}));
jest.mock('./components/Nr15ActivityWizard', () => ({
  Nr15ActivityWizard: () => 'nr15-qualitative',
}));
jest.mock('./components/Annex1ActivityWizard', () => ({
  Annex1ActivityWizard: () => 'nr16-radiation',
}));
jest.mock('./components/Annex8ActivityWizard', () => ({
  Annex8ActivityWizard: () => 'annex8',
}));
jest.mock('./components/ElectricityActivityWizard', () => ({
  ElectricityActivityWizard: () => null,
}));
jest.mock('./components/Annex13ActivityWizard', () => ({
  Annex13ActivityWizard: () => null,
}));
jest.mock('./components/BiologicalActivityWizard', () => ({
  BiologicalActivityWizard: () => null,
}));
jest.mock('./components/BenzeneActivityWizard', () => ({
  BenzeneActivityWizard: () => null,
}));
jest.mock('./components/ActivityForm', () => ({ ActivityForm: () => null }));
it('keeps separate NR15 and NR16 access for a dual-linked radiation risk', () => {
  const risk = {
    id: 'radiation',
    type: 'FIS',
    appendix: '5',
    activities: [
      { activityType: 'PERICULOSIDADE', normativeCode: 'NR16_RAD_1' },
    ],
  };
  mockData = { risk, assessmentScope: 'NR15' };
  expect(renderToStaticMarkup(React.createElement(ModalAddActivity))).toBe(
    'nr15-quantitative',
  );
  mockData = { risk };
  expect(renderToStaticMarkup(React.createElement(ModalAddActivity))).toBe(
    'nr16-radiation',
  );
});
it.each(['1', '2', '3'])(
  'routes NR15 annex %s directly to quantitative consultation',
  (appendix) => {
    mockData = { risk: { type: 'FIS', appendix, activities: [] } };
    expect(renderToStaticMarkup(React.createElement(ModalAddActivity))).toBe(
      'nr15-quantitative',
    );
  },
);
it('preserves qualitative activity editing for annex 7', () => {
  mockData = { risk: { type: 'FIS', appendix: '7', activities: [] } };
  expect(renderToStaticMarkup(React.createElement(ModalAddActivity))).toBe(
    'nr15-qualitative',
  );
});

it('retains the specialized vibration wizard when opened from NR15 diagnostics', () => {
 mockData={assessmentScope:'NR15',risk:{type:'FIS',appendix:'8',activities:[]}};
 expect(renderToStaticMarkup(React.createElement(ModalAddActivity))).toBe('annex8');
});
