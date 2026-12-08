/**
 * Presets visuais do módulo Modelo Documento.
 * Opt-in local — não altera STagButton, STabs, STable nem o tema global.
 */

import { actionButtonSx } from '@v2/components/atoms/SActionButton/SActionButton.styles';
import { Theme } from '@mui/material/styles';

import {
  brandIdentityFillHoverSx,
  brandIdentityFillSx,
} from 'configs/theme/brand-identity-fill';

const identityOnPaint = {
  color: 'primary.identityOn',
  '& .text_main, & .icon_main, & .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'primary.identityOn',
  },
} as const;

/** Fill de identidade: texto e ícone sempre identityOn (nunca branco no amarelo). */
export const documentModelIdentityActionButtonSx = {
  ...brandIdentityFillSx,
  ...identityOnPaint,
  border: '1px solid',
  boxShadow: 'none',
  filter: 'none',
  '&:hover': {
    ...brandIdentityFillHoverSx,
    ...identityOnPaint,
    filter: 'none',
  },
  '&&': identityOnPaint,
} as const;

/** “+” de adicionar seção no editor — identidade, sem verde de sucesso. */
export const documentModelAddSectionButtonSx = {
  ...documentModelIdentityActionButtonSx,
  borderRadius: '999px',
  '& .text_main': { color: 'primary.identityOn' },
} as const;

/** Ícone/texto do STagButton herdam a cor do chip — sem amarelo isolado. */
export const documentModelClassicEditorInheritIconProps = {
  sx: { color: 'inherit' },
} as const;

export const documentModelClassicEditorInheritTextProps = {
  sx: { color: 'inherit' },
} as const;

function classicEditorChipPaint(color: string) {
  return {
    borderRadius: '999px',
    color,
    '&& .text_main, && .icon_main, && .MuiIcon-root, && .MuiSvgIcon-root, && svg':
      {
        color,
      },
  } as const;
}

/** Chips outlined da barra clássica do parágrafo (Estrutura / tipo). */
export const documentModelClassicEditorPrimaryChipSx =
  classicEditorChipPaint('primary.identityOn');

/** Conteúdo + e seletor de tipo (borda info). */
export const documentModelClassicEditorInfoChipSx =
  classicEditorChipPaint('info.dark');

/** Duplicar + (borda success). */
export const documentModelClassicEditorSuccessChipSx =
  classicEditorChipPaint('success.dark');

const dirtyOnPaint = {
  color: 'primary.identityOn',
  '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'primary.identityOn',
  },
} as const;

/**
 * Dirty/atenção: laranja de escala já existente (`scale.mediumHigh` / `graph.orange`).
 * `warning.main` é o amarelo institucional — não distingue do estado normal.
 */
export const documentModelDirtyActionButtonSx = {
  backgroundColor: 'scale.mediumHigh',
  border: '1px solid',
  borderColor: 'scale.mediumHigh',
  boxShadow: 'none',
  filter: 'none',
  ...dirtyOnPaint,
  '&:hover': {
    backgroundColor: 'scale.mediumHigh',
    borderColor: 'scale.mediumHigh',
    filter: 'brightness(0.88)',
    ...dirtyOnPaint,
  },
  '&&': dirtyOnPaint,
} as const;

/** Mapeia só a pintura. Não altera a condição de dirty (`error` / `error.main`). */
export function getDocumentModelSaveActionButtonSx(saveActionColor: string) {
  return saveActionColor === 'error.main' || saveActionColor === 'error'
    ? documentModelDirtyActionButtonSx
    : documentModelIdentityActionButtonSx;
}

const destructiveOnPaint = {
  color: 'error.main',
  '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'error.main',
  },
} as const;

/** Excluir: outlined error sóbrio. Não usar no estado dirty. */
export const documentModelDestructiveButtonSx = {
  borderRadius: '999px',
  backgroundColor: 'transparent',
  border: '1px solid',
  borderColor: 'error.main',
  boxShadow: 'none',
  filter: 'none',
  ...destructiveOnPaint,
  '&:hover': {
    backgroundColor: 'error.main',
    color: 'error.contrastText',
    borderColor: 'error.main',
    filter: 'none',
    '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
      color: 'error.contrastText',
    },
  },
  '&&': destructiveOnPaint,
} as const;

/** Laterais da aba Documento: mesma largura/altura, texto em duas linhas. */
export const documentModelSidebarActionButtonSx = {
  borderRadius: '16px',
  height: 'auto',
  minHeight: 52,
  width: '100%',
  m: 0,
  ml: 0,
  px: 4,
  py: 2,
  whiteSpace: 'normal',
  lineHeight: 1.25,
  justifyContent: 'flex-start',
  textAlign: 'left',
  fontWeight: 600,
} as const;

export const documentModelSidebarActionBoxSx = {
  width: '100%',
  ml: 0,
} as const;

export const documentModelIdentityPillSx = {
  backgroundColor: 'primary.identityBackground',
  color: 'primary.identityOn',
  border: '1px solid',
  borderColor: 'primary.border',
} as const;

