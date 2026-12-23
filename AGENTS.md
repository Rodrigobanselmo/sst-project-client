# Frontend conventions

Read the existing project conventions in `CLAUDE.md` before changing this client.

## MUI spacing

This project customizes `theme.spacing(n)` in `src/configs/theme/index.ts` to `0.125 * n rem`. With the current 16px root, **one spacing unit is 2px**, not MUI's default 8px. For example, `Stack spacing={8}`, `sx={{ gap: 8 }}` and `sx={{ p: 8 }}` mean 16px. Explicit lengths such as `'16px'` are also supported. This rule applies to spacing-aware properties, not every numeric CSS property.

Check the real theme before choosing margin, padding or gap. Keep room for floating labels, helper text, validation messages and dialog actions. Verify affected forms at desktop and narrow widths. Do not change the global spacing scale to fix a local layout.

## Civil dates

Use the existing MUI calendar with an explicit `DD/MM/YYYY` display for Brazilian civil dates. A native `type="date"` can render month/day/year according to Chromium or the operating system even with a Portuguese app locale. The SST/eSocial fields use `SstDateField` with an ISO `YYYY-MM-DD` contract and a form validity guard. Partial or impossible drafts must block submission without retaining an older valid ISO. Do not convert civil days through UTC or `toISOString()`, and do not fix a date mismatch only in a screenshot or test label.

## Operational action buttons

For new operational screens and revised action buttons, use `SActionButton` from `@v2/components/atoms/SActionButton/SActionButton`. Do not select the visual weight solely from MUI `variant` or repeat local brand styles.

- Default `appearance="glass"`: Liquid Glass for routine and auxiliary actions, including Fechar. Cancelar/Voltar use brand-light.
- `appearance="brand-light"`: marca leve (also suave/mais leve) for justified intermediate emphasis, such as complementary navigation. Black background in dark mode; soft company-brand background with readable text in light mode.
- `appearance="brand-heavy"`: marca pesada (also forte/mais pesada) only for the principal action. A consultation modal need not have any heavy action.
- Colors resolve from the active company theme. Never hardcode yellow or replace semantic risk/status colors with brand colors.
- The component supports native button props, icons, `disabled`, `loading`, `ref` and `sx`. Use `sx` for local geometry, not to recreate one of the three visual weights. `loading` disables the action and exposes `aria-busy`; native focus and keyboard behavior remain available.
- The risk-link modal in the action plan is the reference: complementary navigation is brand-light; closing is glass. Existing screens are migrated when revised, not by a global MUI override.
- Theme regression check (existing esbuild, no extra dependency): `node_modules/.bin/esbuild src/@v2/components/atoms/SActionButton/SActionButton.spec.ts --bundle --platform=node --packages=external --outfile=/tmp/sst-action-button-spec.cjs`, then `NODE_PATH="$PWD/node_modules" node /tmp/sst-action-button-spec.cjs`.

## Modal footer enforcement

- Modal footer actions must use `SModalButtons` (or its company alias), backed by the shared `SActionButton` and `modalActionAppearance` policy. Do not recreate legacy button fills locally.
- Cancelar and Voltar: brand-light (pure black in dark mode, soft active-company brand in light mode). Fechar: glass. Principal confirmation such as Salvar/Criar: brand-heavy. Preserve explicit semantic/destructive colors.
- When changing a screen/modal, inspect its visible actions as part of the change, including nested modals; the user must not need to request this review separately. No hardcoded company colors.

## Form hierarchy when revising a modal

- Form section headings use strong primary text (white in dark mode) with regular weight (400); use spacing and grouping to distinguish them from field hints. Reserve bold for higher-level headings or explicit exceptions. Do not render group titles with placeholder styling.
- Within the same form, use one label placement consistently. The professional registration reference uses floating labels inside the outline for personal data and professional council fields; examples stay secondary and error messages retain semantic colors.
- Review nested editors and auxiliary add actions together with the parent form. Keep placeholders readable, preserve required markers, and do not replace labels with placeholders.

## Seletores circulares — diretriz permanente do usuário

- Nas telas novas e nos controles revisados, usar seletores circulares: anel vazio quando desmarcado e círculo com bolinha interna quando marcado. Não usar quadrados nem check no lugar da bolinha.
- Preservar a semântica e o teclado de checkbox em seleção múltipla; aparência circular não transforma o grupo em radio exclusivo. Estado parcial pode usar círculo com traço interno.
- Componente reutilizável: `SCircularCheckbox` em `src/@v2/components/atoms/SCircularCheckbox/SCircularCheckbox.tsx`. Revisar também selecionar todos e opções auxiliares do modal.
- Rótulos operacionais, inclusive “Selecionar todos os disponíveis”, usam `text.primary` legível nos dois temas. Manter contornos arredondados e revisar contraste ao alterar o respectivo fluxo, sem migração global indiscriminada.
