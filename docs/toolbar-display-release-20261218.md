# Exibição dos botões e barras de ferramentas — 18/12/2026

## Escopo homologado

- Controle no cabeçalho para ícones e textos, somente ícones ou somente textos, com preferência persistida no navegador.
- Pesquisa à esquerda e ações agrupadas à direita, com dimensões uniformes no modo somente ícones, inclusive ações do editor de riscos.
- Modal de estabelecimento e conversão com geometria arredondada e rodapés compartilhados.
- Inventário sem preenchimento no corpo, separador reforçado sob o cabeçalho, espaço entre grupos e menu Colunas reunindo configuração, opcionais, extras e organização.
- Expandir todos com círculo de contorno; Status dos especialistas na barra de ferramentas e remoção do texto auxiliar solicitado.

## Validação

- TypeScript aprovado; build Next.js com webpack concluído, incluindo geração de páginas.
- Regressão existente dos botões e identidade visual aprovada nos modos claro/escuro.
- Lint dos arquivos alterados: dois erros e três avisos; comparação com HEAD confirmou as mesmas ocorrências preexistentes em ChemicalProductsPageContent e HierarchyHomoTable. Lint global também possui pendências preexistentes; nenhuma correção indiscriminada aplicada.
- Turbopack local rejeitou o symlink compartilhado de node_modules; build com webpack aprovado sem alterar configuração operacional.
- Usuário homologou os testes locais e autorizou publicação. Commit funcional ede3326b3; documentação separada.

## Dependências operacionais

- API master a1ad1526f65c24ad10166eec216a858e6c7b62a3 publicada com sucesso (Actions 50221438423), com migrations de contexto histórico aplicadas na publicação anterior.
- Recuperação histórica da primeira campanha ALTUS executada e verificada separadamente; este pacote não altera API, schema, migrations, dados ou configurações operacionais.
