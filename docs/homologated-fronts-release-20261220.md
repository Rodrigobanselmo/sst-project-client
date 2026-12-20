# Frentes homologadas: navegação, Início, OS e capas — 20/12/2026

## Escopo

Pacote isolado sobre main 4f2479e3966eee22d258894d21c8e31df775a121, preservando a UI-04 e o preto profundo já publicados.

- Navegação/roleta: expansão circular com espaço acima e abaixo do eixo, transparência progressiva, destino atual e títulos nos pontos autorizados.
- Início: oito ícones de cards com a identidade dinâmica, fundos neutros e contraste preservado.
- OS: acesso em Programas e Laudos, seleção de funcionário, prévia/PDF, padrão SimpleSST e mensagens exclusivas; erros técnicos continuam visíveis.
- Capas: cores da logomarca, recortes, prévia, download, aplicação somente após Salvar e alinhamento das marcas no documento.

## Validação e isolamento

- 17 conjuntos de regressão: navegação/roleta, OS, capas, UI-04 e botões; mais os dois testes canônicos de catálogo e acesso: todos aprovados.
- O catálogo vigente possui 12 destinos, seis de gestão e seis de operação. A expectativa antiga de oito foi corrigida sem alterar o catálogo.
- Teste de títulos limitado aos cinco pontos migrados e seus componentes compartilhados. Não exige migração dos formulários protegidos ou de outras páginas excluídas.
- 366 arquivos protegidos, incluindo toda a árvore de páginas de formulários e editores/pesquisas compartilhados, conferidos byte a byte contra a base publicada. Nenhum deles entra no diff desta liberação.
- TypeScript, lint dos arquivos do pacote e next build --webpack aprovados. Aviso preexistente experimental.turbo não bloqueia o build.
- Build servido localmente em porta separada: Início e ícone dinâmico no modo escuro; prévia OS com padrão SimpleSST em duas páginas e mensagem informativa exclusiva.
- Demais alterações originais preservadas por hash. next-env.d.ts, artefatos de diagnóstico, temporários, credenciais e frentes independentes excluídos.

## Operação

API deve ser publicada e confirmada em master antes do client em main. Sem mudanças de dependências, schema, migrations, workflows ou configuração operacional. Documentação separada dos quatro commits funcionais. Reversão pelos commits desta liberação e fluxo habitual, sem tocar em dados ou outras frentes.
