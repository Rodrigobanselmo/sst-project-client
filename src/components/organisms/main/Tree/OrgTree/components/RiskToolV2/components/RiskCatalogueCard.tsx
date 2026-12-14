import React, {
  Children,
  ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { alpha, Box, Button, Typography } from '@mui/material';

/** Shared reading surface for linked catalogue entries and pending suggestions. */
export function RiskCatalogueCard({
  text,
  header,
  actions,
  compactActions = false,
  pending = false,
  frameless = false,
  collapsedLines = 3,
}: {
  text: string;
  header?: ReactNode;
  actions?: ReactNode;
  compactActions?: boolean;
  pending?: boolean;
  frameless?: boolean;
  collapsedLines?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [clipped, setClipped] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const check = () => {
      if (!expanded)
        setClipped(element.scrollHeight > element.clientHeight + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, expanded, collapsedLines]);
  return (
    <Box
      sx={{
        mt: 4,
        width: '100%',
        minWidth: 0,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '12px',
        bgcolor: 'background.paper',
        color: 'text.main',
        overflow: 'hidden',
        ...(frameless
          ? {
              border: 0,
              borderRadius: 0,
              bgcolor: 'transparent',
              overflow: 'visible',
            }
          : {}),
        ...(pending
          ? {
              bgcolor: (theme) =>
                alpha(
                  theme.palette.info.main,
                  theme.palette.mode === 'dark' ? 0.1 : 0.05,
                ),
              borderColor: (theme) =>
                alpha(
                  theme.palette.mode === 'dark'
                    ? '#90caf9'
                    : theme.palette.info.main,
                  0.55,
                ),
              borderStyle: 'dashed',
            }
          : {}),
      }}
    >
      <Box
        sx={{
          p: frameless ? 0 : 5,
          ...(compactActions && actions && !frameless ? { pb: 1 } : {}),
        }}
      >
        {header && <Box sx={{ mb: 3 }}>{header}</Box>}
        <Typography
          ref={ref}
          id={id}
          sx={{
            fontSize: 12,
            lineHeight: 1.5,
            color: 'text.main',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            ...(!expanded
              ? {
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: collapsedLines,
                  overflow: 'hidden',
                }
              : {}),
          }}
        >
          {text}
        </Typography>
        {(clipped || expanded) && (
          <Button
            size="small"
            variant="text"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={(event) => {
              event.stopPropagation();
              setExpanded(!expanded);
            }}
            sx={{
              mt: 2,
              p: 0,
              minWidth: 0,
              textTransform: 'none',
              fontSize: 11,
              color: (theme) =>
                theme.palette.mode === 'dark' ? '#90CAF9' : '#1565C0',
            }}
          >
            {expanded ? 'Recolher texto' : 'Ver texto completo'}
          </Button>
        )}
      </Box>
      {actions && (
        <Box
          onClick={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
          sx={{
            px: 5,
            pt: 0,
            pb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            flexWrap: 'wrap',
            '& button': { maxWidth: '100%' },
            ...(compactActions
              ? {
                  gap: 2,
                  pb: 1,
                  '& .MuiIconButton-root': {
                    width: '24px',
                    height: '24px',
                    minWidth: 0,
                    p: '4px',
                  },
                  '& .MuiIconButton-root .MuiSvgIcon-root': {
                    fontSize: '12.8px !important',
                  },
                }
              : {}),
            ...(frameless ? { px: 0, pt: 2, pb: 0 } : {}),
          }}
        >
          {actions}
        </Box>
      )}
    </Box>
  );
}

export function RiskCatalogueCardList({
  children,
  label,
  separated = false,
}: {
  children: ReactNode;
  label: string;
  separated?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const items = Children.toArray(children);
  const remaining = items.length - 1;
  const singularLabel: Record<string, string> = {
    fontes: 'fonte',
    controles: 'controle',
    recomendações: 'recomendação',
    sugestões: 'sugestão',
  };
  return (
    <Box sx={{ minWidth: 0 }}>
      {(expanded ? items : items.slice(0, 1)).map((item, index) =>
        separated ? (
          <Box
            key={React.isValidElement(item) ? (item.key ?? index) : index}
            sx={
              index > 0
                ? {
                    mt: 4,
                    borderTop: '1px solid',
                    borderColor: (theme) =>
                      alpha(
                        theme.palette.text.primary,
                        theme.palette.mode === 'dark' ? 0.1 : 0.12,
                      ),
                  }
                : undefined
            }
          >
            {item}
          </Box>
        ) : (
          item
        ),
      )}
      {remaining > 0 && (
        <Button
          size="small"
          variant="text"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          sx={{
            mt: 3,
            color: 'text.main',
            textTransform: 'none',
            fontSize: 11,
          }}
        >
          {expanded
            ? 'Mostrar menos'
            : `Ver mais ${remaining} ${remaining === 1 ? singularLabel[label] || label : label}`}
        </Button>
      )}
    </Box>
  );
}
