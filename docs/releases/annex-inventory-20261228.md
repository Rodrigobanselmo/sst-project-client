# Anexos e inventário — client homologado em 28/12/2026

Padroniza textos/títulos/cargos dos Anexos 11–14, diagnóstico quantitativo e medição química. Mostra a probabilidade compatível com o risco quantitativo e mantém explícitos os casos sem correspondência. Centralização vertical padrão e preferências coincidem com as células Word preparadas pela API. As pílulas de RO real/residual usam dimensão comum, espaço interno e texto preto/branco escolhido por contraste WCAG.

Dependência: API funcional ec455b9f e suas duas migrations, com deploy confirmado antes do push deste client. Build Next.js de produção com webpack e TypeScript aprovados. Suíte do inventário aprovada; 41 testes Jest em cinco suítes, verificações de escopo/medição e 31 testes node:test de benzeno executados pela API. A ferramenta de teste foi selecionada conforme cada suíte (Jest, node:test ou asserts), sem geração de documentos.

GAIA: pílulas 40×160 px na orientação vertical, contraste medido de 7,73:1 no risco baixo e mínimo de 5,70:1 nas classificações observadas; centralização preservada. Salvamento e restauração das preferências confirmados com HTTP 200 e recarga. Comparação com Word em memória: 9.360 células. Avaliações e históricos preservados. Nenhum documento gerado.

Registro separado do commit funcional. Arquivos alheios, imagens/artefatos demonstrativos locais, ambiente e next-env.d.ts preservados fora do pacote.
