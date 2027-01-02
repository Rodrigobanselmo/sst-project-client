import { useRef, useEffect, useId, type ReactNode } from 'react';
import { Box, Modal, Stack, Typography } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { SModalButtons, SModalPaper } from 'components/molecules/SModal';
import type { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { SModalHeader } from '@v2/components/organisms/SModal/components/SModalHeader/SModalHeader';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import {
  heatContrastTheme as fieldContrastTheme,
  heatTechnicalColor as activeColor,
} from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-technical-color';

type Props = {
  title: string;
  subtitle: ReactNode;
  navigation: ReactNode;
  arrows: ReactNode;
  page: number;
  children: ReactNode;
  feedback?: ReactNode;
  actions: IModalButton[];
  busy: boolean;
  onClose: () => void;
};

export function FieldAssessmentModal({
  title,
  subtitle,
  navigation,
  arrows,
  page,
  children,
  feedback,
  actions,
  busy,
  onClose,
}: Props) {
  const titleId = useId();
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = content.current;
    if (!box) return;
    const target = box.querySelector<HTMLElement>('nav [aria-current="step"]');
    if (target?.matches(':focus-visible'))
      target.scrollIntoView({ block: 'nearest' });
    else box.scrollTop = 0;
  }, [page]);
  return (
    <ThemeProvider theme={fieldContrastTheme}>
      <Modal open onClose={onClose} sx={{ display: 'flex' }}>
        <SModalPaper
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          p={8}
          sx={{
            ...hierarchyEditorFieldsSx,
            '&& nav .MuiStepLabel-label': { fontWeight: 700 },
            '&& nav .MuiStepButton-root[aria-current] .MuiStepLabel-label': {
              color: activeColor,
            },
            '&& nav button:hover:not(:disabled)': {
              backgroundColor: 'action.hover',
            },
            '&& nav button:focus-visible, && nav button.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: activeColor,
              outlineOffset: '-2px',
              borderRadius: '5px',
            },
            '&& nav button': { scrollMarginBlock: '6px' },
            width: 'min(1400px, calc(100vw - 24px))',
            minWidth: 0,
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: 'calc(100dvh - 24px)',
            borderRadius: '24px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            overflowWrap: 'anywhere',
            color: 'text.primary',
            outline: 'none',
            '& .MuiInputLabel-root:not(.Mui-error)': {
              color: 'text.secondary',
            },
            '& .MuiTypography-h6': { color: 'text.primary' },
          }}
        >
          <Box
            sx={{
              maxHeight: '40dvh',
              flexShrink: 0,
              overflow: 'auto',
              '& > .MuiBox-root:first-of-type': { mb: 3 },
            }}
          >
            <SModalHeader
              onClose={onClose}
              title={
                <Stack spacing={1} sx={{ pr: 18, minWidth: 0, width: '100%' }}>
                  <Typography
                    component="h1"
                    id={titleId}
                    sx={{
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      lineHeight: 1.3,
                    }}
                  >
                    {title}
                  </Typography>
                  <Typography variant="body2">{subtitle}</Typography>
                </Stack>
              }
            />
            <Box sx={{ overflowX: 'auto' }}>{navigation}</Box>
          </Box>
          <Box
            ref={content}
            sx={{ minHeight: 0, minWidth: 0, overflow: 'auto', mt: 3, pr: 2 }}
          >
            {children}
          </Box>
          <Box
            sx={{ flexShrink: 0, maxHeight: '30dvh', overflow: 'auto', pt: 2 }}
          >
            {feedback}
            <Stack
              direction="row"
              flexWrap="wrap"
              gap={4}
              justifyContent="flex-end"
              alignItems="center"
              sx={{ mt: 3 }}
            >
              <SModalButtons
                sx={{ mt: 0, gap: 3, width: 'auto' }}
                loading={busy}
                onClose={onClose}
                buttons={actions}
              />
              {arrows}
            </Stack>
          </Box>
        </SModalPaper>
      </Modal>
    </ThemeProvider>
  );
}
