jest.mock('components/molecules/SAuthShow',()=>({useAuthShow:jest.fn(()=>({isMasterAdmin:true,isAuthSuccess:()=>true}))}));
jest.mock('components/organisms/modals/ModalEditExamRisk/components/CopyExamRiskFromRiskDialog',()=>({CopyExamRiskFromRiskDialog:(props:any)=>{mockDialog=props;return require('react').createElement('div',null,'Importador');}}));
jest.mock('@v2/components/atoms/SActionButton/SActionButton',()=>({SActionButton:(props:any)=>{mockButton=props;return require('react').createElement('button',null,props.children);}}));
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ExamRiskImportFromRisk} from './ExamRiskImportFromRisk';
import {useAuthShow} from 'components/molecules/SAuthShow';
let mockButton:any;let mockDialog:any;
const props={data:{riskId:'target-risk',riskName:'Acidente',riskGroup:{id:'ACI'} } as any, companyId:'company', workspaceId:'workspace',onSaved:jest.fn(async()=>{}),onMessage:jest.fn()};
beforeEach(()=>{jest.clearAllMocks();mockButton=undefined;mockDialog=undefined;(useAuthShow as jest.Mock).mockReturnValue({isMasterAdmin:true,isAuthSuccess:()=>true});});
it('offers import only with permission to create company links',()=>{
 expect(renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,props))).toContain('Importar de outro risco');
 expect(mockButton.appearance).toBe('command');expect(mockButton.startIcon).toBeDefined();expect(mockDialog).toBeUndefined();
 (useAuthShow as jest.Mock).mockReturnValue({isAuthSuccess:()=>false});expect(renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,props))).toBe('');
});
it('opens the established import workflow for the target risk without permitting library publication',()=>{
 const state=jest.spyOn(React,'useState').mockImplementationOnce(()=>['company',jest.fn()] as any);
 try{renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,props));}finally{state.mockRestore();}
 expect(mockDialog).toMatchObject({companyId:'company',targetRiskId:'target-risk',targetRiskName:'Acidente',allowLibraryPublication:false});
 expect(props.onSaved).not.toHaveBeenCalled();mockDialog.onSuccess();expect(props.onSaved).toHaveBeenCalledTimes(1);
});
it('preserves the comparison content when import is not permitted',()=>{
 (useAuthShow as jest.Mock).mockReturnValue({isAuthSuccess:()=>false});
 const html=renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,{...props,children:action=>React.createElement('div',null,'Comparação',action)}));
 expect(html).toContain('Comparação');expect(html).not.toContain('Importar de outro risco');
});

it('provides the library command only for MASTER and selects the library-only workflow',()=>{
 const children=jest.fn((action,libraryAction)=>React.createElement('div',null,action,libraryAction));
 renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,{...props,children}));
 expect(children.mock.calls[0][1]).not.toBeNull();
 (useAuthShow as jest.Mock).mockReturnValue({isMasterAdmin:false,isAuthSuccess:()=>true});
 children.mockClear();renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,{...props,children}));
 expect(children.mock.calls[0][1]).toBeNull();
 (useAuthShow as jest.Mock).mockReturnValue({isMasterAdmin:true,isAuthSuccess:()=>true});
 const state=jest.spyOn(React,'useState').mockImplementationOnce(()=>['library',jest.fn()] as any);
 try{renderToStaticMarkup(React.createElement(ExamRiskImportFromRisk,props));}finally{state.mockRestore();}
 expect(mockDialog).toMatchObject({libraryOnly:true,allowLibraryPublication:false});
});
