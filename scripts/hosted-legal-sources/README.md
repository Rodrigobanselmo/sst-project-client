# Fontes normativas hospedadas — consulta de 13/12/2026

Implementa a diretriz de fontes no domínio oficial do SimpleSST e citações que abrem diretamente no trecho correspondente, inclusive nos casos sem enquadramento.

## Acervo e procedência

- NR-15: PDF integral de 2025 e anexos oficiais 11, 12, 13 e 14, copiados integralmente do MTE. Os hashes conferem com as fontes da revisão anterior.
- Decreto 3.048/1999: PDF integral atualizado disponibilizado oficialmente pela Câmara dos Deputados. O Planalto encerrou as conexões de download; a troca de procedência está identificada. Art. 68 nas páginas físicas 51–52; Anexo IV nas páginas físicas 241–246. Não confundir com números impressos ou códigos eSocial.
- Fundacentro: PDF integral da Nota Técnica 1/2022/EARJ, obtido pela URL de download exposta no próprio portal; item 3.2.4 na página 2.
- eSocial: reprodução da Tabela 24 S-1.3 NT 08/2026, com âncoras por código. Não é cópia das demais tabelas.
- IN 128/2022: transcrição de consulta dos artigos 284–300 expostos pelo Portal IN oficial, com âncoras por artigo. Não é a íntegra da IN nem uma consolidação criada pelo SimpleSST. Os textos estáticos foram extraídos da aplicação oficial por análise sintática, sem executar o JavaScript baixado e preservando a ancestralidade de marcações de supressão (`del`); o hash desse insumo consta nos metadados.
- TST: cópia de consulta do acórdão público já citado em referência complementar; mantém sua natureza jurisprudencial, sem alterar classificações.

Cada documento tem metadados de origem, data, tipo de reprodução e SHA-256. O índice público `public/biblioteca/fontes-normativas.html` apresenta essas informações. Cópias não recebem atualização automática. PDFs preservam os bytes; HTML recebe identificação da cópia, formatação acessível e remoção de conteúdo ativo. Fontes históricas não são apresentadas como legislação vigente automaticamente.

## Citações e integridade

O registro compilado cobre 1.187 fatores, 4.358 referências das bases legais independentes e 5.428 destinos de página/artigo/código. Não expõe os IDs dos fatores no arquivo servido ao navegador; as chaves opacas são verificadas contra o plano de teste privado do repositório. A apresentação resolve as URLs originais para os documentos locais com `#page=N`, `#art-N` ou `#codigo-...`. Os endereços originais continuam preservados como procedência nos metadados do cadastro; não são necessários para abrir a cópia hospedada. O mapeamento só é aplicado quando a referência do bloco continua idêntica à revisada; referências novas usam o âmbito normativo correspondente, sem inventar uma entrada específica.

Não há mudanças na API, no banco, nos graus, códigos, atividades ou vínculos. A hospedagem é estática e pública, sem autenticação. A mudança não interfere nas fontes de dados físico-químicos/NIOSH de cada substância; o escopo é a fundamentação normativa e suas referências complementares já exibidas no enquadramento.

## Preparação e verificações

`prepare.py` recebe os artefatos oficiais em `/private/tmp/sst-official-sources`, grava cópias e metadados e gera `src/core/utils/hosted-legal-sources.registry.json`. Os planos de revisão versionados da API fornecem o contexto de cada citação. Requer PyMuPDF e BeautifulSoup4 apenas no ambiente de preparação; nenhuma dependência foi adicionada ao aplicativo. `extract-in.cjs` usa o TypeScript já instalado para extrair somente literais de texto da aplicação oficial.

`verify.py` verifica hashes, páginas, artigos/códigos, existência de todos os destinos, ausência de scripts/event handlers no HTML e gera imagens temporárias para inspeção visual. O teste `src/core/utils/hosted-legal-sources.spec.ts`, executado com esbuild/Node, verifica o resolvedor das 4.358 citações e preservação das páginas do manual. Executar também TypeScript e build do client e conferir exemplos positivos/negativos na interface e arquivos públicos sem cookies.

Atualizações exigem nova revisão, nova identificação de edição/data e nova verificação dos trechos; não sobrescrever uma edição já citada silenciosamente.
