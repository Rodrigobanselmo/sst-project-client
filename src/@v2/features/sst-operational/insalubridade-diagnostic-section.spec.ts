import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InsalubridadeDiagnosticSection } from './InsalubridadeDiagnosticSection';

const render = (risk: any, row: any = {}) => renderToStaticMarkup(
  React.createElement(InsalubridadeDiagnosticSection, {risk,row,children:React.createElement('article', null,
    'Fundamentação; Conclusão Final; Cargos; Base técnica e legal; Referências preventivas')})
);
it.each(['1','2','3','4','5','6','7','8','9','10','11','12','13'])(
  'groups annex %s once, collapsed by default, preserving every content section', appendix => {
    const risk={type:Number(appendix)<11?'FIS':'QUI',appendix};
    const before=JSON.stringify(risk);
    const html=render(risk);
    expect(html.match(/Diagnóstico de insalubridade — NR-15/g)).toHaveLength(1);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('Fundamentação; Conclusão Final; Cargos; Base técnica e legal; Referências preventivas');
    expect(JSON.stringify(risk)).toBe(before);
  }
);
it('does not introduce a diagnosis for an unrelated qualitative factor',()=>{
  expect(render({type:'ERG',appendix:null})).not.toContain('Diagnóstico de insalubridade');
});
it('includes the biological annex through its own normative scope',()=>{
  expect(render({type:'BIO',id:'8158db40-d965-4013-8e03-4ebf796759ce'})).toContain('Diagnóstico de insalubridade — NR-15');
});

it('includes the specialized benzene regime without changing its content',()=>{
 expect(render({id:'576dbd4f-314f-4d33-b6db-8937661d3fff',type:'QUI',appendix:'13-A'})).toContain('Diagnóstico de insalubridade — NR-15');
});
