import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ApplyExamRiskSuggestionsModal } from './ApplyExamRiskSuggestionsModal';
const mockButtons: any[] = [];
const mockFields: any[] = [];
jest.mock(
  '@mui/material',
  () =>
    new Proxy(
      {},
      {
        get: (_, key) =>
          key === '__esModule'
            ? true
            : (props: any) => {
                if (key === 'TextField') mockFields.push(props);
                return React.createElement('div', null, props.children);
              },
      },
    ),
);
jest.mock('@v2/components/atoms/SActionButton/SActionButton', () => ({
  SActionButton: (props: any) => {
    mockButtons.push(props);
    return React.createElement('button', null, props.children);
  },
}));
jest.mock('components/molecules/SModal', () => ({
  SModalButtons: (props: any) =>
    React.createElement('div', null, props.children),
}));
jest.mock(
  '@v2/services/medicine/company-exam-risk-suggestions/hooks/useApplyExamRiskSuggestions',
  () => ({
    useApplyExamRiskSuggestions: () => ({
      isLoading: false,
      reset: jest.fn(),
      mutateAsync: jest.fn(),
    }),
    confirmPreviewedExamRiskSuggestions: jest.fn(),
  }),
);
const renderPreview = (months: number | null, dirty = false) => {
  mockButtons.length = 0;
  mockFields.length = 0;
  const preview = {
    previewFingerprint: 'a'.repeat(64),
    summary: { created: months ? 1 : 0 },
    warnings: [],
    items: [
      {
        examId: 20,
        examName: 'Exame',
        status: months ? 'CREATED' : 'ERROR',
        proposedConfig: {
          isPeriodic: true,
          validityInMonths: months,
          configSource: { ruleExamRowId: 'rule' },
        },
      },
    ],
    meta: {},
  };
  const values: any[] = ['preview', '', {}, dirty, [20], preview, null];
  const state = jest.spyOn(React, 'useState');
  values.forEach((value) =>
    state.mockImplementationOnce(() => [value, jest.fn()] as any),
  );
  try {
    renderToStaticMarkup(
      React.createElement(ApplyExamRiskSuggestionsModal, {
        open: true,
        companyId: 'company',
        riskId: 'risk',
        riskName: 'Risco',
        missingExams: [{ examId: 20, examName: 'Exame' }] as any,
        onClose: jest.fn(),
        onSuccess: jest.fn(),
      }),
    );
  } finally {
    state.mockRestore();
  }
};
it('adopts the persisted standard without asking for periodicity', () => {
  renderPreview(6);
  expect(mockFields).toHaveLength(0);
  expect(mockButtons.find((b) => b.children === 'Confirmar').disabled).toBe(
    false,
  );
});
it('requests only genuinely missing months and blocks confirmation until a fresh valid preview', () => {
  renderPreview(null);
  expect(mockFields).toHaveLength(1);
  expect(mockFields[0].value).toBe('');
  expect(mockButtons.find((b) => b.children === 'Confirmar').disabled).toBe(
    true,
  );
  renderPreview(6, true);
  expect(mockButtons.find((b) => b.children === 'Confirmar').disabled).toBe(
    true,
  );
  expect(
    mockButtons.find((b) => b.children === 'Atualizar prévia'),
  ).toBeDefined();
});
