import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { useMutCreateHierarchy } from 'core/services/hooks/mutations/checklist/hierarchy/useMutCreateHierarchy';

export function CreateImportSector({
  companyId,
  workspaceId,
  source,
  disabled,
  onCreated,
}: {
  companyId: string;
  workspaceId: string;
  source: string;
  disabled: boolean;
  onCreated: (option: { id: string; name: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const mutation = useMutCreateHierarchy();
  return (
    <>
      <Button
        variant="outlined"
        disabled={disabled}
        onClick={() => {
          setName(source);
          setError('');
          setOpen(true);
        }}
      >
        Criar setor para {source}
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          if (!mutation.isLoading) setOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Criar setor neste estabelecimento</DialogTitle>
        <DialogContent>
          <Stack spacing={4} sx={{ pt: 2 }}>
            <Typography>
              O novo setor será cadastrado no estabelecimento desta importação e
              vinculado a todas as linhas de {source}. Depois, atualize a prévia
              para validar os fatores.
            </Typography>
            <TextField
              autoFocus
              label="Nome do novo setor"
              value={name}
              disabled={mutation.isLoading}
              inputProps={{ maxLength: 100 }}
              onChange={(event) => setName(event.target.value)}
            />
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={mutation.isLoading} onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={!name.trim() || mutation.isLoading}
            onClick={async () => {
              setError('');
              try {
                const created = await mutation.mutateAsync({
                  companyId,
                  workspaceIds: [workspaceId],
                  type: HierarchyEnum.SECTOR,
                  name: name.trim(),
                });
                if (!created)
                  throw new Error('Não foi possível criar o setor.');
                onCreated({ id: created.id, name: created.name });
                setOpen(false);
              } catch {
                setError(
                  'Não foi possível criar o setor. Confira sua permissão e os dados informados.',
                );
              }
            }}
          >
            {mutation.isLoading ? 'Criando setor…' : 'Criar e vincular setor'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