export const documentModelNeutralPillSx = {
  backgroundColor: 'background.box',
  color: 'text.primary',
  border: '1px solid',
  borderColor: 'divider',
} as const;

export const documentModelNeutralChipSx = {
  backgroundColor: 'background.box',
  color: 'text.primary',
  border: '1px solid',
  borderColor: 'divider',
} as const;

export function getDocumentModelFilterPillSx(isActive: boolean) {
  const paint = (theme: Theme) =>
    actionButtonSx(theme, isActive ? 'brand-light' : 'glass');
  return {
    ...documentModelNeutralPillSx,
    backgroundColor: (theme: Theme) => paint(theme)['&&'].backgroundColor,
    color: (theme: Theme) => paint(theme)['&&'].color,
    borderColor: (theme: Theme) => paint(theme)['&&'].borderColor,
    '&:hover': (theme: Theme) => paint(theme)['&&:hover, &&:active'],
    '&:focus-visible': {
      outline: '2px solid',
      outlineColor: 'primary.main',
      outlineOffset: 2,
    },
  };
}

export const documentModelFilterPillBaseSx = {
  appearance: 'none',
  cursor: 'pointer',
  borderRadius: '999px',
  fontSize: 12,
  fontWeight: 600,
  px: 6,
  py: '6px',
  whiteSpace: 'nowrap',
} as const;

export const documentModelScopePillBaseSx = {
  ...documentModelFilterPillBaseSx,
  fontWeight: 700,
} as const;

export const documentModelWizardTabsSx = {
  mb: 8,
  '& .MuiTabs-indicator': { display: 'none' },
  '& .MuiTabs-flexContainer': { gap: '6px' },
  '& .MuiTab-root': {
    color: 'text.secondary',
    fontWeight: 500,
    borderRadius: '999px',
    minHeight: 38,
    textTransform: 'none',
    px: 10,
    '&.Mui-selected': {
      backgroundColor: 'background.box',
      color: (theme: { palette: { mode: string } }) =>
        theme.palette.mode === 'light' ? 'text.primary' : 'primary.main',
      fontWeight: 700,
    },
  },
} as const;

export const documentModelEditorToggleGroupSx = {
  borderRadius: '999px',
  overflow: 'hidden',
  border: '1px solid',
  borderColor: 'divider',
  p: '3px',
  '& .MuiToggleButton-root': {
    color: 'text.secondary',
    border: '0 !important',
    borderRadius: '999px !important',
    fontWeight: 500,
    textTransform: 'none',
    px: 6,
    '&.Mui-selected': {
      backgroundColor: 'background.box',
      color: (theme: Theme) =>
        theme.palette.mode === 'dark'
          ? theme.palette.primary.main
          : theme.palette.text.primary,
      fontWeight: 700,
      '&:hover': { backgroundColor: 'background.box' },
    },
    '&:hover': { backgroundColor: 'action.hover' },
  },
} as const;

const v2ToolbarNeutralOnPaint = {
  color: 'text.secondary',
  '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'inherit',
  },
} as const;

const v2ToolbarHoverOnPaint = {
  color: 'text.primary',
  '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'inherit',
  },
} as const;

const v2ToolbarActiveOnPaint = {
  color: 'primary.identityOn',
  '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'primary.identityOn',
  },
} as const;

const v2ToolbarDisabledOnPaint = {
  color: 'text.disabled',
  '& .MuiIcon-root, & .MuiSvgIcon-root, & svg': {
    color: 'text.disabled',
  },
} as const;

/** Botão outlined/contained da toolbar V2 — neutro em repouso, identidade só se ativo. */
export const documentModelV2ToolbarButtonSx = {
  borderRadius: '999px',
  boxShadow: 'none',
  filter: 'none',
  textTransform: 'none',
  '&&': {
    borderColor: 'background.border',
    backgroundColor: 'background.paper',
    ...v2ToolbarNeutralOnPaint,
  },
  '&&:hover, &&:focus-visible': {
    borderColor: 'primary.border',
    backgroundColor: 'background.box',
    boxShadow: 'none',
    filter: 'none',
    ...v2ToolbarHoverOnPaint,
  },
  '&&.MuiButton-contained': {
    backgroundColor: 'primary.identityBackground',
    borderColor: 'primary.border',
    boxShadow: 'none',
    filter: 'none',
    ...v2ToolbarActiveOnPaint,
  },
  '&&.MuiButton-contained:hover, &&.MuiButton-contained:focus-visible': {
    backgroundColor: 'primary.identityBackgroundHover',
    borderColor: 'primary.border',
    boxShadow: 'none',
    filter: 'none',
    ...v2ToolbarActiveOnPaint,
  },
  '&&.Mui-disabled': {
    backgroundColor: 'background.disabled',
    borderColor: 'background.border',
    opacity: 1,
    ...v2ToolbarDisabledOnPaint,
  },
} as const;

