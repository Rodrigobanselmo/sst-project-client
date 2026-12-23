jest.mock('core/services/apiClient', () => ({
  api: { post: jest.fn(async () => ({ data: { updated: 2 } })) },
}));
jest.mock('components/molecules/SAuthShow', () => ({
  useAuthShow: jest.fn(() => ({ isMasterAdmin: true })),
}));
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: jest.fn(async () => {}) }),
}));
jest.mock('react-query', () => ({ useQuery: () => ({}) }));
jest.mock('./exam-risk-inline-parameter.util', () => ({
  inlineParameterLabels: { validityInMonths: 'Periodicidade (meses)' },
  inlineParameterFields: { validityInMonths: ['validityInMonths'] },
}));
jest.mock('components/molecules/SModal', () => ({
  SModalButtons: ({ children }: any) => children,
}));
jest.mock('@v2/components/atoms/SActionButton/SActionButton', () => ({
  SActionButton: (props: any) => {
    mockButtons.push(props);
    return require('react').createElement('button', null, props.children);
  },
}));
jest.mock(
  '@mui/material',
  () =>
    new Proxy(
      {},
      {
        get: (_, key) =>
          key === '__esModule'
            ? true
            : (props: any) =>
                key === 'Dialog' && !props.open
                  ? null
                  : require('react').createElement('div', null, props.children),
      },
    ),
);
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ExamRiskLibraryBulkSelection,
  ExamRiskLibraryBulkCheckbox,
} from './ExamRiskLibraryBulkSelection';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { api } from 'core/services/apiClient';
let mockButtons: any[] = [];
const exams = ['one', 'two'].map((id) => ({
  examId: 69,
  examName: id,
  config: { isPeriodic: true, validityInMonths: 12 },
  recommendationSource: {
    ruleId: 'rule',
    ruleExamId: id,
    ruleUpdatedAt: '2026-12-22T00:00:00.000Z',
    itemUpdatedAt: '2026-12-22T00:00:00.000Z',
  },
})) as any;
beforeEach(() => {
  jest.clearAllMocks();
  mockButtons = [];
  (useAuthShow as jest.Mock).mockReturnValue({ isMasterAdmin: true });
});
function render(
  selected: string[] = [],
  open = false,
  value = '',
  companySelection?: any,
) {
  const spy = jest.spyOn(React, 'useState');
  for (const v of [selected, open, false, 'validityInMonths', value, '', ''])
    spy.mockImplementationOnce(() => [v, jest.fn()] as any);
  const onSaved = jest.fn(async () => {});
  try {
    return {
      html: renderToStaticMarkup(
        React.createElement(
          ExamRiskLibraryBulkSelection,
          { exams, onSaved, companySelection },
          React.createElement(ExamRiskLibraryBulkCheckbox, { exam: exams[0] }),
        ),
      ),
      onSaved,
    };
  } finally {
    spy.mockRestore();
  }
}
it('exposes library batch actions only to MASTER', () => {
  expect(render().html).toContain('Selecionar da Biblioteca');
  (useAuthShow as jest.Mock).mockReturnValue({ isMasterAdmin: false });
  expect(render().html).not.toContain('Selecionar da Biblioteca');
});
it('requires selection and an explicit value', () => {
  render([], true);
  expect(
    mockButtons.find((b) => b.children === 'Salvar na Biblioteca').disabled,
  ).toBe(true);
  expect(api.post).not.toHaveBeenCalled();
});
it('submits one batch containing only chosen library identities and the requested parameter', async () => {
  const { onSaved } = render(['one', 'two'], true, '6');
  await mockButtons
    .find((b) => b.children === 'Salvar na Biblioteca')
    .onClick();
  // The click intentionally returns void; allow its awaited API/cache chain to finish.
  await new Promise((resolve) => setImmediate(resolve));
  expect(api.post).toHaveBeenCalledTimes(1);
  const [url, payload] = (api.post as jest.Mock).mock.calls[0];
  expect(url).toBe('/v2/master/exam-risk-rules/bulk-item-parameters');
  expect(payload.items.map((i: any) => i.ruleExamId)).toEqual(['one', 'two']);
  expect(
    payload.items.every(
      (i: any) =>
        JSON.stringify(i.patch) === '{"validityInMonths":6}' &&
        !('companyId' in i),
    ),
  ).toBe(true);
  expect(onSaved).toHaveBeenCalledTimes(1);
});

it('locks company selection while Library items are selected', () => {
  const company = {
    count: 0,
    available: 2,
    pending: false,
    selectAll: jest.fn(),
    clear: jest.fn(),
    edit: jest.fn(),
  };
  render(['one'], false, '', company);
  expect(
    mockButtons.find((b) => b.children === 'Selecionar da empresa').disabled,
  ).toBe(true);
  expect(
    mockButtons.find((b) => b.children === 'Editar em lote').disabled,
  ).toBe(false);
});
it('locks Library selection and routes shared edit/clear to the company', () => {
  const company = {
    count: 1,
    available: 2,
    pending: false,
    selectAll: jest.fn(),
    clear: jest.fn(),
    edit: jest.fn(),
  };
  render([], false, '', company);
  expect(
    mockButtons.find((b) => b.children === 'Selecionar da Biblioteca').disabled,
  ).toBe(true);
  mockButtons.find((b) => b.children === 'Editar em lote').onClick();
  expect(company.edit).toHaveBeenCalledTimes(1);
  mockButtons.find((b) => b.children === 'Limpar seleção').onClick();
  expect(company.clear).toHaveBeenCalledTimes(1);
  expect(api.post).not.toHaveBeenCalled();
});
it('disables the shared actions and opposite selectors during a company save', () => {
  const company = {
    count: 1,
    available: 2,
    pending: true,
    selectAll: jest.fn(),
    clear: jest.fn(),
    edit: jest.fn(),
  };
  render([], false, '', company);
  for (const label of [
    'Selecionar da Biblioteca',
    'Selecionar da empresa',
    'Editar em lote',
    'Limpar seleção',
  ])
    expect(mockButtons.find((b) => b.children === label).disabled).toBe(true);
});
