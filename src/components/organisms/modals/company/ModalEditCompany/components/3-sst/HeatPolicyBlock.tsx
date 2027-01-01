import { v2QueryClient } from '@v2/services/query-client';
import { HeatSimulator } from '@v2/pages/companies/ho-monitoring/HeatSimulator';
import { policyLabels as labels } from '@v2/pages/companies/ho-monitoring/heat-simulation';
import React, { useEffect, useImperativeHandle, useState } from 'react';
import {
  Alert,
  Box,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material';
import { api } from 'core/services/apiClient';
import { queryClient } from 'core/services/queryClient';
type Mode = keyof typeof labels;
type View = {
  mode: Mode;
  revision: number;
  history: {
    impact?: { recalculated: number; changed: number; pending: number; unavailable: number };
    from: Mode;
    to: Mode;
    author: string;
    at: string;
    reason: string;
  }[];
};
export type SaveHeatPolicy = () => Promise<void>;
export function HeatPolicyBlock({
  companyId,
  saveRef,
}: {
  companyId: string;
  saveRef: React.Ref<SaveHeatPolicy>;
}) {
  const url = 'company/' + companyId + '/heat-policy';
  const [view, setView] = useState<View>();
  const [choice, setChoice] = useState<Mode>();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    api
      .get<View>(url)
      .then(({ data }) => {
        if (active) setView(data);
      })
      .catch(() => {
        if (active)
          setError(
            'Não foi possível consultar o critério de calor. Reabra o cadastro.',
          );
      });
    return () => {
      active = false;
    };
  }, [url]);
  const changed = !!choice && choice !== view?.mode;
  useImperativeHandle(saveRef, () => async () => {
    if (!changed || !view) return;
    if (busy) throw Error('Salvando');
    if (!reason.trim()) {
      setError('Justifique a mudança do critério de calor antes de salvar.');
      throw Error('Justificativa pendente');
    }
    setBusy(true);
    try {
      const { data } = await api.put<View>(url, {
        mode: choice,
        revision: view.revision,
        reason: reason.trim(),
      });
      setView(data);
      setChoice(undefined);
      setReason('');
      setError('');
      const predicate = (q: {queryKey: unknown}) => JSON.stringify(q.queryKey).includes(companyId);
      await Promise.all([
        queryClient.invalidateQueries({ predicate }, { cancelRefetch: true }),
        v2QueryClient.invalidateQueries({ predicate }),
      ]);
    } catch (e: any) {
      setError(
        e.response?.data?.message ||
          'Falha ao salvar o critério de calor. Reabra o cadastro.',
      );
      throw e;
    } finally {
      setBusy(false);
    }
  });
  const last = view?.history[view.history.length - 1];
  return (
    <Box sx={{ mb: 12, color: 'text.primary' }}>
      <Typography
        color="text.primary"
        component="h3"
        sx={{ fontWeight: 700, mb: 4 }}
      >
        Critério de avaliação para o PGR — calor
      </Typography>
      <Typography color="text.primary" variant="body2">
        A NR-9 é a referência mínima para todos os estabelecimentos da empresa.
        Em caso de empate com a NR-9, ela prevalece.
      </Typography>
      {view ? (
        <>
          <FormControl disabled={busy} fullWidth>
            <RadioGroup
              aria-label="Critério de calor para o PGR"
              value={choice ?? view.mode}
              onChange={(e) => {
                setChoice(e.target.value as Mode);
                setError('');
              }}
            >
              {Object.entries(labels).map(([value, label]) => (
                <FormControlLabel
                  key={value}
                  value={value}
                  control={<Radio />}
                  label={label}
                />
              ))}
            </RadioGroup>
          </FormControl>
          <HeatSimulator companyId={companyId} proposal={choice} />
          {changed && (
            <TextField
              required
              fullWidth
              multiline
              minRows={2}
              disabled={busy}
              inputProps={{ maxLength: 1000 }}
              label="Justificativa técnica da alteração"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError('');
              }}
            />
          )}
          <Typography color="text.primary" variant="body2" sx={{ my: 3 }}>
            Ao salvar, o sistema recalcula o risco de calor nos inventários de todos os
            estabelecimentos da empresa. Os próximos documentos usarão o novo critério.
            As fichas de campo e os documentos já emitidos permanecem inalterados.
          </Typography>
          {last ? (
            <>
              <Typography color="text.primary" variant="body2">
                Última alteração · {new Date(last.at).toLocaleString('pt-BR')} ·{' '}
                {last.author}
              </Typography>
              <Box
                component="details"
                sx={{
                  '& summary': {
                    cursor: 'pointer',
                    color: 'text.primary',
                    py: 2,
                  },
                }}
              >
                <summary>Consultar histórico de alterações</summary>
                {[...view.history].reverse().map((h, i) => (
                  <Box
                    key={view.revision - i}
                    sx={{
                      py: 3,
                      borderTop: 1,
                      borderColor: 'divider',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <Typography color="text.primary" variant="body2">
                      {new Date(h.at).toLocaleString('pt-BR')} · {h.author}
                    </Typography>
                    <Typography color="text.primary">
                      {labels[h.from]} → {labels[h.to]}
                    </Typography>
                    <Typography color="text.primary" variant="body2">
                      {h.reason}
                    </Typography>
                    {h.impact && (
                      <Typography variant="body2" color="text.primary">
                        Avaliações recalculadas · {h.impact.recalculated} · Mudanças de risco · {h.impact.changed}
                        {!!h.impact.pending && ` · Pendentes · ${h.impact.pending}`}
                        {!!h.impact.unavailable && ` · Sem dados suficientes para recálculo · ${h.impact.unavailable}`}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </>
          ) : (
            <Typography color="text.primary" variant="caption">
              Padrão da empresa · Sem alterações anteriores
            </Typography>
          )}
        </>
      ) : (
        !error && 'Consultando critério de calor…'
      )}
      {error && <Alert severity="error">{error}</Alert>}
    </Box>
  );
}
