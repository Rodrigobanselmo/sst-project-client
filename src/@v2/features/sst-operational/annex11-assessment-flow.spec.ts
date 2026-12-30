import { assessmentFinalButtons } from './assessment-final-buttons';
import { persistActivityDraft } from 'core/utils/save-activity-draft';
import {
  ANNEX11_ASSESSMENT_STEPS,
  annex11AssessmentSections,
  annex11SavedNeutralization,
  annex11NeutralizationDirty,
  nextAnnex11AssessmentLocation as next,
} from './annex11-assessment-flow';
it('keeps the Annex 8 three-stage organization and consultative characterization', () => {
  expect(ANNEX11_ASSESSMENT_STEPS.map((step) => step.label)).toEqual([
    'Caracterização e exposição',
    'Fundamentação',
    'Revisão final',
  ]);
  const sections = annex11AssessmentSections(undefined, false, false);
  expect(sections[0][0].state).toBe('info');
  expect(sections[1][0].id).toBe('quantitative');
  expect(sections.flat().some((s) => s.state === 'pending')).toBe(false);
});
it.each(['DECLARED', 'DEMONSTRATED'])(
  'preserves valid saved %s status without inventing professional acceptance',
  (status) => {
    const sections = annex11AssessmentSections(status, false, false);
    expect(sections[1].find((s) => s.id === 'neutralization')?.state).toBe(
      'complete',
    );
    expect(sections[2].map((s) => s.id)).toEqual(['result']);
    expect(
      annex11AssessmentSections(status, false, true)[1].find(
        (s) => s.id === 'neutralization',
      )?.state,
    ).toBe('pending');
  },
);
it('retains pending/review status and distinguishes explicit acceptance', () => {
  for (const state of ['PENDING', 'REVIEW'])
    expect(annex11AssessmentSections(state, false, false)[1][1].state).toBe(
      'pending',
    );
  expect(annex11AssessmentSections('PENDING', true, true)[2]).toHaveLength(1);
  expect(annex11AssessmentSections('PENDING', true, true)[2][0].state).toBe(
    'info',
  );
});
it('navigates forward and back through every section without draft writes or technical gates', () => {
  let location = { step: 0, active: 'characterization' };
  const path = [location];
  for (let i = 0; i < 6; i++) {
    location = next(location.step, location.active, 1);
    path.push(location);
  }
  expect(path.map((s) => s.active)).toEqual([
    'characterization',
    'quantitative',
    'neutralization',
    'basis',
    'result',
    'result',
    'result',
  ]);
  expect(next(0, 'characterization', -1)).toEqual({
    step: 0,
    active: 'characterization',
  });
  expect(next(2, 'result', -1)).toEqual({ step: 1, active: 'basis' });
});
it('includes the specific mineral criteria between quantitative consultation and EPI without changing Annex 11 navigation', () => {
  expect(next(1, 'quantitative', 1, true)).toEqual({
    step: 1,
    active: 'identification',
  });
  expect(next(1, 'identification', 1, true)).toEqual({
    step: 1,
    active: 'neutralization',
  });
  expect(next(1, 'neutralization', -1, true)).toEqual({
    step: 1,
    active: 'identification',
  });
  expect(next(1, 'quantitative', 1)).toEqual({
    step: 1,
    active: 'neutralization',
  });
});
it('marks saved complete mineral criteria with a check and returns unsaved edits to pending without inventing acceptance', () => {
  expect(
    annex11AssessmentSections(undefined, false, false, {
      complete: true,
      dirty: false,
    })[1][1].state,
  ).toBe('complete');
  expect(
    annex11AssessmentSections(undefined, false, false, {
      complete: true,
      dirty: true,
    })[1][1].state,
  ).toBe('pending');
  expect(
    annex11AssessmentSections(undefined, false, false, {
      complete: false,
      dirty: false,
    })[1][1].state,
  ).toBe('pending');
  expect(
    annex11AssessmentSections(undefined, false, false, {
      complete: true,
      dirty: false,
    })[2][0].state,
  ).toBe('info');
});

