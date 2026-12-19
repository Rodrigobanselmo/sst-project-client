import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Alert, Box, GlobalStyles, Portal, Snackbar } from '@mui/material';
import { useAccess } from 'core/hooks/useAccess';
import { api } from 'core/services/apiClient';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  getExceptionState,
  actionDisplayPageKey,
  setExceptionState,
  toggleException,
  useExceptionState,
} from 'core/hooks/actionDisplayExceptions';
import { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material';
import FormatListBulletedOutlined from '@mui/icons-material/FormatListBulletedOutlined';
import CheckRounded from '@mui/icons-material/CheckRounded';
import {
  ActionDisplay,
  setActionDisplay,
  useActionDisplay,
} from 'core/hooks/useActionDisplay';

const options: { value: ActionDisplay; label: string }[] = [
  { value: 'icons-text', label: 'Ícones e textos' },
  { value: 'icons', label: 'Somente ícones' },
  { value: 'text', label: 'Somente textos' },
];
export function ActionDisplayControl() {
  const { mode } = useActionDisplay();
  const { isMaster } = useAccess();
  const router = useRouter();
  const pageKey = actionDisplayPageKey(router.pathname, router.query);
  const exceptions = useExceptionState();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let active = true;
    setExceptionState({
      pageKey,
      ids: [],
      draft: [],
      revision: 0,
      editing: false,
      ready: false,
    });
    const load = () =>
      api
        .get('/ui/action-display-exceptions', { params: { pageKey } })
        .then(({ data }) => {
          if (active && !getExceptionState().editing)
            setExceptionState({
              ids: data.actionIds,
              revision: data.revision,
              ready: true,
            });
          if (active) setError('');
        })
        .catch(() => {
          if (active)
            setError('Não foi possível carregar as exceções desta tela.');
        });
    setError('');
    void load();
    // Other users receive changes on focus; never replace an unsaved draft.
    const focus = () => {
      if (!document.querySelector('[data-editing-action-exceptions]'))
        void load();
    };
    window.addEventListener('focus', focus);
    const refresh = window.setInterval(focus, 30000);
    return () => {
      active = false;
      window.clearInterval(refresh);
      window.removeEventListener('focus', focus);
    };
  }, [pageKey]);
  useEffect(() => {
    if (!exceptions.editing || !isMaster) return;
    const select = (event: MouseEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-action-display-id]')
          : null;
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (event.detail === 0) toggleException(target.dataset.actionDisplayId!);
    };
    const blockPointer = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-action-display-id]')
      ) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        const target = (event.target as Element).closest<HTMLElement>(
          '[data-action-display-id]',
        );
        toggleException(target!.dataset.actionDisplayId!);
      }
    };
    const blockKeys = (event: KeyboardEvent) => {
      if (
        event.key !== 'Tab' &&
        event.target instanceof Element &&
        event.target.closest('[data-action-display-id]')
      ) {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Enter' || event.key === ' ')
          toggleException(
            event.target.closest<HTMLElement>('[data-action-display-id]')!
              .dataset.actionDisplayId!,
          );
      }
    };
    document.addEventListener('click', select, true);
    document.addEventListener('pointerdown', blockPointer, true);
    document.addEventListener('keydown', blockKeys, true);
    return () => {
      document.removeEventListener('click', select, true);
      document.removeEventListener('pointerdown', blockPointer, true);
      document.removeEventListener('keydown', blockKeys, true);
    };
  }, [exceptions.editing, isMaster]);
  useEffect(() => {
    if (!isMaster && exceptions.editing) setExceptionState({ editing: false });
  }, [isMaster, exceptions.editing]);
  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put('/ui/action-display-exceptions', {
        pageKey,
        actionIds: exceptions.draft,
        revision: exceptions.revision,
      });
      if (getExceptionState().pageKey !== pageKey) return;
      setExceptionState({
        ids: data.actionIds,
        revision: data.revision,
        editing: false,
      });
      setSaved(true);
    } catch (cause: any) {
      setError(
        cause?.response?.status === 409
          ? 'Outro master alterou estas exceções. Cancele e recarregue antes de editar novamente.'
          : 'Não foi possível salvar. Suas escolhas foram mantidas para tentar novamente.',
      );
    } finally {
      setSaving(false);
    }
  };
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <GlobalStyles
        styles={(theme) => ({
          '[data-action-exception-selected]': {
            outline: `1px dashed ${theme.palette.text.secondary}`,
            outlineOffset: '3px',
            position: 'relative',
            cursor: 'pointer',
            pointerEvents: 'auto !important',
          },
          '[data-action-exception-selected="true"]': {
            outline: `3px solid ${theme.palette.primary.main}`,
            outlineOffset: '3px',
            '&::after': {
              content: '"✓"',
              position: 'absolute',
              top: '-12px',
              right: '-9px',
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
              fontSize: '14px',
              fontWeight: 800,
              lineHeight: '20px',
              textAlign: 'center',
              zIndex: 2,
            },
          },
        })}
      />
      {exceptions.editing && isMaster && (
        <Portal>
          <Box
            data-editing-action-exceptions="true"
            role="region"
            aria-label="Definir exceções de exibição"
            sx={{
              position: 'fixed',
              top: 76,
              right: 24,
              width: 380,
              zIndex: 1500,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '20px',
              p: 8,
              maxWidth: 'calc(100vw - 32px)',
              boxShadow: 4,
            }}
          >
            <Box sx={{ mb: 4 }}>
              <Box component="strong" sx={{ display: 'block', mb: 3 }}>
                Definir exceções desta tela
              </Box>
              Clique nos botões com contorno pontilhado. Os marcados com ✓
              manterão ícone e texto. Clique novamente para desmarcar.
              <Box
                role="status"
                aria-live="polite"
                sx={{ mt: 4, fontWeight: 700, color: 'primary.main' }}
              >
                {exceptions.draft.length} controles selecionados
              </Box>
            </Box>
            {error && (
              <Alert severity="error" sx={{ mb: 4 }}>
                {error}
              </Alert>
            )}
            <Box sx={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
              <SActionButton
                appearance="brand-light"
                disabled={saving}
                onClick={() =>
                  setExceptionState({ editing: false, draft: exceptions.ids })
                }
              >
                Cancelar
              </SActionButton>
              <SActionButton
                appearance="brand-heavy"
                loading={saving}
                onClick={save}
              >
                Salvar exceções
              </SActionButton>
            </Box>
          </Box>
        </Portal>
      )}
      <Snackbar
        open={saved}
        autoHideDuration={5000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success">
          Exceções salvas para todos os usuários nesta tela.
        </Alert>
      </Snackbar>

      <Tooltip title="Apresentação dos comandos">
        <IconButton
          aria-label="Apresentação dos comandos"
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
          aria-controls={anchor ? 'action-display-menu' : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ width: 36, height: 36, color: 'text.primary' }}
        >
          <FormatListBulletedOutlined />
        </IconButton>
      </Tooltip>
      <Menu
        id="action-display-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            backgroundImage: 'none',
          },
        }}
        MenuListProps={{ 'aria-label': 'Apresentação dos comandos' }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            role="menuitemradio"
            aria-checked={mode === option.value}
            selected={mode === option.value}
            onClick={() => {
              setActionDisplay(option.value);
              setAnchor(null);
            }}
          >
            <ListItemIcon>
              {mode === option.value && <CheckRounded fontSize="small" />}
            </ListItemIcon>
            <ListItemText
              primaryTypographyProps={{
                sx: { color: 'text.primary', fontSize: 13 },
              }}
            >
              {option.label}
            </ListItemText>
          </MenuItem>
        ))}
        {isMaster && (
          <MenuItem
            disabled={!exceptions.ready || exceptions.editing}
            onClick={() => {
              setError('');
              setExceptionState({ editing: true, draft: [...exceptions.ids] });
              setAnchor(null);
            }}
          >
            Definir exceções
          </MenuItem>
        )}
        {error && !exceptions.editing && <MenuItem disabled>{error}</MenuItem>}
      </Menu>
    </>
  );
}
