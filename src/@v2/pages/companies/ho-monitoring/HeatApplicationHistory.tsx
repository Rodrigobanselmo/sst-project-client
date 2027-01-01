import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { SModalButtons } from 'components/molecules/SModal';
import { applicationRevisions, collectionApplications, type ApplicationSnapshot } from './heat-application-history';
import { heatInventoryLink } from './heat-inventory-link';
import { useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { heatDate } from 'core/utils/heat-validity';
import { chemicalMeasurementToday } from 'core/utils/chemical-measurement';
import { heatApplicationHistory } from './heat-application-history';
import type { HeatSource, IndependentHeatSheet } from './ho-heat-records';

type Inspect = (snapshot: ApplicationSnapshot) => void;

export function HeatApplicationHistory({ row, sheetId, activeId, activeNumber, revisions, inspect }: {
  inspect: Inspect;
  row: HeatSource;
  sheetId: string;
  activeId: number;
  activeNumber: number;
  revisions: IndependentHeatSheet['revisions'];
}) {
  const [expanded, setExpanded] = useState(false);
  const events = expanded ? heatApplicationHistory(row, sheetId, activeId, revisions, chemicalMeasurementToday()) : [];
  const panelId = 'heat-applications-' + row.id;
  return (
    <Box mt={2}>
      <SActionButton type="button" appearance="glass" aria-expanded={expanded}
        aria-controls={panelId} onClick={() => setExpanded(value => !value)}>
        {expanded ? 'Ocultar histórico' : 'Histórico de aplicações'}
      </SActionButton>
      <Box id={panelId} hidden={!expanded}>
        <Typography variant="body2" sx={{ mt: 3, color: 'text.primary' }}>
          Aplicações e retiradas neste vínculo, da mais recente à mais antiga.
        </Typography>
        {expanded && <RevisionLinks inspect={inspect} sheetId={sheetId} revisions={revisions} events={events} />}
        <ApplicationEvents events={events} activeNumber={activeNumber} />
        {!events.length && 'Histórico indisponível para este vínculo.'}
      </Box>
    </Box>
  );
}

function RevisionLinks({ events, inspect, sheetId, revisions }: {
  events: ReturnType<typeof heatApplicationHistory>;
  inspect: Inspect;
  sheetId: string;
  revisions: IndependentHeatSheet['revisions'];
}) {
  const links = applicationRevisions(sheetId, revisions, events);
  if (!links.length) return null;
  return (
    <Stack direction="row" flexWrap="wrap" gap={2} my={3}>
      {links.map(({ id, number, snapshot }) => (
        <SActionButton key={id} type="button" appearance="glass" aria-haspopup="dialog"
          onClick={() => inspect(snapshot)}>
          Consultar revisão {number} · {heatDate(snapshot.quantity.measuredOn) || 'Sem data'}
        </SActionButton>
      ))}
    </Stack>
  );
}

function ApplicationEvents({ events, activeNumber }: {
  events: ReturnType<typeof heatApplicationHistory>;
  activeNumber?: number;
}) {
  return (
        <Stack component="ol" spacing={2} sx={{ p: 0, listStyle: 'none', color: 'text.primary' }}>
          {events.map((event, index) => {
            const active = event.status === 'Vigente';
            const number = active ? activeNumber : event.revision;
            const stamp = event.at && new Date(event.at);
            return (
              <Box component="li" key={index} sx={{ border: 1, borderRadius: 2, p: 3,
                borderColor: active ? 'primary.main' : 'divider', bgcolor: active ? 'action.hover' : undefined }}>
                <Box component="strong">{event.kind}{event.status && ' · ' + event.status} · Medição {heatDate(event.measuredOn) || 'sem data'} · {number ? 'Rev. ' + number : 'Revisão não identificada'}</Box>
                <Box mt={1}>{stamp && Number.isFinite(stamp.getTime()) ? stamp.toLocaleString('pt-BR') : 'Data indisponível'} · {event.actor || 'Autor não identificado'}</Box>
                {event.reason ? (
                  <Box mt={1}><strong>Motivo</strong> · {event.reason}</Box>
                ) : event.kind === 'Reaplicação' && (
                  <Box mt={1}>Motivo da reaplicação não informado.</Box>
                )}
              </Box>
            );
          })}
        </Stack>
  );
}

export function CollectionHistoryButton({companyId, workspaceId, sheetId, revisions, users, rows, versions, inspect}: {
  inspect: Inspect;
  companyId: string;
  workspaceId: string;
  sheetId: string;
  revisions: IndependentHeatSheet['revisions'];
  users: Map<number, HeatSource[]>;
  rows?: HeatSource[];
  versions: number[];
}) {
  const [open, setOpen] = useState(false);
  const applications = open ? collectionApplications(rows ?? [], sheetId, versions, revisions,
    chemicalMeasurementToday(), rows ? users : new Map()) : [];
  return <>
    <SActionButton type="button" appearance="glass" aria-haspopup="dialog"
      onClick={() => setOpen(true)} sx={{ whiteSpace: 'nowrap' }}>
      Histórico de aplicações
    </SActionButton>
    {open && (
      <Dialog open fullWidth maxWidth="sm" aria-labelledby="heat-applications-title"
        onClose={() => setOpen(false)}>
        <DialogTitle id="heat-applications-title">Histórico de aplicações desta medição</DialogTitle>
        <DialogContent sx={{ color: 'text.primary', overflowWrap: 'anywhere' }}>
          {!rows && 'Dados atuais dos vínculos indisponíveis.'}
          {rows && !applications.length && 'Nenhuma aplicação encontrada para esta medição.'}
          <RevisionLinks inspect={inspect} sheetId={sheetId} revisions={revisions}
            events={applications.flatMap(item => item.events)} />
          {applications.map(({ id, row, status, events, number }) => {
            const link = row && heatInventoryLink(row, companyId, workspaceId);
            return (
              <Box component="section" key={id} sx={{ pt: 3, borderTop: 1, borderColor: 'divider' }}>
                <Box component="strong">{link?.label ?? 'Vínculo'} · </Box>
                {link?.href ? (
                  <Box component="a" href={link.href} target="_blank" rel="noopener noreferrer"
                    sx={{ color: 'text.primary', textDecoration: 'underline' }}>{row?.name} ↗</Box>
                ) : row?.name ?? id}
                <Typography fontWeight={700} mt={2}>{rows ? status : 'Situação indisponível'}</Typography>
                <ApplicationEvents events={events} activeNumber={number} />
              </Box>
            );
          })}
        </DialogContent>
        <SModalButtons sx={{ m: 0, p: 4 }} buttons={[
          { text: 'Fechar', appearance: 'glass', onClick: () => setOpen(false) },
        ]} />
      </Dialog>
    )}
  </>;
}
