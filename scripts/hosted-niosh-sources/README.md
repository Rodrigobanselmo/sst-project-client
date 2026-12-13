# Fontes públicas NIOSH

As 627 fichas CDC/NIOSH do acervo usado na importação do catálogo são reproduzidas em `public/biblioteca/niosh`. O conteúdo técnico original em inglês, unidades, notas e qualificadores são preservados. Cabeçalho, navegação, scripts e elementos de rastreamento do CDC não são reproduzidos. Cada seção recebe uma âncora estável; cada arquivo tem metadados de autoria, procedência e SHA-256 da origem e da cópia. As fichas são capturas de dezembro de 2026, não fontes atualizadas automaticamente.

Inclui as páginas explicativas do NPG (introdução, primeiros socorros e proteção/higiene) e o PDF integral histórico NIOSH 2005-110 de dezembro de 2004, obtido no CDC Stacks. Uma seção ausente recebe nota explicitamente editorial de ausência, sem inferir inexistência da propriedade.

O resolver altera somente o destino exibido. URLs originais, hashes de importação, dados, traduções e classificações persistidos são preservados. Fontes não reconhecidas permanecem na origem; não são fabricados documentos ou páginas. Fichas ICSC são publicações de outra instituição, não cópias NIOSH.

Preparação: `PYTHONPATH=<beautifulsoup4> python3 scripts/hosted-niosh-sources/prepare.py`. Usa o cache público `../api/scripts/niosh-catalogue/cache` e os quatro documentos oficiais em `/private/tmp/sst-niosh-sources`. Não usa dados privados dos cadastros. O script compara o texto de cada cartão técnico antes/depois de sanitizar; o teste `hosted-niosh-sources.spec.ts` confere todas as âncoras e o isolamento de origem.
