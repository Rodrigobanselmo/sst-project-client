import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Nr15ActivityWizard } from './Nr15ActivityWizard';

jest.mock('core/hooks/useModal',()=>({useModal:()=>({onStackOpenModal:jest.fn()})}));
jest.mock('core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData',()=>({useMutUpsertRiskData:()=>({isLoading:false,mutateAsync:jest.fn()})}));
let mockPresentation: any = {};
let mockPending = false;
let mockSections: any[][] = [];
jest.mock('next/router', () => ({ useRouter: () => ({ query: {} }) }));
jest.mock('core/hooks/useGetCompanyId', () => ({ useGetCompanyId: () => ({ companyId: 'company' }) }));
jest.mock('core/utils/use-nr15-activity-preview', () => ({ useNr15ActivityPreview: () => ({ data: { presentation: mockPresentation, pending: mockPending, context: 'current' }, isFetching: false, isError: false }) }));
jest.mock('core/utils/physical-review', () => ({ physicalReview: () => null }));
jest.mock('core/utils/risk-insalubrity', () => ({ nr15ChemicalReview: () => null }));
jest.mock('components/molecules/SModal', () => ({ SModalPaper: ({children}: any) => children, SModalHeader: () => null, SModalButtons: () => null }));
jest.mock('./ActivityForm', () => ({ ActivityForm: () => null }));
jest.mock('./BenzeneActivityWizard', () => ({ ScenarioEvidence: () => 'scenario-evidence' }));
jest.mock('./Annex13Timeline', () => ({ Annex13Timeline: ({sections}: any) => {mockSections = sections;return null;}, Annex13SubTimeline: () => null }));
jest.mock('@v2/features/sst-operational/PhysicalInsalubridadeConclusion', () => ({ PhysicalInsalubridadeConclusion: () => null }));
jest.mock('@v2/features/sst-operational/Annex7AssessmentControls', () => ({ Annex7AssessmentControls: () => 'fields-annex7' }));
jest.mock('@v2/features/sst-operational/Annex8AssessmentControls', () => ({ Annex8AssessmentControls: () => 'fields-annex8' }));
jest.mock('@v2/features/sst-operational/Annex9AssessmentControls', () => ({ Annex9AssessmentControls: () => 'fields-annex9' }));
jest.mock('@v2/features/sst-operational/Annex10AssessmentControls', () => ({ Annex10AssessmentControls: () => 'fields-annex10' }));
jest.mock('@v2/features/sst-operational/Annex8Diagnostic', () => ({ Annex8Conclusion: () => null }));
jest.mock('@v2/features/sst-operational/Annex9Diagnostic', () => ({ Annex9Conclusion: () => null }));
jest.mock('@v2/features/sst-operational/Annex10Diagnostic', () => ({ Annex10Conclusion: () => null }));

it.each(Array.from({length:14}, (_,i) => i+1).flatMap(annex => [true,false].map(preview => ({annex,preview}))))(
  'keeps only its own assessment fields in shared NR15 wizard: annex=$annex presentation=$preview', ({annex,preview}) => {
    mockPresentation = preview ? {annex:String(annex),basisParagraphs:[],sources:[]} : undefined;
    const value = {realActivity:'Atividade preservada.',activities:[],annex8Assessment:{version:1,method:'CONFIRMED',representative:'CONFIRMED',reference:'Referência anterior',findings:'Texto anterior'}};
    const props: any = {data:{risk:{id:'risk',type:annex<=10?'FIS':'QUI',appendix:String(annex),activities:[]},occupationalRiskData:{exposure:'HI'}},watch:()=>value,setValue:jest.fn(),onClose:jest.fn(),onCloseUnsaved:jest.fn(),loading:false,isDirty:false};
    const snapshot=JSON.stringify(value);
    // Inspect the actual condition/evidence branch without navigating or saving an assessment.
    jest.spyOn(React,'useState').mockImplementationOnce(() => [2,jest.fn()] as any);
    let html: string;
    try { html=renderToStaticMarkup(React.createElement(Nr15ActivityWizard,props)); }
    finally { jest.restoreAllMocks(); }
    expect(html).toContain('scenario-evidence');
    for(const n of [7,8,9,10]) expect(html.includes(`fields-annex${n}`)).toBe(n===annex);
    expect(JSON.stringify(value)).toBe(snapshot);
    expect(props.setValue).not.toHaveBeenCalled();
  },
);


const annex7Complete = {version:1,inspectedOn:'',reference:'',inspection:'',radiation:'UV',exposure:'PRESENT',protection:'INADEQUATE',protectionAnalysis:'',decision:'AUTO',basis:''};
it.each([false,true].flatMap(accepted=>[
 {accepted, assessment:undefined, expected:'pending', name:'absent assessment'},
 {accepted, assessment:{...annex7Complete,radiation:'UNKNOWN'}, expected:'pending', name:'unknown radiation'},
 {accepted, assessment:{...annex7Complete,exposure:'UNKNOWN'}, expected:'pending', name:'unknown exposure'},
 {accepted, assessment:{...annex7Complete,protection:'INSUFFICIENT'}, expected:'pending', name:'unknown adequacy'},
 {accepted, assessment:{...annex7Complete,decision:'NOT_CHARACTERIZED',basis:'Decisão específica'}, expected:'pending', name:'contradictory decision'},
 {accepted, assessment:annex7Complete, expected:'complete', name:'complete automatic assessment with optional fields empty'},
 {accepted, assessment:{...annex7Complete,radiation:'BLACK_LIGHT',exposure:'UNKNOWN',protection:'INSUFFICIENT'}, expected:'complete', name:'excluded radiation without unnecessary questions'},
]))('sets Annex 7 conditions to $expected: $name, accepted=$accepted',({accepted,assessment,expected})=>{
 mockPending=expected==='pending';mockPresentation={annex:'7',status:mockPending?'INCONCLUSIVE':'CHARACTERIZED'};
 const value={realActivity:'Soldagem elétrica.',activities:[],annex7Assessment:assessment,nr15ActivityReview:{accepted,version:1,context:'current'}};
 const setValue=jest.fn(), before=JSON.stringify(value);
 renderToStaticMarkup(React.createElement(Nr15ActivityWizard,{data:{risk:{id:'r',type:'FIS',appendix:'7',activities:[]},occupationalRiskData:{}},watch:()=>value,setValue,onClose:jest.fn(),onCloseUnsaved:jest.fn(),loading:false,isDirty:false} as any));
 const conditions=mockSections[2].find((s:any)=>s.id==='conditions');
 expect(conditions.state).toBe(expected);expect(conditions.statusLabel).toBeUndefined();
 expect(mockSections[2].find((s:any)=>s.id==='consent').state).toBe(accepted?'complete':'pending');
 expect(JSON.stringify(value)).toBe(before);expect(setValue).not.toHaveBeenCalled();mockPending=false;
});
