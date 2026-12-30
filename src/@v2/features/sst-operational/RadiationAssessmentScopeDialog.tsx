import { Dialog, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';

/** Chooses an assessment only; opening this dialog never changes occupational data. */
export function RadiationAssessmentScopeDialog({ onChoose, onClose }: {
  onChoose: (scope: 'NR15' | 'NR16') => void;
  onClose: () => void;
}) {
  return <Dialog open onClose={onClose} aria-labelledby="radiation-assessment-scope-title" maxWidth="sm" fullWidth>
    <DialogTitle id="radiation-assessment-scope-title">Qual enquadramento deseja consultar?</DialogTitle>
    <DialogContent>
      <Stack spacing={4}>
        <SActionButton appearance="glass" onClick={() => onChoose('NR15')}>
          Insalubridade — NR-15, Anexo 5
        </SActionButton>
        <Typography variant="body2" color="text.secondary">
          Avaliação quantitativa radiológica: doses, período de referência, limites e proteção. Não exige comparação com atividade normativa.
        </Typography>
        <SActionButton appearance="glass" onClick={() => onChoose('NR16')}>
          Periculosidade — NR-16, Anexo (*)
        </SActionButton>
        <Typography variant="body2" color="text.secondary">
          Avaliação própria das atividades, operações e áreas de risco previstas na NR-16.
        </Typography>
      </Stack>
    </DialogContent>
    <SModalButtons onClose={onClose} buttons={[{text:'Fechar',type:'button',onClick:onClose}]} />
  </Dialog>;
}
