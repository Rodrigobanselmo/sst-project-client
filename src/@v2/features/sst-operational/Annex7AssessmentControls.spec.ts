import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Annex7AssessmentControls } from './Annex7AssessmentControls';
jest.mock('@v2/components/atoms/SCircularCheckbox/SCircularCheckbox',()=>({SCircularCheckbox:(p:any)=>React.createElement('input',{type:'checkbox',checked:p.checked,disabled:p.disabled,readOnly:true})}));
jest.mock('@v2/components/atoms/SActionButton/SActionButton',()=>({SActionButton:({children,disabled}:any)=>React.createElement('button',{disabled},children)}));
const render=(props:any)=>renderToStaticMarkup(React.createElement(ThemeProvider,{theme:createTheme({palette:{mode:'dark'}})},React.createElement(Annex7AssessmentControls,props)));
it('defaults to automatic, reuses characterization and does not initialize or save an assessment',()=>{
 const onChange=jest.fn();const html=render({onChange,row:{annex10Characterization:[{label:'Processos',text:'Soldagem elétrica.'}],activities:{}}});
 expect(html).toContain('Automática pelo sistema');expect(html).toContain('Soldagem elétrica.');expect(html).not.toContain('Data da inspeção');expect(html).not.toContain('Laudo ou registro de inspeção');expect(html).not.toContain('Fundamentação da decisão profissional');expect(onChange).not.toHaveBeenCalled();
});
it.each([true,false])('keeps EPI editing available and only enables effective selection, effective=%s',effective=>{
 const value:any={version:1,inspectedOn:'',reference:'',inspection:'',radiation:'UV',exposure:'PRESENT',protection:'ADEQUATE',protectionAnalysis:'',decision:'AUTO',basis:'',protectionKind:'EPI',epiIds:[]};const before=JSON.stringify(value);
 const html=render({value,onChange:jest.fn(),onEditEpi:jest.fn(),row:{activities:{realActivity:'Soldagem'},epis:[{id:7,ca:'12345',equipment:'Máscara',epiRiskData:{epiId:7,efficientlyCheck:effective}}]}});
 expect(html).toContain('<button>Editar EPI</button>');expect(html.includes('type="checkbox" disabled=""')).toBe(!effective);expect(html).toContain('CA 12345');expect(JSON.stringify(value)).toBe(before);
});
