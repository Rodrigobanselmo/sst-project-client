import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Nr15QuantitativeWizard } from './Nr15QuantitativeWizard';
let mockAnnex = '1';
jest.mock('next/router', () => ({ useRouter: () => ({ query: {} }) }));
jest.mock('core/hooks/useGetCompanyId', () => ({
  useGetCompanyId: () => ({ companyId: 'company' }),
}));
jest.mock('core/utils/use-nr15-activity-preview', () => ({
  useNr15ActivityPreview: () => ({
    data: {
      context: 'context',
      pending: mockAnnex === '2',
      presentation: {
        headline:
          mockAnnex === '2'
            ? 'Conclusão de insalubridade pendente de avaliação'
            : 'Resultado quantitativo preservado',
      },
    },
    isFetching: false,
    isError: false,
  }),
}));
jest.mock('components/molecules/SModal', () => ({
  SModalPaper: ({ children }: any) => children,
  SModalHeader: ({ title }: any) => title,
  SModalButtons: ({ buttons }: any) =>
    JSON.stringify(
      buttons.map((b: any) => ({
        text: b.text,
        disabled: b.disabled,
        appearance: b.appearance,
      })),
    ),
}));
jest.mock('./BenzeneActivityWizard', () => ({
  ScenarioEvidence: ({ data }: any) =>
    data.occupationalRiskData.generateSources[0].name,
}));
jest.mock(
  '@v2/features/sst-operational/PhysicalInsalubridadeConclusion',
  () => ({
    PhysicalInsalubridadeConclusion: ({ result }: any) => result.headline,
  }),
);
it.each(['1', '2', '3', '5'])(
  'opens annex %s without editable activity or equivalent operation',
  (annex) => {
    mockAnnex = annex;
    const value = {
      realActivity: 'Complemento anterior preservado',
      activities: [],
    };
    const props: any = {
      data: {
        risk: { type: 'FIS', appendix: annex, name: 'Agente' },
        occupationalRiskData: {
          generateSources: [{ name: 'Fonte existente' }],
        },
      },
      watch: () => value,
      setValue: jest.fn(),
      loading: false,
    };
    const snapshot = JSON.stringify(value);
    const html = renderToStaticMarkup(
      React.createElement(Nr15QuantitativeWizard, props),
    );
    expect(html).toContain('Fonte existente');
    expect(html).toContain('Complemento anterior preservado');
    expect(html).not.toContain('Descrever atividade');
    expect(html).not.toContain('Selecionar hipótese');
    expect(html).not.toContain('<textarea');
    expect(html).not.toContain('Etapa 4');
    expect(props.setValue).not.toHaveBeenCalled();
    expect(JSON.stringify(value)).toBe(snapshot);
  },
);
it('keeps the specific impact evaluation pending in the quantitative preview', () => {
  mockAnnex = '2';
  const props: any = {
    data: {
      risk: { type: 'FIS', appendix: '2', name: 'Ruído de impacto' },
      occupationalRiskData: {},
    },
    watch: () => ({}),
    setValue: jest.fn(),
    loading: false,
  };
  jest
    .spyOn(React, 'useState')
    .mockImplementationOnce(() => [1, jest.fn()] as any);
  try {
    expect(
      renderToStaticMarkup(React.createElement(Nr15QuantitativeWizard, props)),
    ).toContain('Conclusão de insalubridade pendente de avaliação');
  } finally {
    jest.restoreAllMocks();
  }
  expect(props.setValue).not.toHaveBeenCalled();
});
