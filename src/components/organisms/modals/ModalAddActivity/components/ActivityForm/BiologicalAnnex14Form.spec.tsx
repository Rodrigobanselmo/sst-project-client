import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { BiologicalAnnex14Form } from './BiologicalAnnex14Form';
import catalogue from 'core/utils/biological-legacy-catalogue.spec.fixture.json';
import { biologicalLegacyActivityDraft } from 'core/utils/biological-legacy-activities';

const expected: Record<string, string> = {
  NR15_14_01:
    'Há contato efetivo com pacientes em isolamento por doenças infectocontagiosas ou objetos de seu uso não esterilizados?',
  NR15_14_02: 'Os materiais provêm de animais infectados?',
  NR15_14_03: 'O trabalho ocorre em galeria ou tanque de esgoto?',
  NR15_14_04: 'Atividade examinada',
  NR15_14_05: 'Há contato com pacientes ou objetos não esterilizados?',
  NR15_14_06: 'Atua no atendimento ou tratamento de animais?',
  NR15_14_07:
    'Os animais são destinados ao preparo de soro, vacinas ou outros produtos?',
  NR15_14_08:
    'Atua como pessoal técnico em análises clínicas ou histopatologia?',
  NR15_14_09:
    'Atua como pessoal técnico em autópsia, anatomia ou histoanatomopatologia?',
  NR15_14_10: 'Realiza exumação de corpos?',
  NR15_14_11: 'Atua em estábulos ou cavalariças?',
  NR15_14_12: 'Manuseia resíduos de animais deteriorados?',
};
for (const risk of catalogue) {
  test(`${risk.name}: renders its own questions with unanswered facts after legacy recovery`, () => {
    const a = risk.activities[0];
    const draft = biologicalLegacyActivityDraft(risk, {
      activities: [
        {
          activityType: a.activityType,
          description: `Insalubre em Grau ${risk.grauInsalubridade === 'MAX' ? 'Máximo' : 'Médio'} — ${a.description}`,
          subActivity: a.subActivities[0].description,
        },
      ],
      exposure: 'HP',
    });
    const values: Record<string, any> = {
      activities: draft.activities,
      biologicalConditions: draft.conditions,
      biologicalExposure: 'HP',
    };
    const client = new QueryClient();
    let changes = 0;
    const html = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <ThemeProvider theme={createTheme()}>
          <BiologicalAnnex14Form
            {...({
              data: { risk, epis: [] },
              watch: (key: string) => values[key],
              setValue: () => {
                changes++;
              },
            } as any)}
          />
        </ThemeProvider>
      </QueryClientProvider>,
    );
    client.clear();
    assert(html.includes(expected[a.normativeCode]));
    assert(html.includes('Avaliação de eliminação ou neutralização'));
    assert(html.includes('Habitualidade da exposição'));
    assert(!html.includes('Selecione acima a hipótese'));
    assert(!html.includes('Contrato de avaliação inválido'));
    assert(!html.includes('value="YES"'));
    assert(!html.includes('value="ESTABLISHED"'));
    assert.equal(changes, 0);
    assert(
      draft.conditions.operations.every((o: any) =>
        Object.keys(o).every((key) => ['code', 'routine'].includes(key)),
      ),
    );
  });
}

test('saved sanitary branch retains its own questions without borrowing urban or clinical answers', () => {
  const risk = catalogue.find(
    (f) => f.activities[0].normativeCode === 'NR15_14_04',
  )!;
  const a = risk.activities[0];
  const values: Record<string, any> = {
    activities: [
      { activityType: a.activityType, normativeCode: a.normativeCode },
    ],
    biologicalConditions: {
      version: 2,
      operations: [
        { code: a.normativeCode, kind: 'SANITARY', routine: 'CONTINUOUS' },
      ],
    },
    biologicalExposure: 'HP',
  };
  const client = new QueryClient();
  const html = renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={createTheme()}>
        <BiologicalAnnex14Form
          {...({
            data: { risk, epis: [] },
            watch: (key: string) => values[key],
            setValue: () => assert.fail('render must not complete answers'),
          } as any)}
        />
      </ThemeProvider>
    </QueryClientProvider>,
  );
  client.clear();
  for (const question of [
    'Há contato com instalações ou resíduos dos sanitários?',
    'Realiza a higienização dos sanitários?',
    'Coleta os respectivos resíduos?',
    'Sanitários de uso público ou coletivo?',
    'Grande circulação caracterizada na avaliação?',
  ])
    assert(html.includes(question));
  assert(!html.includes('Realiza coleta ou industrialização de lixo urbano?'));
  assert(!html.includes('value="YES"'));
});
