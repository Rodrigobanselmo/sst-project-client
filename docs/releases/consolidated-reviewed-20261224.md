# Publicação consolidada dos complementos homologados — 24/12/2026

Publicação integral autorizada após as conferências locais. O experimento incompleto de integração GSE/IA M1 foi arquivado por decisão do usuário, fora da fila de publicação; os componentes GSE já operacionais permanecem intactos. A alteração cancelada da descrição do COPSOQ continua fora do pacote, sob responsabilidade do usuário.

Conteúdo: resolução da interrupção dos carcinogênios por estabelecimento; orientação e disponibilidade da sugestão de atividade direta; cargos abrangidos dos Anexos 13/14; wizard elétrico e resumo conclusivo; manutenção do exportador somente leitura; narrativa dos controles do Anexo 13; explicação de privacidade por camada e contraste de impressão do relatório técnico.

Dados demonstrativos: SE-01 somente eletricidade e cargo fictício; bomba HP/P1/Baixo, 40%, alerta apenas em Diagnósticos; arsênio com Pintor — demonstração, HI/P4/Muito Alto, 20% e residual P1/Baixo. Transferência limitada a três elementos e dois cargos novos, exclusão somente lógica das três avaliações de teste da SE-01, sem remover catálogos. PRECHECK com rollback, APPLY vinculado a fingerprint recente e VERIFY independente com paridade Diagnósticos/relatório. Nenhum responsável real é atribuído ao plano de ação.

Validação: builds e TypeScript API/client aprovados; 65 testes API, 38 client, 34 biológicos, 146 verificações simuladas do exportador e 20 guardas da transferência aprovados. Ensaio transacional local com rollback e comparação pelo gerador real do relatório aprovados. As contagens são das suítes indicadas, sem somar repetições históricas. Sem chamadas reais de IA, sem mudança de modelo, sem backup integral. A correção do PDF tem validação de compilação e estilo; uma nova exportação visual completa após a correção não foi obtida, e o usuário autorizou a publicação sem nova conferência manual.

Sem schema ou migrations novos/modificados. Workflows e configurações operacionais existentes preservados; acrescentado somente o workflow delimitado de sincronização GAIA. Publicar API em master, confirmar deploy/migrations pelo workflow homologado, sincronizar/verificar os dados e então publicar client em main. Não executar os scripts de transferência diretamente contra produção fora do workflow.

A sincronização dos cargos não fabrica vínculos históricos desativados que existiam apenas no local. Preserva os históricos existentes em operação, incluindo a data de exclusão anterior, e exige os vínculos atuais conferidos. O PRECHECK inicial detectou essa diferença e efetuou rollback; a correção tem teste de regressão e ensaio local com rollback.

A numeração automática interna de recomendações é atribuída e preservada pelo banco operacional; não é copiada do ambiente local. A paridade usa as chaves dos vínculos, origem e campos técnicos. Os ensaios com divergência de histórico ou numeração foram revertidos antes de qualquer aplicação definitiva.