it('keeps final review consultative regardless of saved, pending or locally accepted neutralization', () => {
  for (const status of [
    'DECLARED',
    'DEMONSTRATED',
    'PENDING',
    'REVIEW',
    undefined,
  ])
    for (const accepted of [true, false]) {
      const sections = annex11AssessmentSections(status, accepted, true);
      expect(sections[2].map((s) => s.id)).toEqual(['result']);
      expect(sections[2][0].state).toBe('info');
    }
});
it('uses the saved proof to reset the local draft without replaying audit or acceptance', () => {
  const data = {
    proof: {
      mode: 'DECLARATORY',
      kind: 'FILTER',
      epiIds: [7],
      declarations: { fit: true },
      evidence: { fit: 'Mantida' },
      basis: 'Texto preservado',
      reviewDate: '2026-12-29',
      validUntil: '2027-12-29',
      accepted: true,
      audit: { userId: 4 },
      context: 'server',
      decision: 'CONFIRM',
      version: 1,
    },
  };
  const before = JSON.stringify(data);
  const draft = annex11SavedNeutralization({ basis: 'anterior' }, data);
  expect(draft).toMatchObject({
    basis: 'Texto preservado',
    epiIds: [7],
    accepted: false,
    reviewDate: '2026-12-29',
  });
  expect(draft).not.toHaveProperty('audit');
  expect(draft).not.toHaveProperty('decision');
  expect(JSON.stringify(data)).toBe(before);
  expect(
    annex11AssessmentSections('DECLARED', draft.accepted, false)[1].find(
      (s) => s.id === 'neutralization',
    )?.state,
  ).toBe('complete');
});

it.each([11, 12])('keeps saving primary after returning to consultation and until persistence succeeds (Annex %s)', async () => {
  let initial: any = { mode: 'EVIDENCE', basis: 'Fundamentação anterior', accepted: false };
  const draft = { ...initial, mode: 'DECLARATORY', declarations: { fit: true }, accepted: false };
  const mode = null; // The consultation selector hides inputs, without discarding the draft.
  const actions = () => assessmentFinalButtons([{text:'Voltar',type:'button'}], jest.fn(), false,
    (mode || annex11NeutralizationDirty(initial, draft)) ? {text:'Salvar avaliação',type:'button'} : undefined);
  expect(actions().find(a=>a.text==='Salvar avaliação')?.appearance).toBe('brand-heavy');
  expect(actions().find(a=>a.text==='Concluir')?.appearance).toBe('glass');
  expect(annex11AssessmentSections('DECLARED',false,annex11NeutralizationDirty(initial,draft))[1].find(s=>s.id==='neutralization')?.state).toBe('pending');
  const failed = await persistActivityDraft(() => Promise.reject(new Error('Falha de comunicação')), () => { initial = {...draft}; });
  expect(failed.ok).toBe(false);
  expect(actions().find(a=>a.text==='Salvar avaliação')?.appearance).toBe('brand-heavy');
  let confirm!: () => void;
  const response = new Promise<void>(resolve => { confirm = resolve; });
  const saving = persistActivityDraft(() => response, () => { initial = {...draft}; });
  expect(actions().find(a=>a.text==='Concluir')?.appearance).toBe('glass');
  confirm();
  expect((await saving).ok).toBe(true);
  expect(actions().map(a=>a.text)).toEqual(['Voltar','Concluir']);
  expect(actions().find(a=>a.text==='Concluir')?.appearance).toBe('brand-heavy');
});
it('does not create unsaved changes merely by consulting an unchanged saved proof', () => {
 const proof={mode:'EVIDENCE',basis:'Texto preservado',accepted:false};
 expect(annex11NeutralizationDirty(proof,{...proof})).toBe(false);
 expect(annex11NeutralizationDirty(null,null)).toBe(false);
});
