import { SModalButtons } from 'components/molecules/SModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { FormEvent, useState } from 'react';

import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from '@mui/material';
import { CharacterizationBrowseResultModel } from '@v2/models/security/models/characterization/characterization-browse-result.model';
import { CharacterizationTypeEnum } from '@v2/models/security/enums/characterization-type.enum';
import { CharacterizationTypeMap } from '@v2/components/organisms/STable/implementation/SCharacterizationTable/maps/characterization-type-map';
import { useMutUpsertCharacterization } from 'core/services/hooks/mutations/manager/useMutUpsertCharacterization';
import { getIsEnvironment } from 'project/enum/characterization-type.enum';

import { invalidateCharacterizationInventory } from './invalidate-characterization-inventory';

type RenameDialogProps = {
  open: boolean;
  onClose: () => void;
  companyId: string;
  workspaceId: string;
  row: CharacterizationBrowseResultModel | null;
};

export function CharacterizationRenameDialog(props: RenameDialogProps) {
  return props.open ? (
    <CharacterizationRenameDialogContent
      key={props.row?.id || 'rename'}
      {...props}
    />
  ) : null;
}

function CharacterizationRenameDialogContent({
  open,
  onClose,
  companyId,
  workspaceId,
  row,
}: RenameDialogProps) {
  const upsertMutation = useMutUpsertCharacterization();
  const [name, setName] = useState(row?.name || '');
  const [error, setError] = useState('');

  const onSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Informe um nome válido');
      return;
    }
    if (!row) return;

    await upsertMutation
      .mutateAsync({
        id: row.id,
        name: trimmed,
        type: row.type,
        companyId,
        workspaceId,
      })
      .then(async () => {
        await invalidateCharacterizationInventory({
          companyId,
          workspaceId,
          characterizationId: row.id,
        });
        onClose();
      })
      .catch(() => {});
  };

  return (
    <Dialog
      open={open}
      onClose={upsertMutation.isLoading ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { borderRadius: '24px', color: 'text.primary' } }}
    >
      <form onSubmit={onSubmit}>
        <DialogTitle
          sx={{ color: 'text.primary', fontSize: 18, fontWeight: 600 }}
        >
          Renomear elemento
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label="Nome"
            value={name}
            error={!!error}
            helperText={error || ' '}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
            }}
          />
        </DialogContent>
        <SModalButtons
          sx={{ px: 12, pb: 10, mt: 4 }}
          buttons={[
            {
              text: 'Cancelar',
              onClick: onClose,
              disabled: upsertMutation.isLoading,
            },
            {
              text: 'Salvar',
              type: 'submit',
              loading: upsertMutation.isLoading,
            },
          ]}
        />
      </form>
    </Dialog>
  );
}

type TypeDialogProps = {
  open: boolean;
  onClose: () => void;
  companyId: string;
  workspaceId: string;
  row: CharacterizationBrowseResultModel | null;
};

const TYPE_OPTIONS = Object.values(CharacterizationTypeEnum);

export function CharacterizationTypeDialog(props: TypeDialogProps) {
  return props.open ? (
    <CharacterizationTypeDialogContent
      key={props.row?.id || 'type'}
      {...props}
    />
  ) : null;
}

function CharacterizationTypeDialogContent({
  open,
  onClose,
  companyId,
  workspaceId,
  row,
}: TypeDialogProps) {
  const upsertMutation = useMutUpsertCharacterization();
  const { preventWarn } = usePreventAction();
  const [type, setType] = useState<CharacterizationTypeEnum | ''>(
    row?.type || '',
  );

  const onSave = async () => {
    if (!row || !type || type === row.type) {
      onClose();
      return;
    }

    const crossesFamily =
      getIsEnvironment(row.type) !== getIsEnvironment(type as any);

    preventWarn(
      crossesFamily
        ? 'Esta troca altera a família do elemento e pode afetar sua classificação no GSE. Deseja continuar?'
        : 'Alterar o tipo do elemento pode afetar classificações e vínculos. Deseja continuar?',
      () => void saveType(),
      {
        title: 'Confirmar alteração de tipo',
        confirmText: 'Alterar tipo',
        confirmCancel: 'Cancelar',
      },
    );
  };

  const saveType = async () => {
    if (!row || !type) return;
    await upsertMutation
      .mutateAsync({
        id: row.id,
        name: row.name,
        type,
        companyId,
        workspaceId,
      })
      .then(async () => {
        await invalidateCharacterizationInventory({
          companyId,
          workspaceId,
          characterizationId: row.id,
        });
        onClose();
      })
      .catch(() => {});
  };

  return (
    <Dialog
      open={open}
      onClose={upsertMutation.isLoading ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { borderRadius: '24px', color: 'text.primary' } }}
    >
      <DialogTitle
        sx={{ color: 'text.primary', fontSize: 18, fontWeight: 600 }}
      >
        Alterar tipo
      </DialogTitle>
      <DialogContent>
        <TextField
          select
          fullWidth
          margin="dense"
          label="Tipo"
          SelectProps={{
            MenuProps: {
              PaperProps: {
                sx: {
                  borderRadius: '16px',
                  bgcolor: 'background.paper',
                  color: 'text.primary',
                },
              },
            },
          }}
          disabled={upsertMutation.isLoading}
          value={type}
          onChange={(e) => setType(e.target.value as CharacterizationTypeEnum)}
        >
          {TYPE_OPTIONS.map((option) => (
            <MenuItem key={option} value={option}>
              {CharacterizationTypeMap[option]?.rowLabel || option}
            </MenuItem>
          ))}
        </TextField>
        <Box mt={1} color="text.secondary" fontSize={12}>
          A mudança de tipo pode afetar a classificação do elemento e seus
          vínculos com GSEs. Os dados cadastrados são preservados.
        </Box>
      </DialogContent>
      <SModalButtons
        sx={{ px: 12, pb: 10, mt: 4 }}
        buttons={[
          {
            text: 'Cancelar',
            onClick: onClose,
            disabled: upsertMutation.isLoading,
          },
          {
            text: 'Salvar',
            onClick: onSave,
            loading: upsertMutation.isLoading,
            disabled: !type,
          },
        ]}
      />
    </Dialog>
  );
}
