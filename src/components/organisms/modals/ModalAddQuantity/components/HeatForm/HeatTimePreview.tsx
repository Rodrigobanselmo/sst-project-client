import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { SModalButtons } from 'components/molecules/SModal';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import type { HeatSituation } from 'core/utils/heat-assessment';
import { heatTimePlan } from './heat-time-plan';

export function HeatTimePreview({
  rows,
  onApply,
}: {
  rows: HeatSituation[];
  onApply: (rows: HeatSituation[]) => void;
}) {
  const [preview, setPreview] = useState<HeatSituation[] | null>(null);
  const plan = heatTimePlan(rows);
  if (!plan)
    return (
      <Typography>
        Confira os dias de início antes de ajustar a sequência. Um dos horários
        ultrapassaria o dia seguinte.
      </Typography>
    );
  if (plan.changes.length < 2) return null;
  const close = () => setPreview(null);
  return (
    <>
      <SActionButton
        appearance="brand-light"
        sx={{ alignSelf: 'flex-start' }}
        onClick={() => setPreview(rows)}
      >
        Ver ajustes de horários ({plan.changes.length})
      </SActionButton>
      <Dialog
        open={preview === rows}
        onClose={close}
        fullWidth
        maxWidth="sm"
        aria-labelledby="heat-adjust-title"
      >
        <DialogTitle id="heat-adjust-title">Ajustes de horários</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Para evitar sobreposições, cada situação abaixo começará um minuto
            após a última leitura da anterior.
          </Typography>
          <Table
            size="small"
            sx={{
              my: 4,
              tableLayout: 'fixed',
              '& td, & th': {
                px: 2,
                overflowWrap: 'anywhere',
                fontVariantNumeric: 'tabular-nums',
              },
            }}
          >
            <TableHead>
              <TableRow>
                {['Situação', 'Horário atual', 'Horário sugerido'].map(
                  (title) => (
                    <TableCell key={title} sx={{ fontWeight: 700 }}>
                      {title}
                    </TableCell>
                  ),
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {plan.changes.map(({ index, before, after }) => (
                <TableRow key={rows[index].id}>
                  <TableCell>
                    {index + 1}
                    {rows[index].location.trim()
                      ? ' — ' + rows[index].location.trim()
                      : ''}
                  </TableCell>
                  <TableCell>{before}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{after}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Typography variant="body2">
            Você confirma que os horários sugeridos correspondem às medições
            realizadas em campo?
          </Typography>
        </DialogContent>
        <SModalButtons
          sx={{ m: 0, p: 4 }}
          buttons={[
            {
              text: 'Manter horários',
              appearance: 'brand-light',
              onClick: close,
            },
            {
              text: 'Confirmar todos os ajustes',
              appearance: 'brand-heavy',
              onClick: () => {
                if (preview === rows) onApply(plan.situations);
                close();
              },
            },
          ]}
        />
      </Dialog>
    </>
  );
}
