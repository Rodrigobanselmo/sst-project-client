import { ANNEX8_WIZARD_STEPS, annex8WizardStepError } from './annex8-wizard-flow';
it('opens quantitative foundation without a duplicated activity or normative match',()=>{
 expect(ANNEX8_WIZARD_STEPS.map(s=>s.label)).toEqual(['Caracterização e exposição','Fundamentação','Revisão final']);
 expect(annex8WizardStepError(1,false)).toBeUndefined();
});
it('preserves professional review before the final stage',()=>{
 expect(annex8WizardStepError(2,false)).toContain('Revise a fundamentação');
 expect(annex8WizardStepError(2,true)).toBeUndefined();
});
