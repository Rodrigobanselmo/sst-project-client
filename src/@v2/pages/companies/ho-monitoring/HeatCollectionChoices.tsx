import { heatChevronColor } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-technical-color';
import { activeHeatDraft } from './ho-heat-records';
import { useState, type ReactNode } from 'react';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { Box, Stack, Typography } from '@mui/material';
import { canEditCollection, HeatCollection, heatCollectionStatus } from './ho-heat-records';
import { localDate } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-history';

export function HeatCollectionChoices({
  records,
  choose,
  details,
  correcting = false,
  linking = false,
}: {
  records: HeatCollection[];
  details?: (item: HeatCollection) => ReactNode;
  choose: (item: HeatCollection) => void;
  correcting?: boolean;
  linking?: boolean;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  return (
    <Stack spacing={2} role="group" aria-label="Medições da ficha">
      {records.map((item, index) => {
        const q = item.quantity;
        const value = q.heatResult?.nr15?.value ?? q.ibtug;
        const visible = !!expanded[item.id];
        const summary = (
          <Box
            key={item.id}
            component="button"
            type="button"
            onClick={() => choose(item)}
            sx={{
              flex: details ? 1 : undefined,
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              flexWrap: 'wrap',
              textAlign: 'left',
              cursor: 'pointer',
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
              px: 4,
              py: 3,
              color: 'text.primary',
              bgcolor: 'transparent',
              '&:hover, &:focus-visible': {
                bgcolor: 'action.hover',
                borderColor: 'primary.main',
              },
            }}
          >
            <Typography
              color="text.primary"
              component="span"
              fontWeight={600}
              sx={{ flex: '1 1 230px' }}
            >
              Medição {records.length - index} · {localDate(q.measuredOn)} ·
              {q.draftOnly ? 'Rascunho' : 'Rev. ' + (item.corrections.length + 1)}
              {activeHeatDraft(item) && ' · Rascunho em edição'}
            </Typography>
            <Typography component="span" color="text.primary" variant="body2">
              {value != null && value !== ''
                ? 'IBUTG ' + Number(value).toLocaleString('pt-BR', {maximumFractionDigits: 4}) + ' °C'
                : 'Sem resultado'}
            </Typography>
            <Typography component="span" variant="body2" color="text.secondary">
              {heatCollectionStatus(item)}
            </Typography>
            <Typography component="span" color="text.primary" fontWeight={600}>
              {linking ? 'Selecionar' : correcting && canEditCollection(item) ? 'Corrigir' : 'Consultar'}
            </Typography>
          </Box>
        );
        if (!details) return summary;
        return (
          <Stack key={item.id} spacing={2}>
            <Stack direction="row" alignItems="center">
              <Box
                component="button"
                type="button"
                aria-expanded={visible}
                aria-label={`${visible ? 'Recolher' : 'Expandir'} medição ${records.length - index} de ${localDate(q.measuredOn)}`}
                onClick={() => setExpanded(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                sx={{ display: 'flex', cursor: 'pointer', p: 2, bgcolor: 'transparent', border: 0, color: heatChevronColor }}
              >
                <ChevronRight sx={{ transform: visible ? 'rotate(90deg)' : 'none' }} />
              </Box>
              {summary}
            </Stack>
            {visible && details(item)}
          </Stack>
        );
      })}
    </Stack>
  );
}
