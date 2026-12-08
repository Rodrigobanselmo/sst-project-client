import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { useEffect, useState } from 'react';

import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoleEnum } from 'project/enum/roles.enums';

import { useSystemSnackbar } from '@v2/hooks/useSystemSnackbar';
import { useMutateRiskInventoryColumns } from '@v2/services/security/risk-inventory/useMutateRiskInventoryColumns';
import { useMutateSystemRiskInventoryColumns } from '@v2/services/security/risk-inventory/useMutateSystemRiskInventoryColumns';
import {
  RiskInventoryColumnOrientation,
  RiskInventoryColumnsPreference,
  RiskInventoryColumnsSource,
  RiskInventoryExtraColumnKey,
  RiskInventoryExtraColumnSetting,
} from '@v2/services/security/risk-inventory/risk-inventory.types';

import {
  INVENTORY_EXTRA_COLUMNS,
  INVENTORY_WIDTH_WEIGHT_MAX,
  INVENTORY_WIDTH_WEIGHT_MIN,
  InventoryTitleChoice,
  inventoryExtraColumnWidthWeight,
  inventoryExtraDefaultSetting,
  inventoryNativeColumnSettings,
  reconcileInventoryColumnOrder,
  inventoryWidthPercent,
} from './risk-inventory.presentation';

type RiskInventoryExtraColumnsDialogProps = {
  open: boolean;
  companyId: string;
  workspaceId: string;
  columnPreference: RiskInventoryColumnsPreference | null;
  columnPreferenceSource: RiskInventoryColumnsSource;
  onClose: () => void;
};

