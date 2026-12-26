/** Document templates only: selecting one never attests that an analysis was performed. */
export const ASBESTOS_REFERENCE_EXAMPLES = [
  {id:'bulk',label:'identificação do material — NIOSH 9002 (PLM)',
    description:'Identificação de amianto em material sólido por luz polarizada.',
    source:'https://www.cdc.gov/niosh/docs/2003-154/pdfs/9002.pdf#page=1',
    method:'Identificação em material sólido por microscopia de luz polarizada (PLM) — NIOSH 9002'},
  {id:'nho',label:'contagem no ar — Fundacentro NHO 04',
    description:'Coleta e contagem de fibras no ar por contraste de fase.',
    source:'https://www.gov.br/fundacentro/pt-br/centrais-de-conteudo/biblioteca/nhos',
    method:'Coleta e análise de fibras no ar por microscopia óptica de contraste de fase — Fundacentro NHO 04'},
  {id:'pcm',label:'contagem no ar — NIOSH 7400 (PCM)',
    description:'Contagem de fibras no ar por contraste de fase.',
    source:'https://www.cdc.gov/niosh/nmam/pdf/7400.pdf#page=1',
    method:'Contagem de fibras no ar por microscopia de contraste de fase (PCM) — NIOSH 7400'},
] as const;

export function appendAsbestosReferenceExample(current: string, id: string): string {
  const example = ASBESTOS_REFERENCE_EXAMPLES.find(item => item.id === id);
  if (!example) return current;
  const template = `${example.method}.`;
  return current.trim() ? `${current}\n\n${template}` : template;
}
