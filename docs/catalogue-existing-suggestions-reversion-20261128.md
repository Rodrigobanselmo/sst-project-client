# Reversão da publicação de sugestões de catálogo

Esta release altera somente código. Não possui migrations ou lote de atualização do catálogo, e não requer restauração de banco ou backups de empresas.

1. Reverter primeiro o commit funcional do client, em uma cópia isolada da main atual, preservando commits posteriores de outras frentes. Executar TypeScript e build e publicar pelo mecanismo Vercel existente. Isso remove a dependência das novas rotas.
2. Depois, se necessário, reverter juntos os dois commits funcionais da API, primeiro d3ed01196420d353850634ebd2ec1cd039ac313b (registro do adaptador), depois b25c1e61390e5ad6fd9ba1bea805deb5020dda3b (funcionalidade) em uma cópia isolada da master atual. Executar os testes do escopo restante e build, publicar pelo workflow Deploy to Production e confirmar sua conclusão.
3. Não reverter a publicação anterior de pares do catálogo. Não apagar pares, recomendações, controles, vínculos, ações, números, histórias ou derivações que tenham sido criados ou usados enquanto a funcionalidade esteve ativa.
4. Se houver mudanças posteriores nos mesmos arquivos, resolver somente os trechos desta release; não restaurar diretórios inteiros, não forçar refs e não sobrescrever trabalho operacional.

Os SHAs funcionais e os deploys estão registrados no catalogue-existing-suggestions-publication-20261128.md. Os patches funcionais, hashes e evidências ficam em private/. O caminho é git revert sobre a referência atual, seguido do deploy normal; não reset da branch remota e não reversão de dados.

Antes de qualquer reversão, confirmar o diff resultante. Não executar comandos de migration, reset ou restore diretamente em produção.

Client funcional: bbbc1913d01cdf7e8097f34921dc51ae0af21759. A correção do adaptador deve sempre ser revertida junto com a funcionalidade caso a API também seja revertida; nunca retirar apenas esse provider mantendo o serviço de revisão.
