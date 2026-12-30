import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {useForm} from 'react-hook-form';
import {Annex5RadiologicalFields} from './Annex5RadiologicalFields';
import {emptyAnnex5Assessment} from 'core/utils/annex5-radiological-assessment';
function Fixture(){const {control}=useForm({defaultValues:{doseFB:'21',radiologicalAssessment:emptyAnnex5Assessment()}});return React.createElement(Annex5RadiologicalFields,{control});}
it('offers radiological context and applicability for each result, with actionable pending information',()=>{
 const html=renderToStaticMarkup(React.createElement(Fixture));
 for(const text of ['Contexto e comparação de todas as doses','Regime e referência normativa','Ano-calendário','Documento / relatório','Método de avaliação','O que falta completar'])expect(html).toContain(text);
 expect(html).not.toContain('Resultado que fundamenta a exposição');
 expect(html).not.toContain('— aplicabilidade');
});
function MethodFixture(){const {control}=useForm({defaultValues:{doseFB:'21',radiologicalAssessment:{...emptyAnnex5Assessment(),method:'Descrição técnica anterior',resultMethods:{doseHand:'TLD — termoluminescência'}}}});return React.createElement(Annex5RadiologicalFields,{control});}
it('retains existing method descriptions and exposes stored individual technique exceptions',()=>{
 const html=renderToStaticMarkup(React.createElement(MethodFixture));
 expect(html).toContain('Descrição técnica anterior');
 expect(html).toContain('TLD — termoluminescência');
 expect(html).toContain('mãos e pés — ocupacional — técnica diferente');
});

it('removes the mandatory narrative field and coverage confirmation',()=>{const html=renderToStaticMarkup(React.createElement(Fixture));expect(html).not.toContain('annex5-representativeness');expect(html).not.toContain('Conferi no relatório e na análise de representatividade');});
