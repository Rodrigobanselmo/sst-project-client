# Publicação integral — revisão de hidrocarbonetos

Inclui as frentes posteriores ao pacote de 24/12: cadência e atividade direta do benzeno em Diagnósticos e relatório; criação de novos elementos; exemplos B01/B02/B03 e nomes de bomba/arsênio; catálogo A/B, referências e considerações técnicas; consolidação da duplicata de alfa-naftilamina; leitura das fontes relativas da biblioteca.

Correção adicional homologada expressamente nesta publicação: somente notas e fontes bibliográficas não invalidam o aceite anterior. A comparação preserva os requisitos de identidade, catálogo de atividades, graus, versão/eligibilidade e declaração do cenário. O contexto aceito não é regravado e as exigências de evidências de hermetização permanecem.

Dados: 224 cadastros com alterações delimitadas por campo/caminho JSON, cinco exemplos GAIA (dois novos), um ingrediente redirecionado e uma equivalência. O payload contém somente o escopo aprovado e fica no repositório privado. Alterações de documentação são aditivas e preservam notas/fontes operacionais adicionais; alterações técnicas exigem preimagem conhecida. Nenhum schema/migration alterado.

Workflow novo e delimitado: hydrocarbons-reviewed-release.yml. PRECHECK ensaia com rollback; APPLY exige mesma impressão do pré-check e validade de uma hora; VERIFY consulta independentemente o escopo e compara as cinco conclusões pelo gerador real. Registros fora do escopo, fotos e avaliações alheias são protegidos por impressões transacionais. Snapshots direcionados ficam somente no runner, sem expor dados completos nos logs.

API master antes do client main; aguardar deploy e migrations. A publicação de dados usa exclusivamente o workflow delimitado. Não executar scripts locais em produção. Datas e numeração operacional preexistentes são preservadas; os valores técnicos aprovados são sincronizados.

O GSE experimental arquivado e a descrição COPSOQ cancelada não são reabertos. Variantes históricas sobrepostas permanecem como acervo, e componentes operacionais já publicados são preservados. next-env.d.ts, configuração local, scripts e mídias exclusivamente locais não são incluídos como novas funcionalidades.
