import { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  TextField,
  Typography,
  MenuItem,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircle from '@mui/icons-material/CheckCircle';
import CalculateOutlined from '@mui/icons-material/CalculateOutlined';
import Close from '@mui/icons-material/Close';
import { api } from 'core/services/apiClient';
import { SModalButtons } from 'components/molecules/SModal';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { HEAT_CLOTHING } from 'core/utils/heat-assessment';
import { heatPolicyModes, type HeatPolicy } from 'core/utils/heat-pgr-policy';
import {
  initialScenario,
  policyLabels,
  rates,
  simulateHeat,
  type Scenario,
} from './heat-simulation';
import { heatComparison } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-comparison';
import { unit } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatResultTable';

type Props = {
  companyId: string;
  proposal?: HeatPolicy['mode'];
  toolbar?: boolean;
};
export function HeatSimulator(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SActionButton
        type="button"
        appearance={props.toolbar ? 'command' : 'glass'}
        startIcon={<CalculateOutlined />}
        onClick={() => setOpen(true)}
      >
        Simular critérios de calor
      </SActionButton>
      {open && (
        <Simulation
          key={props.companyId}
          {...props}
          close={() => setOpen(false)}
        />
      )}
    </>
  );
}
function Simulation({
  companyId,
  proposal,
  close,
}: Props & { close: () => void }) {
  const [policy, setPolicy] = useState<HeatPolicy>();
  const [error, setError] = useState(false);
  const [s, set] = useState<Scenario>(() => initialScenario(proposal ?? 'NR9'));
  useEffect(() => {
    let active = true;
    api
      .get<HeatPolicy>('company/' + companyId + '/heat-policy')
      .then(({ data }) => {
        if (!active) return;
        if (
          !heatPolicyModes.includes(data.mode) ||
          !Number.isSafeInteger(data.revision) ||
          data.revision < 0
        )
          throw Error();
        set(initialScenario(proposal ?? data.mode));
        setPolicy({ mode: data.mode, revision: data.revision });
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [companyId, proposal]);
  const sim = policy && simulateHeat(s, policy);
  const select = (
    key: Exclude<keyof Scenario, 'hood' | 'raw' | 'u'>,
    label: string,
    options: Record<string, string>,
  ) => (
    <TextField
      select
      size="small"
      label={label}
      value={s[key]}
      onChange={(e) => set({ ...s, [key]: e.target.value })}
    >
      {Object.entries(options).map(([value, text]) => (
        <MenuItem key={value} value={value}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
  const numeric = (key: 'raw' | 'u', label: string) => (
    <TextField
      label={label}
      size="small"
      inputProps={{ inputMode: 'decimal', maxLength: 12 }}
      value={s[key]}
      onChange={(e) => set({ ...s, [key]: e.target.value })}
    />
  );
  const comparison = sim && heatComparison(sim.result);
  return (
    <Dialog
      open
      fullWidth
      maxWidth="md"
      onClose={close}
      aria-labelledby="heat-sim-title"
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.stopPropagation();
      }}
    >
      <DialogTitle
        id="heat-sim-title"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: 'text.primary',
        }}
      >
        Simular critérios de calor
        <IconButton aria-label="Fechar simulador" onClick={close}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{
          color: 'text.primary',
          '& .MuiTypography-root:not(.Mui-disabled)': { color: 'text.primary' },
        }}
      >
        <Typography variant="body2">
          Cenário fictício de 60 minutos. A simulação não altera a política da
          empresa, as fichas ou o inventário.
        </Typography>
        {error ? (
          <Alert severity="error">
            Não foi possível consultar a política da empresa. Reabra o
            simulador.
          </Alert>
        ) : !policy ? (
          'Consultando política…'
        ) : (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2,minmax(0,1fr))',
                },
                gap: '16px',
                my: '20px',
              }}
            >
              <Box
                sx={{
                  gridColumn: '1/-1',
                  '& .MuiTextField-root': { width: '100%' },
                }}
              >
                {select('mode', 'Política simulada', policyLabels)}
              </Box>
              {numeric('raw', 'IBUTG sem ajuste (°C)')}
              {select(
                'watts',
                'Taxa metabólica',
                Object.fromEntries(rates.map((w) => [w, w + ' W'])),
              )}
              {select('routine', 'Atividade', {
                DAILY: 'Rotineira',
                NON_ROUTINE: 'Não rotineira',
                UNKNOWN: 'Não definida',
              })}
              {select('acclimatization', 'Aclimatização', {
                YES: 'Aclimatizado',
                NO: 'Não aclimatizado',
                UNKNOWN: 'Não definida',
              })}
              {select('environment', 'Ambiente', {
                CLOSED: 'Fechado',
                OPEN: 'A céu aberto',
                UNKNOWN: 'Não definido',
              })}
              {select('artificialSource', 'Fonte artificial de calor', {
                YES: 'Presente',
                NO: 'Ausente',
                UNKNOWN: 'Não definida',
              })}
              {select(
                'clothing',
                'Vestimenta',
                Object.fromEntries(HEAT_CLOTHING.map((c) => [c.id, c.label])),
              )}
              {numeric('u', 'Incerteza expandida (± °C) · opcional')}
              <FormControlLabel
                control={
                  <Checkbox
                    icon={<RadioButtonUnchecked />}
                    checkedIcon={<CheckCircle />}
                    checked={s.hood}
                    onChange={(e) => set({ ...s, hood: e.target.checked })}
                  />
                }
                label="Uso de capuz"
              />
            </Box>
            {sim && comparison ? (
              <Box aria-live="polite">
                {sim.trial.interrupted && (
                  <Alert severity="error">
                    <strong>Interromper atividades</strong> · Valor teto
                    ultrapassado, independentemente da média.
                  </Alert>
                )}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: '12px',
                  }}
                >
                  {(
                    [
                      ['Política vigente', sim.current],
                      ['Política simulada', sim.trial],
                    ] as const
                  ).map(([title, d]) => (
                    <Box
                      key={title}
                      sx={{
                        bgcolor: 'action.hover',
                        borderRadius: 2,
                        p: '14px',
                      }}
                    >
                      <strong>{title}</strong>
                      <Typography variant="body2">
                        {policyLabels[d.mode]}
                      </Typography>
                      <Box sx={{ fontWeight: 700, my: 2 }}>
                        <Box component="span" sx={{ color: 'primary.main' }}>
                          {d.selected?.source ?? 'Seleção pendente'}
                        </Box>
                        {' · '}
                        <Box
                          component="span"
                          sx={{
                            color: d.interrupted
                              ? 'error.main'
                              : 'text.primary',
                          }}
                        >
                          {d.interrupted
                            ? d.risk.label
                            : (d.selected
                                ? 'Risco '
                                : 'Referência disponível · ') +
                              d.risk.label.toLocaleLowerCase('pt-BR')}
                        </Box>
                      </Box>
                      <Typography variant="body2">
                        {d.reason} {d.excluded.join(' ')}
                      </Typography>
                      <Typography variant="body2">{d.risk.reason}</Typography>
                    </Box>
                  ))}
                </Box>
                <Box sx={{ overflowX: 'auto', my: '16px' }}>
                  <Box
                    component="table"
                    aria-label="Comparação dos três critérios"
                    sx={{
                      width: '100%',
                      minWidth: 480,
                      borderCollapse: 'collapse',
                      typography: 'body2',
                      fontVariantNumeric: 'tabular-nums',
                      '& th,& td': {
                        p: '8px',
                        textAlign: 'right',
                        color: 'text.primary',
                        borderBottom: 1,
                        borderColor: 'divider',
                      },
                      '& th:first-child': { textAlign: 'left' },
                      '& tr[data-min=true] th': { color: 'primary.main' },
                    }}
                  >
                    <thead>
                      <tr>
                        <th>Critério</th>
                        <th>Ajuste</th>
                        <th>IBUTG</th>
                        <th>Limite</th>
                        <th>Margem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.criteria.map((c) => (
                        <tr
                          key={c.name}
                          data-min={comparison.names.includes(c.name)}
                        >
                          <th scope="row">{c.name}</th>
                          {c.reason ? (
                            <td colSpan={4}>
                              {c.reason.startsWith('Ver pendências')
                                ? 'Confira o ambiente, a fonte e a atividade.'
                                : c.reason}
                            </td>
                          ) : (
                            [c.adjustment, c.value, c.limit, c.margin].map(
                              (v, i) => <td key={i}>{unit(v, '°C')}</td>,
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </Box>
                </Box>
                <Typography variant="body2">
                  {comparison.min == null
                    ? 'Comparação insuficiente'
                    : (comparison.names.length > 1
                        ? 'Empate na menor margem'
                        : 'Menor margem') +
                      ' entre os critérios comparáveis · ' +
                      comparison.names.join(' e ')}
                  . Margem = limite − IBUTG considerado.
                </Typography>
                <details>
                  <summary style={{ cursor: 'pointer' }}>Faixas preventivas do SimpleSST</summary>
                  <Typography variant="body2">
                    Sem aclimatização, margem acima de 2 °C indica risco muito baixo, acima de 1 até 2 °C, baixo, e acima de 0,5 até 1 °C, moderado.
                  </Typography>
                  <Typography variant="body2">
                    Com aclimatização, o risco é muito baixo até o nível de ação, baixo acima dele até o limite inferior da região de incerteza da NHO 06, inclusive, e moderado ao superar essa fronteira, salvo se outra regra elevar o risco.
                  </Typography>
                  <Typography variant="body2">
                    Em ambos os casos, prevalece a faixa mais grave. Se o intervalo de medição alcançar o limite, o risco é no mínimo moderado.
                    Margem de 0 a 0,5 °C indica risco alto. Acima do limite, muito alto. Ultrapassar o valor teto exige interromper as atividades.
                  </Typography>
                </details>
              </Box>
            ) : (
              <Alert severity="warning">
                Informe um IBUTG numérico e, se preenchida, uma incerteza
                positiva.
              </Alert>
            )}
          </>
        )}
      </DialogContent>
      <Box sx={{ px: '24px', pb: '16px' }}>
        <SModalButtons
          onClose={close}
          buttons={[
            {
              text: 'Restaurar valores iniciais',
              appearance: 'glass',
              disabled: !policy,
              onClick: () => set(initialScenario(proposal ?? policy!.mode)),
            },
            { text: 'Fechar', appearance: 'glass', onClick: close },
          ]}
        />
      </Box>
    </Dialog>
  );
}
