import { useEffect, useState } from 'react';
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { InventoryAlignmentControls } from '@v2/pages/companies/risk-inventory/InventoryAlignmentControls';
import {
  ActionPlanColumnKey,
  ActionPlanColumnSetting,
  ActionPlanColumnsPreference,
  saveActionPlanColumns,
} from '@v2/services/security/action-plan/action-plan-preview.service';

export function ActionPlanColumnsDialog({
  open,
  mode,
  columns,
  preference,
  companyId,
  workspaceId,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: 'configure' | 'order';
  columns: { key: ActionPlanColumnKey; label: string }[];
  preference: ActionPlanColumnsPreference | null;
  companyId: string;
  workspaceId: string;
  onClose: () => void;
  onSaved: () => Promise<unknown>;
}) {
  const [draft, setDraft] = useState<ActionPlanColumnSetting[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (open) {
      setDraft(
        preference?.columns.map((c) => ({ ...c })) ??
          columns.map((c) => ({ key: c.key })),
      );
      setError(false);
    }
  }, [open, preference, columns]);
  const save = async (reset = false) => {
    setBusy(true);
    setError(false);
    try {
      await saveActionPlanColumns(
        companyId,
        workspaceId,
        reset ? null : { version: 1, columns: draft },
      );
      await onSaved();
      onClose();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };
  const move = (index: number, delta: number) =>
    setDraft((current) => {
      const next = [...current];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      return next;
    });
  const title =
    mode === 'configure' ? 'Configurar colunas' : 'Organizar colunas';
  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="action-plan-columns-title"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          bgcolor: 'background.default',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          m: { xs: 2, sm: 8 },
          width: { xs: 'calc(100% - 16px)', sm: '100%' },
          maxHeight: 'calc(100dvh - 32px)',
        },
      }}
    >
      <DialogTitle
        id="action-plan-columns-title"
        sx={{ color: 'text.primary', fontWeight: 600, px: 10, pt: 10 }}
      >
        {title}
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 6, sm: 10 }, pb: 6 }}>
        <Typography color="text.secondary" variant="body2" sx={{ mb: 8 }}>
          As escolhas valem para este estabelecimento, na visualização e no
          próximo Word gerado. Documentos já emitidos preservam sua formatação.{' '}
          {mode === 'configure'
            ? 'Ajuste o alinhamento horizontal e a posição vertical do título e do conteúdo de cada coluna.'
            : 'Use Subir e Descer para definir a ordem das colunas.'}
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 6, borderRadius: '16px' }}>
            Não foi possível salvar. Tente novamente.
          </Alert>
        )}
        <Stack spacing={6}>
          {draft.map((column, index) => {
            const label =
              columns.find((c) => c.key === column.key)?.label ?? column.key;
            return (
              <Stack
                key={column.key}
                spacing={6}
                sx={{
                  p: { xs: 6, sm: 8 },
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '20px',
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography
                    color="text.primary"
                    variant="body2"
                    sx={{ fontWeight: 400, flex: '1 1 180px' }}
                  >
                    {label}
                  </Typography>
                  {mode === 'order' && (
                    <Stack direction="row" spacing={4}>
                      <SActionButton
                        disabled={busy || index === 0}
                        aria-label={`Subir ${label}`}
                        onClick={() => move(index, -1)}
                      >
                        Subir
                      </SActionButton>
                      <SActionButton
                        disabled={busy || index === draft.length - 1}
                        aria-label={`Descer ${label}`}
                        onClick={() => move(index, 1)}
                      >
                        Descer
                      </SActionButton>
                    </Stack>
                  )}
                </Stack>
                {mode === 'configure' && (
                  <InventoryAlignmentControls
                    stackOnMobile
                    label={label}
                    value={column}
                    onChange={(value) =>
                      setDraft((current) =>
                        current.map((c) =>
                          c.key === column.key ? { ...c, ...value } : c,
                        ),
                      )
                    }
                  />
                )}
              </Stack>
            );
          })}
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 6, sm: 10 },
          pt: 4,
          pb: 8,
          borderTop: '1px solid',
          borderColor: 'divider',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <SActionButton
          disabled={busy}
          onClick={() => void save(true)}
          sx={{ mr: 'auto' }}
        >
          Restaurar padrão
        </SActionButton>
        <SModalButtons
          mt={0}
          width="auto"
          buttons={[
            { text: 'Cancelar', disabled: busy, onClick: onClose },
            { text: 'Salvar', disabled: busy, onClick: () => void save() },
          ]}
        />
      </DialogActions>
    </Dialog>
  );
}
