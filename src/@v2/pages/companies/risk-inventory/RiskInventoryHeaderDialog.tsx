import { useState } from 'react';
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  INVENTORY_HEADER_KEYS,
  RiskInventoryColumnsPreference,
  RiskInventoryHeaderSetting,
} from '@v2/services/security/risk-inventory/risk-inventory.types';
import { useMutateRiskInventoryColumns } from '@v2/services/security/risk-inventory/useMutateRiskInventoryColumns';

const labels = {
  TITLE: 'Nome do GSE',
  DESCRIPTION: 'Descrição',
  SCOPE: 'Abrangência',
  EXPOSED_COUNT: 'Quantidade de funcionários expostos',
};
const defaults = (): RiskInventoryHeaderSetting[] =>
  INVENTORY_HEADER_KEYS.map((key) => ({
    key,
    visible: true,
    includeInDocx: true,
  }));

export function RiskInventoryHeaderDialog({
  open,
  companyId,
  workspaceId,
  columnPreference,
  onClose,
}: {
  open: boolean;
  companyId: string;
  workspaceId: string;
  columnPreference: RiskInventoryColumnsPreference | null;
  onClose: () => void;
}) {
  const mutation = useMutateRiskInventoryColumns();
  const [draft, setDraft] = useState(() =>
    defaults().map(
      (item) =>
        columnPreference?.header?.find((saved) => saved.key === item.key) ??
        item,
    ),
  );
  const update = (
    key: string,
    field: 'visible' | 'includeInDocx',
    value: boolean,
  ) =>
    setDraft((current) =>
      current.map((item) =>
        item.key === key ? { ...item, [field]: value } : item,
      ),
    );
  return (
    <Dialog
      open={open}
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="inventory-header-title"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          bgcolor: 'background.default',
          color: 'text.primary',
          maxHeight: 'calc(100dvh - 32px)',
        },
      }}
    >
      <DialogTitle
        id="inventory-header-title"
        sx={{ color: 'text.primary', fontWeight: 400 }}
      >
        Configurar cabeçalho
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 8 }}>
          Escolha as informações do cabeçalho de cada GSE na tela e no Word. O
          padrão inclui todas. Ocultar uma informação preserva os dados
          cadastrados. Salvar personaliza este estabelecimento.
        </Typography>
        {mutation.isError ? (
          <Alert severity="error" sx={{ mb: 6 }}>
            Não foi possível salvar o cabeçalho. Tente novamente.
          </Alert>
        ) : null}
        <Stack spacing={4}>
          {draft.map((item) => (
            <Stack
              key={item.key}
              direction={{ xs: 'column', sm: 'row' }}
              sx={{
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '16px',
                p: 6,
                gap: 4,
              }}
            >
              <Typography color="text.primary">{labels[item.key]}</Typography>
              <Stack direction="row" spacing={4}>
                <FormControlLabel
                  sx={{ color: 'text.primary' }}
                  label={<Typography color="text.primary">Tela</Typography>}
                  control={
                    <Switch
                      disabled={mutation.isPending}
                      checked={item.visible}
                      onChange={(_, value) =>
                        update(item.key, 'visible', value)
                      }
                      inputProps={{
                        'aria-label': `${labels[item.key]} na tela`,
                      }}
                    />
                  }
                />
                <FormControlLabel
                  sx={{ color: 'text.primary' }}
                  label={<Typography color="text.primary">Word</Typography>}
                  control={
                    <Switch
                      disabled={mutation.isPending}
                      checked={item.includeInDocx}
                      onChange={(_, value) =>
                        update(item.key, 'includeInDocx', value)
                      }
                      inputProps={{
                        'aria-label': `${labels[item.key]} no Word`,
                      }}
                    />
                  }
                />
              </Stack>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 4, p: 8 }}>
        <SActionButton
          disabled={mutation.isPending}
          onClick={() => setDraft(defaults())}
          sx={{ mr: 'auto' }}
        >
          Restaurar padrão do cabeçalho
        </SActionButton>
        <SModalButtons
          mt={0}
          width="auto"
          buttons={[
            {
              text: 'Cancelar',
              disabled: mutation.isPending,
              onClick: onClose,
            },
            {
              text: 'Salvar',
              disabled: mutation.isPending,
              onClick: () =>
                mutation.mutate(
                  {
                    companyId,
                    workspaceId,
                    columns: columnPreference?.columns ?? [],
                    extraColumns: columnPreference?.extraColumns,
                    optionalColumns: columnPreference?.optionalColumns,
                    columnOrder: columnPreference?.columnOrder,
                    header: draft,
                  },
                  { onSuccess: onClose },
                ),
            },
          ]}
        />
      </DialogActions>
    </Dialog>
  );
}
