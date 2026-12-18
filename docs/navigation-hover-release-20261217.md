# Expansão da navegação por roleta — 17/12/2026

## Escopo homologado

- Expansão ao passar o mouse nos seletores compartilhados da roleta, com até duas opções acima e seis abaixo da opção atual, limitada à quantidade de itens.
- A área de navegação cresce para deslocar o conteúdo inferior e recolhe ao sair; preserva seleção por clique, teclado e fechamento com Esc.
- Mesma altura inicial da linha dos seletores em Geral, Módulos da empresa, Cadastros Técnicos, Bibliotecas e Administração. A expansão altera apenas o espaço inferior.
- Suprime na roleta subtítulos e conectores exclusivos do clássico em Gestão da empresa, Alertas e Monitoramento de HO.
- Preserva o modo clássico e a preferência de navegação. A preferência de exibição de ícones/textos pertence a outra demanda.

## Validação

- Usuário homologou os testes locais e autorizou a publicação.
- Conferência visual e de geometria nas seções principais, expansão e alternância para clássico; Elementos Caracterizados mostra Riscos e GSE acima da seleção.
- ESLint dos seis arquivos e dez regressões existentes da navegação aprovados.
- Build de produção com webpack, TypeScript e geração das páginas concluídos sem erros.

## Publicação

- Client sobre main c86f71e0741accf61676e15e64a36ece37126e4f, preservando alterações anteriores de formulários.
- Sem alteração de API, schema, migrations, dependências ou configuração operacional.
- API master ae2509efdac0738d51c1ba735fcc2fd9212ef37e; Actions 49856612580, Deploy to Production e etapa Deploy (build + migrate + restart), concluídos com sucesso.
- Documentação separada do commit funcional.
