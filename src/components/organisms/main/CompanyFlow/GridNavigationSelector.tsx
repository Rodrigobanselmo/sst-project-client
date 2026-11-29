import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import {
  Box,
  Button,
  ButtonBase,
  InputAdornment,
  Popover,
  TextField,
  Typography,
} from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { alpha } from '@mui/material/styles';
import { SvgIconComponent } from '@mui/icons-material';
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
export type GridNavigationItem = {
  id: string;
  label: string;
  href: string;
  icon: SvgIconComponent;
  shallow?: boolean;
};
export function GridNavigationSelector({
  items,
  activeId,
  title,
  id,
}: {
  items: GridNavigationItem[];
  activeId: string | null;
  title: string;
  id: string;
}) {
  const router = useRouter();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState('');
  const close = () => {
    setAnchor(null);
    setSearch('');
  };
  useEffect(() => {
    setAnchor(null);
    setSearch('');
  }, [router.asPath]);
  const active = items.find((item) => item.id === activeId);
  const visible = items.filter((item) =>
    normalize(item.label).includes(normalize(search.trim())),
  );
  const open = Boolean(anchor);
  return (
    <Box component="nav" aria-label={title} sx={{ py: 4 }}>
      <Button
        id={`${id}-switcher`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        startIcon={<AppsRounded />}
        endIcon={
          <KeyboardArrowDownRounded
            sx={{
              transform: open ? 'rotate(180deg)' : 'none',
              transition: 'transform 160ms',
            }}
          />
        }
        sx={{
          borderRadius: '999px',
          minHeight: 44,
          px: 9,
          gap: 3,
          textTransform: 'none',
          fontSize: 16,
          fontWeight: 600,
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          '&:hover': {
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
            borderColor: 'primary.main',
          },
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 3,
          },
        }}
      >
        {active?.label ?? title}
      </Button>
      <Popover
        open={open}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        marginThreshold={12}
        PaperProps={{
          id: `${id}-panel`,
          role: 'dialog',
          'aria-labelledby': `${id}-title`,
          sx: {
            mt: 4,
            width: 640,
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: 'calc(100dvh - 32px)',
            p: { xs: 8, sm: 12 },
            borderRadius: '28px',
            border: '1px solid',
            borderColor: 'divider',
            backgroundImage: 'none',
            boxShadow: '0 20px 64px rgba(0,0,0,0.24)',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            mb: 10,
          }}
        >
          <Typography
            id={`${id}-title`}
            component="h2"
            sx={{
              fontSize: 20,
              fontWeight: 600,
              flexGrow: 1,
              color: 'text.primary',
            }}
          >
            {title}
          </Typography>
          <TextField
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Encontrar área…"
            size="small"
            inputProps={{ 'aria-label': 'Encontrar área da empresa' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{
              width: { xs: '100%', sm: 240 },
              '& .MuiOutlinedInput-root': { borderRadius: '999px' },
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              sm: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 5,
          }}
        >
          {visible.map((item) => {
            const Icon = item.icon;
            const selected = item.id === activeId;
            return (
              <ButtonBase
                key={item.id}
                component={NextLink}
                href={item.href}
                shallow={item.shallow}
                onClick={close}
                data-nav-id={item.id}
                data-nav-active={selected ? 'true' : 'false'}
                aria-current={selected ? 'page' : undefined}
                sx={{
                  display: 'flex',
                  position: 'relative',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'flex-start',
                  gap: 5,
                  textAlign: 'left',
                  minHeight: 88,
                  p: 8,
                  borderRadius: '20px',
                  border: '1px solid',
                  borderColor: selected ? 'primary.main' : 'divider',
                  color: selected ? 'primary.main' : 'text.primary',
                  bgcolor: (theme) =>
                    alpha(theme.palette.primary.main, selected ? 0.12 : 0.025),
                  transition: 'background-color 160ms, border-color 160ms',
                  '&:hover': {
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                    borderColor: 'primary.main',
                  },
                  '&.Mui-focusVisible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: 2,
                  },
                }}
              >
                <Icon sx={{ fontSize: 24, flexShrink: 0 }} />
                <Typography
                  component="span"
                  sx={{
                    fontSize: { xs: 13, sm: 14 },
                    minWidth: 0,
                    overflowWrap: 'anywhere',
                    color: 'inherit',
                    fontWeight: selected ? 600 : 500,
                    lineHeight: 1.4,
                    flexGrow: 1,
                  }}
                >
                  {item.label}
                </Typography>
                {selected && (
                  <CheckRounded
                    sx={{
                      fontSize: 18,
                      flexShrink: 0,
                      position: { xs: 'absolute', sm: 'static' },
                      top: 12,
                      right: 12,
                    }}
                  />
                )}
              </ButtonBase>
            );
          })}
        </Box>
        {!visible.length && (
          <Typography role="status" sx={{ py: 12, color: 'text.secondary' }}>
            Nenhuma opção encontrada.
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 4,
            mt: 9,
          }}
        >
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
            Selecione uma opção para continuar
          </Typography>
          <Button
            onClick={close}
            size="small"
            sx={{ borderRadius: '999px', textTransform: 'none', px: 6 }}
          >
            Fechar
          </Button>
        </Box>
      </Popover>
    </Box>
  );
}
