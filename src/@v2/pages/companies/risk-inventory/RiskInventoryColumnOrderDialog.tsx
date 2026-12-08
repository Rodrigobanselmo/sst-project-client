import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import ArrowUpwardOutlined from '@mui/icons-material/ArrowUpwardOutlined';
import ArrowDownwardOutlined from '@mui/icons-material/ArrowDownwardOutlined';
import { useEffect, useState } from 'react';

import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoleEnum } from 'project/enum/roles.enums';

import { useSystemSnackbar } from '@v2/hooks/useSystemSnackbar';
import { useMutateRiskInventoryColumns } from '@v2/services/security/risk-inventory/useMutateRiskInventoryColumns';
import { useMutateSystemRiskInventoryColumns } from '@v2/services/security/risk-inventory/useMutateSystemRiskInventoryColumns';
import {
  RiskInventoryColumnKey,
  RiskInventoryColumnsPreference,
  RiskInventoryColumnsSource,
  RiskInventoryOrderKey,
} from '@v2/services/security/risk-inventory/risk-inventory.types';

import {
  inventoryDefaultColumnLabel,
  inventoryExtraColumnLabel,
  inventoryNativeColumnSettings,
  inventoryOptionalColumnLabel,
  inventoryOrderColumnIncludedInDocx,
  inventoryOrderColumnVisible,
  resolveInventoryColumnOrder,
  INVENTORY_CANONICAL_COLUMN_ORDER,
} from './risk-inventory.presentation';

type RiskInventoryColumnOrderDialogProps = {
  open: boolean;
  companyId: string;
  workspaceId: string;
  columnPreference: RiskInventoryColumnsPreference | null;
  columnPreferenceSource: RiskInventoryColumnsSource;
  onClose: () => void;
};

