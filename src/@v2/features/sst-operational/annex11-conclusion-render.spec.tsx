import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { PhysicalInsalubridadeConclusion } from './PhysicalInsalubridadeConclusion';
const limitation='Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.';
for(const mode of ['light','dark'] as const){
 for(const covered of [true,false]){
  const result={headline:'Insalubridade não caracterizada em razão da neutralização por EPI.',paragraphs:['Fundamentação técnica preservada.'],finalIntroduction:covered?'Conclusão nas condições examinadas.':limitation,jobs:covered?[{id:'j',name:'Cargo',sector:'Setor'}]:[],basisParagraphs:['Fundamento específico da proteção.'],sources:[{label:'NR-6 — seleção e uso',url:'https://www.simplesst.com.br/biblioteca/nr6.pdf#page=3'}],preventiveParagraphs:['Comparação preventiva independente.'],preventiveSources:[]};
  const html=renderToStaticMarkup(createElement(ThemeProvider,{theme:createTheme({palette:{mode}})},createElement(PhysicalInsalubridadeConclusion,{result})));
  assert.equal(html.split('Conclusão Final').length-1,1);
  assert.equal(html.split(limitation).length-1,covered?0:1);
  for(const value of [result.basisParagraphs[0],result.sources[0].label,result.sources[0].url,result.preventiveParagraphs[0]])assert(html.includes(value),value);
  assert(!html.includes('fatores de redução'));
 }
}
console.log('Anexo 11: renderização com/sem cargos e bibliografia compartilhada aprovada nos dois temas.');