export function RiskInventoryExtraColumnsDialog({
  open,
  companyId,
  workspaceId,
  columnPreference,
  columnPreferenceSource,
  onClose,
}: RiskInventoryExtraColumnsDialogProps) {
  const mutation = useMutateRiskInventoryColumns();
  const systemMutation = useMutateSystemRiskInventoryColumns();
  const { showSnackBar } = useSystemSnackbar();
  const [systemNotice, setSystemNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState<RiskInventoryExtraColumnSetting[]>(
    () => columnPreference?.extraColumns ?? [],
  );

  useEffect(() => {
    if (!open) return;
    setDraft(columnPreference?.extraColumns ?? []);
  }, [open, columnPreference, workspaceId]);

  useEffect(() => {
    if (open) setSystemNotice(null);
  }, [open, workspaceId]);

  const busy = mutation.isPending || systemMutation.isPending;
  const selected = new Set(draft.map((column) => column.key));
  const nativeWeight = inventoryNativeColumnSettings(columnPreference)
    .filter((column) => column.visible !== false || !('visible' in column))
    .reduce((sum, column) => sum + (column.widthWeight ?? 0), 0);
  const visibleExtraWeight = draft.reduce((sum, column) => {
    if (column.visible === false) return sum;
    return sum + inventoryExtraColumnWidthWeight(column);
  }, 0);
  const weightTotal = nativeWeight + visibleExtraWeight;

  const columnOrderFor = (extraColumns: RiskInventoryExtraColumnSetting[]) =>
    reconcileInventoryColumnOrder(
      columnPreference?.columnOrder,
      extraColumns.map((column) => column.key),
      (columnPreference?.optionalColumns ?? []).map((column) => column.key),
    );
  const save = (
    columns: RiskInventoryColumnsPreference['columns'] | null,
    extraColumns?: RiskInventoryExtraColumnSetting[],
  ) => {
    mutation.mutate(
      {
        companyId,
        workspaceId,
        columns,
        extraColumns,
        optionalColumns:
          columns === null
            ? undefined
            : (columnPreference?.optionalColumns ?? []),
        header: columnPreference?.header,
        columnOrder:
          columns === null ? undefined : columnOrderFor(extraColumns ?? []),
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
        extraColumns: draft,
        optionalColumns: columnPreference?.optionalColumns ?? [],
        header: columnPreference?.header,
        columnOrder: columnOrderFor(draft),
      },
      {
        onSuccess: () => {
          const message =
            'Padrão do sistema atualizado. A personalização deste estabelecimento não foi gravada por esta ação.';
          setSystemNotice(message);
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

  const include = (key: RiskInventoryExtraColumnKey, checked: boolean) => {
    setDraft((current) => {
      if (!checked) return current.filter((column) => column.key !== key);
      if (current.some((column) => column.key === key)) return current;
      return [...current, inventoryExtraDefaultSetting(key)];
    });
  };
  const move = (key: RiskInventoryExtraColumnKey, delta: number) => {
    setDraft((current) => {
      const index = current.findIndex((column) => column.key === key);
      const next = index + delta;
      if (index < 0 || next < 0 || next >= current.length) return current;
      const copy = current.slice();
      const [item] = copy.splice(index, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  };
  const patch = (
    key: RiskInventoryExtraColumnKey,
    partial: Partial<RiskInventoryExtraColumnSetting>,
  ) => {
    setDraft((current) =>
      current.map((column) =>
        column.key === key ? { ...column, ...partial } : column,
      ),
    );
  };

  const rows = [
    ...draft.map((column) => ({
      key: column.key,
      included: true as const,
      column,
    })),
    ...INVENTORY_EXTRA_COLUMNS.filter(
      (column) => !selected.has(column.key),
    ).map((column) => ({
      key: column.key,
      included: false as const,
      column,
    })),
  ];

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="lg"
      aria-labelledby="inventory-extra-title"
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
        id="inventory-extra-title"
        sx={{ color: 'text.primary', fontWeight: 600, px: 10, pt: 10 }}
      >
        Colunas extras
      </DialogTitle>
      <DialogContent
        sx={{
          px: { xs: 6, sm: 10 },
          pb: 6,
          '& .MuiFormControlLabel-label, & .MuiInputBase-input, & .MuiSelect-select':
            { color: 'text.primary' },
          '& .MuiOutlinedInput-root': { borderRadius: '16px' },
          '& .MuiInputBase-input::placeholder': {
            color: 'text.secondary',
            opacity: 1,
          },
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 6, borderRadius: '16px' }}
        >
          Estas colunas vêm dos Dados Técnicos do fator de risco. A escolha
          guarda só a referência; o valor continua no cadastro do fator. Sem uma
          ordem salva, elas entram depois do Risco Residual. A posição entre as
          demais colunas fica em Organizar colunas. Tela e Word são decisões
          independentes. Tipo, fator, severidade e efeitos permanecem nas
          colunas nativas.
        </Typography>
        {columnPreferenceSource === 'workspace' ? (
          <Alert severity="info" sx={{ mb: 6, borderRadius: '16px' }}>
            Este estabelecimento tem personalização própria. Salvar altera só
            ele.
          </Alert>
        ) : null}
        {columnPreferenceSource === 'global' ? (
          <Alert severity="info" sx={{ mb: 6, borderRadius: '16px' }}>
            Este estabelecimento está usando o padrão do sistema. Salvar passa a
            guardá-lo como personalização própria.
          </Alert>
        ) : null}
        {systemNotice ? (
          <Alert severity="success" sx={{ mb: 6, borderRadius: '16px' }}>
            {systemNotice}
          </Alert>
        ) : null}
        <Stack spacing={6}>
          {rows.map((row) => {
            const catalog = INVENTORY_EXTRA_COLUMNS.find(
              (column) => column.key === row.key,
            )!;
            const setting = row.included ? row.column : null;
            const titleChoice: InventoryTitleChoice =
              setting?.headerOrientation ?? 'SAME';
            const shown = setting ? setting.visible !== false : false;
            const inDocx = setting
              ? typeof setting.includeInDocx === 'boolean'
                ? setting.includeInDocx
                : setting.visible !== false
              : false;
            return (
              <Stack
                key={row.key}
                spacing={6}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '20px',
                  p: { xs: 6, sm: 8 },
                }}
              >
                <Stack
                  direction="row"
                  spacing={2}
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      flex: '1 1 220px',
                    }}
                  >
                    {catalog.headerLabel}
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        disabled={busy}
                        size="small"
                        checked={row.included}
                        onChange={(event) =>
                          include(row.key, event.target.checked)
                        }
                        inputProps={{
                          'aria-label': `Incluir ${catalog.headerLabel}`,
                        }}
                      />
                    }
                    label="Incluir"
                  />
                  {setting ? (
                    <>
                      <FormControlLabel
                        control={
                          <Switch
                            disabled={busy}
                            size="small"
                            checked={shown}
                            onChange={(event) =>
                              patch(row.key, { visible: event.target.checked })
                            }
                            inputProps={{
                              'aria-label': `Tela: ${catalog.headerLabel}`,
                            }}
                          />
                        }
                        label="Tela"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            disabled={busy}
                            size="small"
                            checked={inDocx}
                            onChange={(event) =>
                              patch(row.key, {
                                includeInDocx: event.target.checked,
                              })
                            }
                            inputProps={{
                              'aria-label': `Word: ${catalog.headerLabel}`,
                            }}
                          />
                        }
                        label="Word"
                      />
                      <Stack direction="row" spacing={1}>
                        <SActionButton
                          size="small"
                          disabled={busy || draft[0]?.key === row.key}
                          onClick={() => move(row.key, -1)}
                        >
                          Subir
                        </SActionButton>
                        <SActionButton
                          size="small"
                          disabled={
                            busy || draft[draft.length - 1]?.key === row.key
                          }
                          onClick={() => move(row.key, 1)}
                        >
                          Descer
                        </SActionButton>
                      </Stack>
                    </>
                  ) : null}
                </Stack>
                {setting ? (
                  <>
                    <Stack
                      direction="row"
                      spacing={4}
                      sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 4 }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        Conteúdo
                      </Typography>
                      <RadioGroup
                        row
                        value={setting.orientation}
                        onChange={(event) =>
                          patch(row.key, {
                            orientation: event.target
                              .value as RiskInventoryColumnOrientation,
                          })
                        }
                      >
                        <FormControlLabel
                          value="HORIZONTAL"
                          control={<Radio size="small" />}
                          label="Horizontal"
                        />
                        <FormControlLabel
                          value="VERTICAL"
                          control={<Radio size="small" />}
                          label="Vertical"
                        />
                      </RadioGroup>
                      <Typography variant="caption" color="text.secondary">
                        Título
                      </Typography>
                      <Select
                        size="small"
                        value={titleChoice}
                        onChange={(event) => {
                          const title = event.target
                            .value as InventoryTitleChoice;
                          patch(row.key, {
                            headerOrientation:
                              title === 'SAME' ? undefined : title,
                          });
                        }}
                        sx={{ minWidth: 120 }}
                      >
                        <MenuItem value="SAME">Igual</MenuItem>
                        <MenuItem value="HORIZONTAL">Horizontal</MenuItem>
                        <MenuItem value="VERTICAL">Vertical</MenuItem>
                      </Select>
                      <Typography variant="caption" color="text.secondary">
                        Largura
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={inventoryExtraColumnWidthWeight(setting)}
                        inputProps={{
                          min: INVENTORY_WIDTH_WEIGHT_MIN,
                          max: INVENTORY_WIDTH_WEIGHT_MAX,
                          step: 1,
                          'aria-label': `Largura de ${catalog.headerLabel}`,
                        }}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          if (!Number.isInteger(next)) return;
                          if (
                            next < INVENTORY_WIDTH_WEIGHT_MIN ||
                            next > INVENTORY_WIDTH_WEIGHT_MAX
                          )
                            return;
                          patch(row.key, { widthWeight: next });
                        }}
                        sx={{ width: 88 }}
                      />
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ minWidth: 52 }}
                      >
                        {shown
                          ? `${new Intl.NumberFormat('pt-BR', {
                              maximumFractionDigits: 1,
                              minimumFractionDigits: 1,
                            }).format(
                              inventoryWidthPercent(
                                inventoryExtraColumnWidthWeight(setting),
                                weightTotal,
                              ),
                            )}%`
                          : 'oculta'}
                      </Typography>
                    </Stack>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Título personalizado"
                      value={setting.headerLabel ?? ''}
                      inputProps={{
                        maxLength: 80,
                        'aria-label': `Título de ${catalog.headerLabel}`,
                      }}
                      onChange={(event) =>
                        patch(row.key, {
                          headerLabel: event.target.value
                            .replace(/[\u0000-\u001F\u007F\u2028\u2029]/g, '')
                            .slice(0, 80),
                        })
                      }
                    />
                  </>
                ) : null}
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