export function RiskInventoryColumnOrderDialog({
  open,
  companyId,
  workspaceId,
  columnPreference,
  columnPreferenceSource,
  onClose,
}: RiskInventoryColumnOrderDialogProps) {
  const mutation = useMutateRiskInventoryColumns();
  const systemMutation = useMutateSystemRiskInventoryColumns();
  const { showSnackBar } = useSystemSnackbar();
  const [systemNotice, setSystemNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState<RiskInventoryOrderKey[]>(() =>
    resolveInventoryColumnOrder(columnPreference),
  );
  const busy = mutation.isPending || systemMutation.isPending;

  useEffect(() => {
    if (!open) return;
    setSystemNotice(null);
    setDraft(resolveInventoryColumnOrder(columnPreference));
  }, [open, columnPreference, workspaceId]);

  const save = (
    columns: RiskInventoryColumnsPreference['columns'] | null,
    columnOrder?: RiskInventoryOrderKey[],
  ) => {
    mutation.mutate(
      {
        companyId,
        workspaceId,
        columns,
        extraColumns:
          columns === null ? undefined : (columnPreference?.extraColumns ?? []),
        optionalColumns:
          columns === null
            ? undefined
            : (columnPreference?.optionalColumns ?? []),
        header: columnPreference?.header,
        columnOrder,
      },
      { onSuccess: () => onClose() },
    );
  };
  const defineSystemDefault = () => {
    systemMutation.mutate(
      {
        companyId,
        workspaceId,
        columns: inventoryNativeColumnSettings(columnPreference),
        extraColumns: columnPreference?.extraColumns ?? [],
        optionalColumns: columnPreference?.optionalColumns ?? [],
        header: columnPreference?.header,
        columnOrder: draft,
      },
      {
        onSuccess: () => {
          setSystemNotice(
            'Padrão do sistema atualizado. A personalização deste estabelecimento não foi gravada por esta ação.',
          );
          showSnackBar('Padrão do sistema atualizado.', { type: 'success' });
        },
        onError: () => {
          showSnackBar('Não foi possível atualizar o padrão do sistema.', {
            type: 'error',
          });
        },
      },
    );
  };
  const move = (key: RiskInventoryOrderKey, delta: number) => {
    setDraft((current) => {
      const index = current.indexOf(key);
      const next = index + delta;
      if (index < 0 || next < 0 || next >= current.length) return current;
      const copy = current.slice();
      const [item] = copy.splice(index, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  };
  const labelFor = (key: RiskInventoryOrderKey) => {
    const optional = columnPreference?.optionalColumns?.find(
      (column) => column.key === key,
    );
    if (optional) return inventoryOptionalColumnLabel(optional);
    const extra = columnPreference?.extraColumns?.find(
      (column) => column.key === key,
    );
    if (extra) return inventoryExtraColumnLabel(extra);
    if ((INVENTORY_CANONICAL_COLUMN_ORDER as readonly string[]).includes(key)) {
      const saved = columnPreference?.columns.find(
        (column) => column.key === key,
      )?.headerLabel;
      return (
        saved || inventoryDefaultColumnLabel(key as RiskInventoryColumnKey)
      );
    }
    return key;
  };

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="inventory-order-title"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          bgcolor: 'background.default',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          maxHeight: 'calc(100dvh - 32px)',
          m: { xs: 2, sm: 8 },
          width: { xs: 'calc(100% - 16px)', sm: '100%' },
        },
      }}
    >
      <DialogTitle
        id="inventory-order-title"
        sx={{ color: 'text.primary', fontWeight: 600, px: 10, pt: 10 }}
      >
        Organizar colunas
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 6, sm: 10 }, pb: 6 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 8 }}>
          A lista reúne as colunas nativas, as opcionais e as extras já
          incluídas — inclusive as que ficam só na tela ou só no Word. Subir e
          Descer mudam somente a ordem. Visibilidade na tela, inclusão no Word,
          título, orientação e largura continuam nos outros diálogos.
        </Typography>
        {columnPreferenceSource === 'workspace' ? (
          <Alert
            severity="info"
            sx={{ mb: 6, borderRadius: '16px', color: 'text.primary' }}
          >
            Este estabelecimento tem personalização própria. Salvar altera só
            ele.
          </Alert>
        ) : null}
        {columnPreferenceSource === 'global' ? (
          <Alert
            severity="info"
            sx={{ mb: 6, borderRadius: '16px', color: 'text.primary' }}
          >
            Este estabelecimento está usando o padrão do sistema. Salvar passa a
            guardá-lo como personalização própria.
          </Alert>
        ) : null}
        {systemNotice ? (
          <Alert
            severity="success"
            sx={{ mb: 6, borderRadius: '16px', color: 'text.primary' }}
          >
            {systemNotice}
          </Alert>
        ) : null}
        <Stack spacing={4}>
          {draft.map((key) => {
            const onScreen = inventoryOrderColumnVisible(columnPreference, key);
            const inDocx = inventoryOrderColumnIncludedInDocx(
              columnPreference,
              key,
            );
            const surfaceLabel =
              onScreen && inDocx
                ? null
                : onScreen
                  ? 'só tela'
                  : inDocx
                    ? 'só Word'
                    : 'oculta';
            return (
              <Stack
                key={key}
                direction="row"
                spacing={4}
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '20px',
                  px: 6,
                  py: 4,
                  gap: 4,
                  flexWrap: { xs: 'wrap', sm: 'nowrap' },
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    flex: 1,
                    minWidth: 120,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {labelFor(key)}
                  {surfaceLabel ? (
                    <Typography
                      component="span"
                      variant="caption"
                      color="text.secondary"
                      sx={{ ml: 1 }}
                    >
                      {surfaceLabel}
                    </Typography>
                  ) : null}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <SActionButton
                    size="small"
                    startIcon={<ArrowUpwardOutlined />}
                    aria-label={`Subir ${labelFor(key)}`}
                    disabled={busy || draft[0] === key}
                    onClick={() => move(key, -1)}
                  >
                    Subir
                  </SActionButton>
                  <SActionButton
                    size="small"
                    startIcon={<ArrowDownwardOutlined />}
                    aria-label={`Descer ${labelFor(key)}`}
                    disabled={busy || draft[draft.length - 1] === key}
                    onClick={() => move(key, 1)}
                  >
                    Descer
                  </SActionButton>
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 6, sm: 10 },
          pb: 8,
          pt: 4,
          borderTop: '1px solid',
          borderColor: 'divider',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <Stack
          direction="row"
          spacing={4}
          sx={{ flexWrap: 'wrap', gap: 4, mr: 'auto' }}
        >
          <SActionButton disabled={busy} onClick={() => save(null)}>
            Restaurar padrão
          </SActionButton>
          <SAuthShow roles={[RoleEnum.MASTER]}>
            <SActionButton disabled={busy} onClick={defineSystemDefault}>
              Definir como padrão do sistema
            </SActionButton>
          </SAuthShow>
        </Stack>
        <SModalButtons
          mt={0}
          width="auto"
          buttons={[
            { text: 'Cancelar', disabled: busy, onClick: onClose },
            {
              text: 'Salvar',
              disabled: busy,
              onClick: () => save(columnPreference?.columns ?? [], draft),
            },
          ]}
        />
      </DialogActions>
    </Dialog>
  );
}
