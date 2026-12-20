# Navegação complementar e ícones de Gestão da empresa — 20/12/2026

Pacote isolado sobre `cb353749e33509d1a62e550a0516853e8e236936`, autorizado após homologação visual.

## Escopo funcional

- Plano de Ação e Absenteísmo: títulos pelo componente compartilhado de navegação, preservando listagens e indicadores.
- Canais de comunicação: navegação contextual fora da limitação de largura do conteúdo, preservando comandos e permissões.
- Acervo Técnico: navegação contextual no detalhe do documento. Detalhe real e retorno à listagem foram testados e homologados, com preservação do estabelecimento ativo.
- Gestão da empresa: seis ícones de seções usam a identidade visual ativa do usuário, pelo resolvedor compartilhado de contraste. Textos, fundos e controles de expansão permanecem neutros. Contraste observado: 14,01:1 no escuro e 4,59:1 no claro.

## Validação e preservação

- 19 conjuntos de testes de regressão/contratos aprovados; lint dos cinco arquivos aprovado.
- TypeScript e build de produção executados no pacote isolado antes da publicação.
- Os cinco arquivos correspondem integralmente à versão homologada localmente.
- 366 arquivos do escopo protegido (formulários e componentes compartilhados de edição/pesquisa) idênticos à base publicada. Conferência ampliada de 920 caminhos relacionados a formulários também sem diferenças.
- Hashes de todos os arquivos rastreados e não rastreados da árvore local ativa preservados, exceto `next-env.d.ts`, excluído previamente da captura por ser gerado automaticamente.
- Sem alteração de API, schema, migrations, dependências, workflows, ambiente ou configurações operacionais. Demais frentes locais não integram o pacote.
- API permanece em `04c0f61de8ad351f45398b72d8dfe07dd41003da`, com deploy bem-sucedido no workflow [50635341466](https://github.com/Rodrigobanselmo/sst-project-api/actions/runs/50635341466). Evidência anterior: 602 migrations encontradas e nenhuma pendente.

Documentação mantida em commit separado dos dois commits funcionais.
