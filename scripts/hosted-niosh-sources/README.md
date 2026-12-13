# Biblioteca pública NIOSH

As 627 fichas químicas são publicadas em português em `public/biblioteca/niosh`, com original em inglês expandível por campo, ficha inglesa completa em `en/` e link para o CDC/NIOSH. Os dois idiomas preservam as âncoras usadas pelos cadastros. A apresentação separa identificação, limites e avaliação, propriedades físico-químicas, efeitos, proteção e referências, com cartões responsivos e seleção de tema claro/escuro/automático sem JavaScript.

A autoria da fonte é CDC/NIOSH. Tradução e apresentação são do SimpleSST. Cabeçalho, navegação, rastreamento e scripts do CDC não são reproduzidos. Datas de captura e última revisão informada pelo CDC ficam na procedência. As capturas não recebem atualização automática. Cada arquivo tem metadados de origem, idioma e SHA-256. As 3 páginas explicativas e o PDF histórico 2005-110 permanecem identificados como documentos originais em inglês.

## Tradução e integridade

- `translations.cjs` reaproveita as traduções revisadas do catálogo, ligadas ao texto original e às respectivas fichas, sem chamar APIs de IA. Abrange propriedades, efeitos, órgãos-alvo, IPVS, incompatibilidades, higiene, primeiros socorros, métodos e proteção respiratória.
- `limit_language.py` traduz expressões e qualificadores dos limites preservando os números; REL/PEL, teto, curta duração, frações, via cutânea, ressalvas e referências continuam distinguíveis. Temperaturas em português usam Celsius, com arredondamento a duas casas decimais; as unidades originais permanecem em inglês para conferência. Separadores de milhares de valores originais são localizados na leitura em português.
- `names-pt-BR.json` associa a identidade e o hash da ficha aos nomes e designações em português do catálogo. Variantes possuem nomes próprios e traduções dos sinônimos originais específicas de cada ficha, sem compartilhar aliases apenas pelo CAS. Os sinônimos do catálogo são identificados como tal; a lista original do NIOSH é preservada integralmente no bloco inglês. Nomes comerciais, códigos e identificadores não são traduzidos artificialmente.
- A geração falha quando há divergência no hash, texto traduzido desatualizado ou campo técnico sem tradução definida. Todo texto técnico inglês é conferido antes/depois da sanitização e nos dois modos de leitura. Dados não informados mantêm notas editoriais explícitas, sem inferir valores ou inexistência da propriedade.

O resolver altera somente o destino exibido. URLs originais, hashes de importação, dados, traduções e classificações persistidos são preservados. Fontes desconhecidas permanecem na origem. Fichas ICSC são fontes de outra instituição. Anexos operacionais dos métodos vinculados não são reclassificados como fontes bibliográficas públicas por esta rotina.

## Reprodução e verificação

Executar `node scripts/hosted-niosh-sources/translations.cjs` e `PYTHONPATH=<beautifulsoup4> python3 scripts/hosted-niosh-sources/prepare.py`. A preparação usa o cache público `../api/scripts/niosh-catalogue/cache`, os dicionários públicos revisados no repositório da API e os quatro complementos oficiais em `/private/tmp/sst-niosh-sources`. Não consulta banco nem inclui dados privados. Os nomes e sinônimos usados na apresentação são entradas públicas de curadoria registradas neste diretório.

`verify.py` valida integridade e segurança dos documentos. `verify-bilingual.py` confere os dois idiomas, cada original expandível, metadados, rótulos e âncoras. `hosted-niosh-sources.spec.ts` valida o resolver e o isolamento de origem. `audit-catalogue.py <export-local.json>` audita as citações de um export local somente leitura; o relatório agregado não publica IDs ou conteúdo dos cadastros.

A auditoria anterior dos 671 registros ativos NIOSH conferiu 18.225 citações, incluindo 9.450 entradas físico-químicas e quatro registros com variantes. Em produção foram testados os 14 links físico-químicos do tolueno e 112 das variantes, além das fontes de identificação, efeitos, limites, proteção e referências. A apresentação bilíngue conserva esses destinos.

## Conferência independente de fidelidade — 13/12/2026

`audit-translation-fidelity.py` compara 627 fichas ao snapshot original, incluindo as seis fichas-fonte de variantes. Confere números, unidades, conversões Fahrenheit/Celsius e atm/mmHg, qualificadores selecionados (exceções, carcinogenicidade, evidência em animais, fuga, concentrações desconhecidas, decomposição, solubilidade), frações total/respirável, via cutânea e códigos de filtros. É uma auditoria estrutural e de expressões técnicas; não substitui revisão humana integral de cada frase.

Foram corrigidos o ponto de ebulição do tungstênio (10,701°F → 5927,22 °C; o parser legado dividia o separador de milhar) e os sinônimos das seis fichas de variantes. `reviewed-corrections.json` vincula cada correção ao texto original e prevalece sobre traduções legadas na geração pública. Não modifica valores persistidos dos cadastros. O original inglês permanece integral, com os mesmos destinos de citação.

## Prioridade nos cadastros — autorização de 13/12/2026

Os cadastros passam a preferir os limites e propriedades publicados na referência NIOSH. Efeitos, sintomas e o bloco descritivo pesquisado em outras fontes permanecem intactos. Quando o NIOSH não publica limite inequívoco, o dado existente e a procedência de outras fontes (inclusive 3M) são preservados. A atualização de dados e a importação ficam em `scripts/niosh-catalogue/priority-alignment` no repositório da API.

Valores condicionados, frações, formas, bases químicas, picos e desigualdades são apresentados separadamente, com unidades próprias e condições/ressalvas expandíveis. Não se inventa fração quando a fonte não a informa. A validação completa permite esse caso somente com referência NPG, original e notas presentes; editar valor/unidade/fração remove o vínculo automático e volta a exigir uma especificação manual completa. Rodapés e ações auxiliares mantêm os componentes compartilhados e a política visual vigente.
