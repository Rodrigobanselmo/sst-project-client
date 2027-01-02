import { Explain } from './HeatExplanation';
import React from 'react';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import WarningAmber from '@mui/icons-material/WarningAmber';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { HeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { procedureSummary } from './heat-procedure';

const nho = '/biblioteca/fundacentro-nho-06-2025.pdf';
function ProcedureBasis() {
  return (
    <Explain title="Por que confirmar a estabilização e a representatividade?">
      <Typography variant="body2">
        <strong>Estabilização.</strong> Depois de posicionar o conjunto e
        observar a aproximação da estabilidade, confira as temperaturas a cada
        minuto. A{' '}
        <a href={nho + '#page=33'} target="_blank" rel="noopener noreferrer">
          NHO 06 (2025), p. 32
        </a>{' '}
        estabelece pelo menos cinco leituras consecutivas com amplitude de até
        0,4 °C para cada sensor. Use as médias do trecho estabilizado.
      </Typography>
      <Typography variant="body2">
        <strong>Variações térmicas significativas.</strong> Se for adotada a
        amostragem, confira pelo menos 20 medições consecutivas em intervalos
        fixos na hora mais desfavorável. Grandes oscilações podem exigir mais
        medições. Confira a média e o maior IBUTG pontual conforme a{' '}
        <a href={nho + '#page=33'} target="_blank" rel="noopener noreferrer">
          NHO 06, p. 32
        </a>{' '}
        e a{' '}
        <a href={nho + '#page=34'} target="_blank" rel="noopener noreferrer">
          continuação na p. 33
        </a>
        .
      </Typography>
      <Typography variant="body2">
        <strong>Mesmo período crítico.</strong> Somar 60 minutos verifica a
        duração. Confira se as condições térmicas e as atividades representam a
        mesma hora consecutiva de maior sobrecarga. Consulte a{' '}
        <a href={nho + '#page=18'} target="_blank" rel="noopener noreferrer">
          NHO 06, p. 17
        </a>{' '}
        e a{' '}
        <a
          href="/biblioteca/nr15-texto-oficial-2025.pdf#page=5"
          target="_blank"
          rel="noopener noreferrer"
        >
          NR-15, Anexo 3, itens 2.4 e 2.4.1
        </a>
        .
      </Typography>
      <Typography variant="body2">
        <strong>Responsabilidade do avaliador.</strong> O sistema confere dados
        e consistência. Cabe ao profissional verificar o posicionamento, a
        adequação do equipamento e a correspondência com o trabalho observado.
        As confirmações não eliminam alertas. Alterações que afetem o
        procedimento ou o período exigem nova confirmação do item
        correspondente.
      </Typography>
    </Explain>
  );
}
export function HeatProcedurePanel({
  assessment: a,
  result,
  collection,
  route,
  locate,
  check,
}: {
  assessment: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
  collection?: string;
  route?: number;
  locate: (field: string) => void;
  check: (
    field: 'stabilized' | 'representative',
    label: string,
  ) => React.ReactNode;
}) {
  const { rows, heading } = procedureSummary(a, result, collection);
  const statements = [
    [
      'stabilized',
      'Procedimento de medição',
      'Conferi as leituras e os procedimentos de medição de cada situação térmica, incluindo a estabilização dos sensores ou a estratégia de amostragem para variações térmicas, conforme aplicável.',
    ],
    [
      'representative',
      'Representatividade dos 60 minutos',
      'Confirmo que o IBUTG médio e a taxa metabólica média representam os mesmos 60 minutos consecutivos mais críticos da exposição avaliada.',
    ],
  ] as const;
  return (
    <Stack spacing={6} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      {!route && (
        <Typography
          data-heat-target={0}
          variant="body1"
          fontWeight={700}
          role="status"
        >
          {heading}
        </Typography>
      )}
      {(!route || route === 1) && (
        <Stack data-heat-target={1} spacing={2}>
          <Typography component="h3" variant="body2">
            Verificações automáticas
          </Typography>
          {rows.map((row) => (
            <ButtonBase
              key={row.field}
              type="button"
              title={'Conferir ' + row.label}
              onClick={() => locate(row.field)}
              sx={{
                display: 'grid',
                color: 'text.primary',
                minHeight: 40,
                borderBottom: 1,
                borderColor: 'divider',
                gridTemplateColumns: {
                  xs: '20px minmax(0,1fr) 18px',
                  md: '20px minmax(165px, 35%) minmax(0,1fr) 18px',
                },
                columnGap: 2,
                py: 2,
                px: 1,
                textAlign: 'left',
                borderRadius: 1,
                '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
                '&:focus-visible': { outline: '2px solid currentColor' },
              }}
            >
              {row.informational ? (
                <InfoOutlined color="action" sx={{ fontSize: 18 }} />
              ) : row.alert ? (
                <WarningAmber color="warning" sx={{ fontSize: 18 }} />
              ) : (
                <CheckCircleOutline color="success" sx={{ fontSize: 18 }} />
              )}
              <Typography component="span" variant="body2">
                <strong>{row.label}</strong>
              </Typography>
              <Box component="span" sx={{ gridColumn: { xs: 2, md: 3 } }}>
                {row.details.map((line, i) => (
                  <Typography
                    key={i}
                    component="span"
                    variant="body2"
                    display="block"
                  >
                    {row.alert && i === 0 && <strong>Atenção · </strong>}
                    {line}
                  </Typography>
                ))}
              </Box>
              <ChevronRight
                sx={{ gridColumn: '-2', gridRow: '1', fontSize: 18 }}
              />
            </ButtonBase>
          ))}
        </Stack>
      )}
      {statements.map(
        ([field, title, label], i) =>
          (!route || route === i + 2) && (
            <Stack key={field} data-heat-target={i + 2} spacing={2}>
              <Typography component="h3" variant="body2">
                {title}
              </Typography>
              <Typography
                variant="body2"
                aria-live="polite"
                sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
              >
                {a[field] ? (
                  <CheckCircleOutline color="success" sx={{ fontSize: 18 }} />
                ) : (
                  <WarningAmber color="warning" sx={{ fontSize: 18 }} />
                )}
                <strong>
                  {a[field] ? 'Confirmado' : 'Aguardando confirmação'}
                </strong>
              </Typography>
              {check(field, label)}
            </Stack>
          ),
      )}
      <ProcedureBasis />
    </Stack>
  );
}
