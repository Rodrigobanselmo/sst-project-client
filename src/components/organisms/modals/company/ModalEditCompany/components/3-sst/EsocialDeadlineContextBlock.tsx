import { CalendarManager } from './CalendarManager';
import React, { useEffect, useImperativeHandle, useState } from 'react';
import { Alert, Box, MenuItem, TextField, Typography } from '@mui/material';
import { api } from 'core/services/apiClient';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

export type SaveDeadlineContext = () => Promise<void>;
const families = ['S-2210', 'S-2220', 'S-2221', 'S-2240'] as const;
const labels = {
  'S-2210': 'CAT',
  'S-2220': 'ASO',
  'S-2221': 'Toxicológico de motorista',
  'S-2240': 'Condições ambientais',
};
type Context = {
  group: number;
  catCalendarId: string | null;
  obligations: Record<string, string>;
};
type View = {
  revision: number;
  context: Context | null;
  valid: boolean;
  calendars: {
    id: string;
    label: string;
    version: string;
    coverageFrom: string;
    coverageThrough: string;
  }[];
};
const empty = (): Context => ({
  group: 0,
  catCalendarId: null,
  obligations: Object.fromEntries(
    families.map((family) => [family, 'UNKNOWN']),
  ),
});
export function EsocialDeadlineContextBlock({
  companyId,
  saveRef,
  draftRef,
}: {
  companyId?: string;
  saveRef: React.Ref<SaveDeadlineContext>;
  draftRef: React.MutableRefObject<{
    companyId: string;
    revision: number;
    context: Context;
  } | null>;
}) {
  const [managingCalendars, setManagingCalendars] = useState(false);
  const [view, setView] = useState<View>();
  const [draft, setDraft] = useState<Context>(empty);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadedCompany, setLoadedCompany] = useState<string>();
  const url = `/company/${companyId}/esocial-deadline-context`;
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.get<View>(url);
      setView(result.data);
      setDraft(result.data.context || empty());
      setDirty(false);
      draftRef.current = null;
      setLoadedCompany(companyId);
    } catch {
      setError(
        'Não foi possível consultar o contexto eSocial. Tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    let active = true;
    setView(undefined);
    setDirty(false);
    setLoadedCompany(undefined);
    setError('');
    if (!companyId) return;
    setLoading(true);
    api
      .get<View>(url)
      .then(({ data }) => {
        if (active) {
          const pending =
            draftRef.current?.companyId === companyId ? draftRef.current : null;
          setView(pending ? { ...data, revision: pending.revision } : data);
          setDraft(pending?.context || data.context || empty());
          setDirty(!!pending);
          setLoadedCompany(companyId);
        }
      })
      .catch(() => {
        if (active)
          setError(
            'Não foi possível consultar o contexto eSocial. Tente novamente.',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [companyId, url, draftRef]);
  useImperativeHandle(saveRef, () => async () => {
    if (!dirty) return;
    if (!view || loadedCompany !== companyId || !draft.group) {
      setError('Selecione o grupo histórico antes de salvar.');
      throw new Error('Contexto incompleto');
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.put<View>(url, {
        revision: view.revision,
        context: draft,
      });
      setView(data);
      setDraft(data.context || empty());
      setDirty(false);
      draftRef.current = null;
    } catch (err: any) {
      setError(
        err?.response?.status === 409
          ? 'Outra pessoa alterou o contexto. Recarregue e confira antes de salvar.'
          : 'Não foi possível salvar o contexto eSocial. Confira os campos e tente novamente.',
      );
      throw err;
    } finally {
      setLoading(false);
    }
  });
  if (!companyId)
    return (
      <Alert severity="info">
        Salve a empresa para definir o contexto eSocial nesta seção.
      </Alert>
    );
  const change = (patch: Partial<Context>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (companyId && view)
      draftRef.current = { companyId, revision: view.revision, context: next };
    setDirty(true);
  };
  const calendar = view?.calendars.find(
    (item) => item.id === draft.catCalendarId,
  );
  return (
    <Box sx={{ mt: 10, display: 'grid', gap: 8 }}>
      <Typography sx={{ fontWeight: 400, color: 'text.main' }}>
        Contexto para conferência dos eventos
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Defina uma vez. As preparações e consultas dos eventos reutilizam este
        contexto. Não autoriza nem habilita a transmissão.
      </Typography>
      <SActionButton
        disabled={!view || loading}
        onClick={() => setManagingCalendars(true)}
      >
        Gerenciar calendários municipais
      </SActionButton>
      {managingCalendars && (
        <CalendarManager
          companyId={companyId}
          onClose={() => setManagingCalendars(false)}
          onPublished={async () => {
            const { data } = await api.get<View>(url);
            setView((current) =>
              current ? { ...current, calendars: data.calendars } : data,
            );
          }}
        />
      )}
      {error && (
        <Alert
          severity="error"
          action={
            <SActionButton
              size="small"
              onClick={() => void load()}
              disabled={loading}
            >
              Recarregar
            </SActionButton>
          }
        >
          {error}
        </Alert>
      )}
      {view && !view.valid && (
        <Alert severity="warning">
          O contexto salvo precisa ser revisado antes do cálculo dos prazos.
        </Alert>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 8,
        }}
      >
        <TextField
          select
          fullWidth
          label="Grupo histórico do eSocial"
          value={draft.group || ''}
          disabled={!view || loading}
          onChange={(event) => change({ group: Number(event.target.value) })}
          helperText="Define o início histórico de SST; não é a classificação tributária do S-1000."
        >
          <MenuItem value="">Não definido</MenuItem>
          <MenuItem value={1}>Grupo 1 — início em 13/10/2021</MenuItem>
          <MenuItem value={2}>Grupo 2 — início em 10/01/2022</MenuItem>
          <MenuItem value={3}>Grupo 3 — início em 10/01/2022</MenuItem>
          <MenuItem value={23}>Grupos 2/3 — início em 10/01/2022</MenuItem>
          <MenuItem value={4}>Grupo 4 — início em 01/01/2023</MenuItem>
        </TextField>
        <TextField
          select
          fullWidth
          label="Calendário local da CAT"
          value={draft.catCalendarId || ''}
          disabled={!view || loading}
          onChange={(event) =>
            change({ catCalendarId: event.target.value || null })
          }
          helperText={
            calendar
              ? `Cobertura revisada: ${calendar.coverageFrom.split('-').reverse().join('/')} a ${calendar.coverageThrough.split('-').reverse().join('/')}.`
              : 'Sem calendário local revisado, o prazo da CAT permanece para conferência.'
          }
        >
          <MenuItem value="">Aguardando calendário revisado</MenuItem>
          {view?.calendars.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.label} — {item.version} —{' '}
              {item.coverageFrom.split('-').reverse().join('/')} a{' '}
              {item.coverageThrough.split('-').reverse().join('/')}
            </MenuItem>
          ))}
        </TextField>
        {families.map((family) => (
          <TextField
            key={family}
            select
            fullWidth
            label={`${family} — ${labels[family]}`}
            value={draft.obligations[family]}
            disabled={!view || loading}
            onChange={(event) =>
              change({
                obligations: {
                  ...draft.obligations,
                  [family]: event.target.value,
                },
              })
            }
          >
            <MenuItem value="UNKNOWN">Aplicabilidade a conferir</MenuItem>
            <MenuItem value="REQUIRED">
              Obrigatório para os vínculos abrangidos
            </MenuItem>
            <MenuItem value="NOT_REQUIRED">Não aplicável à empresa</MenuItem>
          </TextField>
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary">
        Confirme a aplicabilidade conforme os vínculos e o regime
        previdenciário. CAT depende de ocorrência; exames e mudanças têm regras
        próprias. Situações históricas ou especiais podem exigir conferência
        adicional. Use Salvar no rodapé para gravar.
      </Typography>
    </Box>
  );
}