/** Ícone da toolbar V2 — mesma família do outlined, sem cinza apagado. */
export const documentModelV2ToolbarIconButtonSx = {
  border: '1px solid',
  borderRadius: '999px',
  boxShadow: 'none',
  filter: 'none',
  '&&': {
    borderColor: 'background.border',
    backgroundColor: 'background.paper',
    ...v2ToolbarNeutralOnPaint,
  },
  '&&:hover, &&:focus-visible': {
    borderColor: 'primary.border',
    backgroundColor: 'background.box',
    filter: 'none',
    ...v2ToolbarHoverOnPaint,
  },
  '&&.Mui-disabled': {
    backgroundColor: 'background.disabled',
    borderColor: 'background.border',
    opacity: 1,
    ...v2ToolbarDisabledOnPaint,
  },
} as const;

/** Select da toolbar V2 (tipo, tamanho, linha). */
export const documentModelV2ToolbarSelectSx = {
  '&&': {
    color: 'text.secondary',
    backgroundColor: 'background.paper',
  },
  '&& .MuiSelect-select': {
    color: 'text.secondary',
  },
  '&& .MuiSelect-icon': {
    color: 'text.secondary',
  },
  '&& .MuiOutlinedInput-notchedOutline': {
    borderColor: 'background.border',
  },
  '&&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'primary.border',
  },
  '&&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: 'primary.border',
  },
  '&&.Mui-disabled': {
    color: 'text.disabled',
    opacity: 1,
    backgroundColor: 'background.disabled',
  },
  '&&.Mui-disabled .MuiSelect-select': {
    color: 'text.disabled',
    WebkitTextFillColor: 'unset',
  },
  '&&.Mui-disabled .MuiSelect-icon': {
    color: 'text.disabled',
  },
  '&&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
    borderColor: 'background.border',
  },
} as const;

/**
 * Escape do `outlinedPrimary` / `IconButton` default do tema.
 * Sem isso, `softBackground`+`onSoftBackground` (oliva) e `action.active`
 * (ícone 56%) vencem qualquer sx de ancestral.
 */
export const documentModelV2ToolbarControlColor = 'inherit' as const;

/**
 * `&&` no sx de ancestral NÃO pinta o filho: o Emotion dobra a classe do
 * wrapper (`.css-pai.css-pai .MuiButton-root`), que não existe no botão.
 * Manter só como documentação do contrato; aplicar os presets no controle.
 */
export const documentModelV2ToolbarChromeSx = {
  '& .MuiButton-root': documentModelV2ToolbarButtonSx,
  '& .MuiIconButton-root': documentModelV2ToolbarIconButtonSx,
  '& .MuiOutlinedInput-root': documentModelV2ToolbarSelectSx,
  '& .MuiTypography-root': {
    color: 'text.secondary',
  },
} as const;

/** Superfície da folha clássica (preview do documento, não chrome). */
export const documentModelClassicSheetSx = {
  bgcolor: 'common.white',
  color: 'text.primary',
  borderRadius: 1,
  overflow: 'hidden',
  mx: 8,
  mb: 8,
  boxShadow: '0 0 0 1px rgba(0,0,0,0.08)',
} as const;

export const documentModelTableStepSurfaceSx = {
  bgcolor: 'background.default',
  borderRadius: '20px',
  p: { xs: 6, md: 10 },
  border: '1px solid',
  borderColor: 'divider',
} as const;

/** Chrome scoped to this flow; deliberately excludes the document's paper/content. */
export const documentModelModalSx = {
  borderRadius: '28px',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: '0 24px 80px rgba(0,0,0,0.24)',
  p: { xs: 8, md: 12 },
  '& > .MuiBox-root:last-child': { flexShrink: 0 },
  '& .MuiOutlinedInput-root': { borderRadius: '14px' },
  '& .MuiButton-root': { borderRadius: '999px' },
  '& > .MuiBox-root:first-child': { mb: 8, gap: 6, alignItems: 'center' },
  '& > .MuiBox-root:first-child > .MuiBox-root > .MuiTypography-root': {
    fontWeight: 400,
  },
  '& > .MuiBox-root:first-child .MuiIconButton-root': { flexShrink: 0 },
  '& .MuiPaginationItem-root': { borderRadius: '999px' },
} as const;

export const documentModelTableChromeSx = {
  minWidth: 0,
  '& .MuiTypography-h4': { fontWeight: 400, fontSize: 24, mb: 10 },
  '& .table_grid': { borderRadius: '16px', boxShadow: 'none' },
  '& .table_grid + .table_grid': { mt: 3 },
  '& .MuiOutlinedInput-root': { borderRadius: '14px' },
  '& .MuiTabs-root': documentModelWizardTabsSx,
  '& .MuiPaginationItem-root': { borderRadius: '999px' },
} as const;

export const documentModelFooterSx = {
  pt: 8,
  borderTop: '1px solid',
  borderColor: 'divider',
  gap: 4,
} as const;
