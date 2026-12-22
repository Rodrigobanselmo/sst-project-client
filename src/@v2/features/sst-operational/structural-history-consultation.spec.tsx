import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { HistoryView } from './HistoryView';
import { StructuralArchivedButton } from './StructuralArchivedButton';
import { StructuralSourceActions } from './StructuralSourceActions';
const theme = createTheme({
  components: {
    MuiDialog: { defaultProps: { disablePortal: true, hideBackdrop: true } },
  },
});
function render(child: React.ReactNode, cache?: [unknown[], unknown]) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, cacheTime: Infinity, retry: false },
    },
  });
  if (cache) client.setQueryData(cache[0], cache[1]);
  const store = createStore(
    (state = { modal: { currentModal: [], pileModal: [] } }) => state,
  );
  const html = renderToStaticMarkup(
    <Provider store={store}>
      <QueryClientProvider client={client}>
        <ThemeProvider theme={theme}>{child}</ThemeProvider>
      </QueryClientProvider>
    </Provider>,
  );
  client.clear();
  return html;
}
const companyId = 'company',
  table = 'CompanyCharacterization',
  id = 'source';
test('top trigger follows the target company commercial service', () => {
  (globalThis as any).__sstStructuralFixtureServiceEnabled = false;
  const off = render(
    <StructuralSourceActions companyId={companyId} target={{ table, id }} />,
  );
  assert(off.includes('Histórico do cadastro — consulta'));
  assert(!off.includes('Histórico e revisão do cadastro — eSocial'));
  (globalThis as any).__sstStructuralFixtureServiceEnabled = true;
  assert(
    render(
      <StructuralSourceActions companyId={companyId} target={{ table, id }} />,
    ).includes('Histórico e revisão do cadastro — eSocial'),
  );
});
test('server scope denial keeps an enabled company in consultation mode', () => {
  (globalThis as any).__sstStructuralFixtureServiceEnabled = true;
  (globalThis as any).__sstDenyStructuralReview = true;
  try {
    const html = render(<StructuralSourceActions companyId={companyId} target={{ table, id }} />);
    assert(html.includes('Histórico do cadastro — consulta'));
    assert(!html.includes('Histórico e revisão do cadastro — eSocial'));
  } finally {
    (globalThis as any).__sstDenyStructuralReview = false;
  }
});
test('consultation keeps source periods but removes correction actions even for a configurator', () => {
  const cache: [unknown[], unknown] = [
    ['sst-source-history', companyId, table, id, 'default', ''],
    {
      periods: [
        {
          id: 'period',
          effectiveFrom: '2026-12-21',
          referenceSnapshot: { name: 'Cadastro ilustrativo' },
        },
      ],
      revisions: [
        { id: 'revision', number: 1, reason: 'Registro ilustrativo' },
      ],
    },
  ];
  const html = render(
    <HistoryView
      companyId={companyId}
      table={table}
      id={id}
      consultationOnly
      onClose={() => {}}
    />,
    cache,
  );
  assert(html.includes('Cadastro ilustrativo'));
  assert(html.includes('21/12/2026'));
  assert(!html.includes('Corrigir este período'));
  assert(
    render(
      <HistoryView
        companyId={companyId}
        table={table}
        id={id}
        onClose={() => {}}
      />,
      cache,
    ).includes('Corrigir este período'),
  );
});
test('read-only archived consultation keeps records without offering restoration', () => {
  const cache: [unknown[], unknown] = [
    ['sst-structural-archived', companyId, table, undefined, undefined],
    {
      items: [
        {
          id: 'archived',
          name: 'Cadastro encerrado ilustrativo',
          archivedOn: '2026-12-21',
        },
      ],
      nextCursor: null,
    },
  ];
  const html = render(
    <StructuralArchivedButton
      companyId={companyId}
      table={table}
      readOnly
      open
      hideTrigger
    />,
    cache,
  );
  assert(html.includes('Cadastro encerrado ilustrativo'));
  assert(!html.includes('Revisar restauração'));
  assert(
    render(
      <StructuralArchivedButton
        companyId={companyId}
        table={table}
        open
        hideTrigger
      />,
      cache,
    ).includes('Revisar restauração'),
  );
});
