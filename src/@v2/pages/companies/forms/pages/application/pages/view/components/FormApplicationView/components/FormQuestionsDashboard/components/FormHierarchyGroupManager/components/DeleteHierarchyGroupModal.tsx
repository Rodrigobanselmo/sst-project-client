import WarningIcon from '@mui/icons-material/Warning';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';

interface DeleteHierarchyGroupModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  groupName: string;
  loading?: boolean;
}

export const DeleteHierarchyGroupModal = ({
  open,
  onClose,
  onConfirm,
  groupName,
  loading = false,
}: DeleteHierarchyGroupModalProps) => {
  return (
    <Dialog
      PaperProps={{
        sx: { bgcolor: 'background.paper', backgroundImage: 'none' },
      }}
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle sx={{ color: 'text.primary' }}>
        <SFlex alignItems="center" gap={2}>
          <WarningIcon color="error" />
          <Typography color="text.primary" variant="h6">
            Excluir Agrupamento
          </Typography>
        </SFlex>
      </DialogTitle>

      <DialogContent>
        <Typography color="text.primary" variant="body1" gutterBottom>
          Tem certeza que deseja excluir o agrupamento{' '}
          <strong>&quot;{groupName}&quot;</strong>?
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={2}>
          Esta ação não poderá ser desfeita. Os setores individuais não serão
          afetados, apenas o agrupamento será removido.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <SModalButtons
          mt={0}
          loading={loading}
          buttons={[
            { text: 'Cancelar', onClick: onClose },
            { text: 'Excluir', onClick: onConfirm, color: 'error', variant: 'contained' },
          ]}
        />
      </DialogActions>
    </Dialog>
  );
};
