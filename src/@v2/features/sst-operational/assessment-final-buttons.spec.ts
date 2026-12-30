import { assessmentFinalButtons } from './assessment-final-buttons';

it('closes through the unsaved-change guard without submitting an edited assessment', () => {
 const closeGuard = jest.fn(), save = jest.fn(), back = jest.fn();
 const actions = assessmentFinalButtons([
  {text:'Cancelar',onClick:closeGuard},
  {text:'Voltar',onClick:back,type:'button'},
  {text:'Salvar avaliação',type:'submit',onClick:save,disabled:true},
 ],closeGuard,false);
 expect(actions.map(a=>a.text)).toEqual(['Voltar','Salvar avaliação','Concluir']);
 expect(actions[1]).toMatchObject({type:'submit',disabled:true,appearance:'brand-heavy'});
 expect(actions[2]).toMatchObject({type:'button',appearance:'glass'});
 (actions[2].onClick as any)();
 expect(closeGuard).toHaveBeenCalledTimes(1);
 expect(save).not.toHaveBeenCalled();
 expect(back).not.toHaveBeenCalled();
});
it('keeps consultation limited to back and finish and prevents closing while busy', () => {
 const actions = assessmentFinalButtons([{text:'Cancelar'},{text:'Voltar'},{text:'Fechar'}],jest.fn(),true);
 expect(actions.map(a=>a.text)).toEqual(['Voltar','Concluir']);
 expect(actions[0].appearance).toBe('brand-light');
 expect(actions[1].disabled).toBe(true);
});

it('transfers priority to finish only after the save action disappears', () => {
 const close = jest.fn();
 const dirty = assessmentFinalButtons([{text:'Voltar'},{text:'Salvar avaliação',type:'submit'}],close,false);
 expect(dirty.filter(a=>a.appearance==='brand-heavy').map(a=>a.text)).toEqual(['Salvar avaliação']);
 const saved = assessmentFinalButtons([{text:'Voltar'},{text:'Concluir revisão e sair',type:'button'}],close,false);
 expect(saved.filter(a=>a.appearance==='brand-heavy').map(a=>a.text)).toEqual(['Concluir']);
 (saved[1].onClick as any)();
 expect(close).toHaveBeenCalledTimes(1);
});

it('keeps a validated explicit save action primary in the chemical assessment footer', () => {
 const save = jest.fn(), close = jest.fn();
 const actions = assessmentFinalButtons([{text:'Voltar',type:'button'}],close,false,{text:'Salvar avaliação',type:'button',disabled:true,onClick:save});
 expect(actions.map(a=>a.text)).toEqual(['Voltar','Salvar avaliação','Concluir']);
 expect(actions[1]).toMatchObject({type:'button',disabled:true,appearance:'brand-heavy',onClick:save});
 expect(actions[2].appearance).toBe('glass');
 expect(save).not.toHaveBeenCalled();
});
