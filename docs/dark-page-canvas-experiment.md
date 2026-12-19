# Experimento visual — canvas preto no modo escuro

Intervenção independente da UI-04. Pode ser revertida sem desfazer o padrão homologado das barras de ferramentas.

## Objetivo

Avaliar preto absoluto (`#000000`) como fundo principal das páginas no modo escuro e harmonizar as superfícies compartilhadas com essa tonalidade.

## Harmonização

Com o experimento ativo, o modo escuro usa uma paleta neutra próxima ao preto:

- canvas, sidebar e `background.default`: `#000000`
- paper: `#0C0C0C`
- box: `#141414`
- divider: `#1F1F1F`
- border: `#333333`

O cabeçalho integra-se ao canvas e mantém apenas uma separação inferior discreta. Os seletores de empresa e estabelecimento usam preenchimento e contorno neutros. As barras de ferramentas preservam o vidro óptico da UI-04, com reflexos e sombras reduzidos no modo escuro. Textos, ícones, amarelo da marca e cores semânticas permanecem.

Os tokens originais cinza-azulados continuam em `darkSurfaceTokensOriginal`.

## Reversão

Em `src/configs/theme/semantic-surfaces.ts`:

- valor original preservado: `DARK_PAGE_BACKGROUND_ORIGINAL = '#12151C'`
- para reverter o experimento: `DARK_PAGE_CANVAS_EXPERIMENT_ENABLED = false`

O modo claro e a identidade visual das empresas não participam deste experimento.
