# Liberação da navegação — 17/12/2026

Publicação autorizada pelo usuário após homologação local.

- Navegação clássica e roleta disponíveis em produção. Roleta é o padrão inicial; a escolha explícita fica em sessionStorage por aba, preservada em mudanças de rota e recargas, sem preferência nova no banco.
- Categorias Geral, Módulos da empresa, Cadastros Técnicos, Bibliotecas e Curadoria e Administração mantêm o catálogo filtrado por permissões. Perfil é acessado somente pelo menu do usuário.
- Central na barra superior em roleta; acima da navegação em clássico. Perfil mantém acesso à Central e ao alternador no cabeçalho e ação Voltar no topo.
- Ajustes de cabeçalho, formulários aplicados, ações de GSE/elementos, pesquisa escura, paginação e perfil seguem a homologação desta frente.
- Nome da empresa e download de relatórios usam uma linha própria abaixo da navegação no início da empresa.

## Dependências e operação

Somente client; sem alteração de schema, migrations, dependências, workflow ou configuração operacional. API remota `ae2509efdac0738d51c1ba735fcc2fd9212ef37e` com workflow de deploy `49856612580` concluído com sucesso, incluindo build, migrate e restart. Nenhum acesso direto ao PostgreSQL é necessário para este conjunto.

A constante `NAVIGATION_MODES_ENABLED` habilita a apresentação homologada sem depender do opt-in de desenvolvimento. Componentes e atributos internos conservam nomes históricos de preview, sem limitar a produção.

## Validação

- Build de produção `next build --webpack` concluído com sucesso, TypeScript completo e ESLint em todos os arquivos TS/TSX alterados. Aviso preexistente de configuração `experimental.turbo` não bloqueou o build.
- Regressões existentes de categorias/permissões, roteamento dos conectores, páginas de cadastro e SActionButton em modo claro/escuro.
- Build de produção servido localmente em porta separada: roleta como padrão, alternância para clássico e preservação ao navegar de Matrizes para Exames confirmadas.
- Conferências de navegador realizadas durante a homologação: modo clássico/roleta, persistência entre Riscos e Matrizes e recarga, formulários, Central, Perfil e cabeçalho.

## Reversão

Reverter a liberação do client pelo mecanismo de deploy habitual. Não há alteração de dados nem migration a desfazer. Não reverter integrações ou commits de outras frentes.
