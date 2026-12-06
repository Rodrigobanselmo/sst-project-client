import ChevronRight from '@mui/icons-material/ChevronRight';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/router';
import { ESOCIAL_EVENT_PAGES } from 'core/constants/esocial-navigation.constants';
import { BulkDispatchPanel } from './BulkDispatchPanel';
import { DeclarationPanel } from './DeclarationPanel';
import { SecondaryDeclarationPanel } from './SecondaryDeclarationPanel';
import type { SecondaryEventType } from './secondary-delivery-model';
export function EsocialEventWorkspace({
  companyId,
  initialEnvironment,
  revision,
  request,
  onOpenDeclaration,
}: {
  companyId: string;
  initialEnvironment: 1 | 2;
  revision?: number;
  request?: { id: string; sequence: number };
  onOpenDeclaration: (id: string) => void;
}) {
  const router = useRouter();
  const event = ESOCIAL_EVENT_PAGES.find(
    (item) => item.id === router.query.event,
  );
  if (!event) return null;
  return (
    <Box component="section" aria-label={event.label}>
      {event.id === 'S-2240' ? (
        <>
          <DeclarationPanel
            key={`${companyId}:${revision || 0}`}
            companyId={companyId}
            initialEnvironment={initialEnvironment}
            requestedRunId={request?.id}
            requestSequence={request?.sequence}
          />
          <Accordion
            disableGutters
            elevation={0}
            sx={{
              mt: 8,
              background: 'transparent',
              '&:before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<ChevronRight />}
              sx={{
                flexDirection: 'row-reverse',
                gap: 4,
                '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
                  transform: 'rotate(90deg)',
                },
              }}
            >
              <Typography color="text.primary" fontWeight={600}>
                Envio em massa — todos os empregados
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <BulkDispatchPanel
                companyId={companyId}
                initialEnvironment={initialEnvironment}
                onOpenDeclaration={onOpenDeclaration}
              />
            </AccordionDetails>
          </Accordion>
        </>
      ) : (
        <SecondaryDeclarationPanel
          companyId={companyId}
          initialEnvironment={initialEnvironment}
          eventType={event.id as SecondaryEventType}
        />
      )}
    </Box>
  );
}
