import { SSearchActionBar } from 'components/atoms/SSearchActionBar';
import { useActionDisplay } from 'core/hooks/useActionDisplay';
import { useLocalRecordActions } from './CharacterizationRecordContext';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import {
  Box,
  ClickAwayListener,
  Paper,
  Popper,
  Tooltip,
  Theme,
} from '@mui/material';
import AddRounded from '@mui/icons-material/AddRounded';
import {
  SActionButton,
  SActionButtonProps,
} from '@v2/components/atoms/SActionButton/SActionButton';

const CompactCommands = createContext(false);
export function RiskCommandBar({
  children,
  search,
}: {
  children: ReactNode;
  search?: ReactNode;
}) {
  const localRecordPreview = useLocalRecordActions();
  const ref = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < 1150),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <CompactCommands.Provider value={compact}>
      <SSearchActionBar
        search={search}
        ref={ref}
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 4,
          minWidth: 0,
          ...(localRecordPreview && {
            flexWrap: 'nowrap',
            overflowX: 'auto',
            '& > *': { flexShrink: 0 },
            '& [data-search-toolbar-actions]': {
              flexWrap: 'nowrap',
              maxWidth: 'none',
            },
            '& .MuiButton-root': { whiteSpace: 'nowrap' },
          }),
        }}
      >
        {children}
      </SSearchActionBar>
    </CompactCommands.Provider>
  );
}
export function RiskCommandButton({
  label,
  icon,
  iconOnly = false,
  ...props
}: Omit<SActionButtonProps, 'children'> & {
  label: string;
  icon: ReactNode;
  iconOnly?: boolean;
}) {
  const responsiveCompact = useContext(CompactCommands);
  const display = useActionDisplay();
  const compact = iconOnly || (!display.explicit && responsiveCompact);
  return (
    <Tooltip title={compact ? label : ''}>
      <span style={{ display: 'inline-flex' }}>
        <SActionButton
          {...props}
          appearance={iconOnly ? 'glass' : 'command'}
          aria-label={label}
          startIcon={compact ? undefined : icon}
          sx={[
            {
              borderRadius: '999px',
              height: 36,
              minWidth: compact ? 36 : 'auto',
              width: compact ? 36 : undefined,
              px: compact ? 0 : 5,
              flexShrink: 0,
              '& .MuiSvgIcon-root': { fontSize: 19 },
            },
            ...(Array.isArray(props.sx)
              ? props.sx
              : props.sx
                ? [props.sx]
                : []),
          ]}
        >
          {compact ? icon : label}
        </SActionButton>
      </span>
    </Tooltip>
  );
}
/** Keep original action components mounted, including their nested editors and selectors. */
export function RiskCommandMenu({
  children,
  label = 'Adicionar risco',
  icon = <AddRounded />,
  iconOnly = false,
}: {
  children: ReactNode;
  label?: string;
  icon?: ReactNode;
  iconOnly?: boolean;
}) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!anchor) return;
    const frame = requestAnimationFrame(() =>
      panel.current
        ?.querySelector<HTMLButtonElement>('button:not(:disabled)')
        ?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [anchor]);
  return (
    <ClickAwayListener onClickAway={() => setAnchor(null)}>
      <Box
        sx={{ display: 'inline-flex' }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setAnchor(null);
            anchor?.focus();
          }
        }}
      >
        <RiskCommandButton
          label={label}
          icon={icon}
          iconOnly={iconOnly}
          aria-haspopup="dialog"
          aria-expanded={!!anchor}
          aria-controls={anchor ? id : undefined}
          onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        />
        <Popper
          open={!!anchor}
          anchorEl={anchor}
          keepMounted
          placement="bottom-start"
          sx={{ zIndex: 1300 }}
          modifiers={[{ name: 'preventOverflow', options: { padding: 12 } }]}
        >
          <Paper
            ref={panel}
            id={id}
            role="dialog"
            aria-label={label}
            sx={{
              mt: 3,
              p: 6,
              borderRadius: '20px',
              border: '1px solid',
              borderColor: 'divider',
              boxSizing: 'border-box',
              maxHeight: '70vh',
              overflowY: 'auto',
              width: 380,
              maxWidth: 'calc(100vw - 24px)',
              '& > div': {
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: 4,
              },
              '& button': { maxWidth: '100%' },
            }}
          >
            {children}
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
}

/** Same search geometry across sibling editor command bars. */
export const editorCommandSearchSx = {
  '&&': { width: '100%' },
  '&&&& .MuiOutlinedInput-root': {
    borderRadius: 0,
    height: 38,
    backgroundColor: 'transparent',
    boxShadow: 'none',
    fontSize: 13,
    px: 1,
    borderBottom: '1px solid',
    borderColor: 'divider',
    transition: 'border-color 150ms ease',
  },
  '&&&& .MuiOutlinedInput-notchedOutline': { border: 0 },
  '&&&& .MuiOutlinedInput-root:hover': { borderColor: 'text.secondary' },
  '&&&& .MuiOutlinedInput-root.Mui-focused': {
    borderColor: 'primary.main',
    boxShadow: (theme: Theme) => `0 1px 0 ${theme.palette.primary.main}`,
  },
};
export const editorCommandSearchBoxSx = {
  minWidth: 160,
  maxWidth: { xs: '100%', sm: 280 },
  flex: { xs: '1 1 100%', sm: '0 1 280px' },
};
