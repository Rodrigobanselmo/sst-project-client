import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { annex13Substeps, annex13OpeningTarget } from './annex13-substeps';
import { Annex13DeclarationForm } from './Annex13DeclarationForm';
import { Annex13Conclusion } from '@v2/features/sst-operational/Annex13Diagnostic';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Stack, Typography } from '@mui/material';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { nr15ChemicalReview } from 'core/utils/risk-insalubrity';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { ActivityForm } from './ActivityForm';
import { activityPresentation } from './ActivityForm/activity-presentation';
import {
  ScenarioEvidence,
} from './BenzeneActivityWizard';
import { BENZENE_WIZARD_STEPS } from './benzene-wizard-flow';
import { annex13WizardReachableStep, annex13WizardStepError } from './annex13-wizard-flow';

export function Annex13ActivityWizard(props: IUseModalActivity) {
  const [aiPending, setAiPending] = useState(false);
  const [hypothesisPending, setHypothesisPending] = useState(false);
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [substeps, setSubsteps] = useState<Record<number,string>>({});
  const [notice, setNotice] = useState('');
  useEffect(() => { if (!aiPending) setNotice(previous => previous==='Use ou ignore a sugestão gerada antes de avançar.'?'':previous); }, [aiPending]);
  const [reviewAttempt, setReviewAttempt] = useState(0);
  const [selectionAttempt, setSelectionAttempt] = useState(0);
  const openingChosen = useRef(false);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const value = props.watch();
  const reachable = annex13WizardReachableStep(value, props.data.risk, props.data.exposure ?? props.data.occupationalRiskData?.exposure);
  const accessible = Math.min(Math.max(visited, reachable), reachable < 3 ? 2 : 3);
  const row = { ...props.data.occupationalRiskData, exposure: props.data.exposure ?? props.data.occupationalRiskData?.exposure };
  const sections = annex13Substeps(props.data.risk,row,value,props.isDirty);
  if (hypothesisPending) sections[1][1] = {...sections[1][1],state:'pending',help:'Use ou ignore a sugestão gerada antes de avançar.'};
  if (aiPending) sections[0][1] = {...sections[0][1],state:'pending',help:'Revise a sugestão gerada e escolha usar ou ignorar antes de avançar.'};
  useEffect(() => {
    if (openingChosen.current || !Array.isArray(value.activities) || typeof value.realActivity !== 'string') return;
    openingChosen.current = true;
    const target = annex13OpeningTarget(sections);
    setStep(target.step);
    setVisited(target.step);
    setSubsteps(previous=>({...previous,[target.step]:target.id}));
  }, [value.activities, value.realActivity, sections]);
  const activeSection = sections[step].find(item => item.id === substeps[step]) || sections[step][0];
  const selectSubstep = (id: string) => setSubsteps(previous => ({...previous,[step]:id}));
  const review = nr15ChemicalReview(props.data.risk);
  const selected = value.activities || [];
  const hasSelection = selected.some((a) => a.activityType === 'INSALUBRIDADE');
  useEffect(() => {
    if (hasSelection) setNotice('');
  }, [hasSelection]);
  const current = BENZENE_WIZARD_STEPS[step];
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step && hypothesisPending && next > 1) { setStep(1); setSubsteps(previous=>({...previous,1:'hypothesis-ai'})); setNotice('Use ou ignore a sugestão gerada antes de avançar.'); return; }
    if (next > step && aiPending) { setStep(0); setSubsteps(previous=>({...previous,0:'suggestion'})); setNotice('Use ou ignore a sugestão gerada antes de avançar.'); return; }
    if (next > step) {
      for (let at = 0; at < next; at++) {
        const message = annex13WizardStepError(at, value, props.data.risk, props.data.exposure ?? props.data.occupationalRiskData?.exposure);
        if (message) {
          setNotice(message);
          if (at === 1) { setSelectionAttempt((attempt) => attempt + 1); setSubsteps(previous=>({...previous,1:'selection'})); }
          if (at === 2) { setReviewAttempt((attempt) => attempt + 1); setSubsteps(previous=>({...previous,2:sections[2].find(item=>item.state==='pending')?.id || 'consent'})); }
          setStep(at);
          return;
        }
      }
    }
    setNotice('');
    setStep(next);
    setVisited((last) => Math.max(last, next));
  };
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step, activeSection.id]);
  useEffect(() => {
    if (props.submitError) {
      if (/caracterização técnica|cenário mudou/i.test(props.submitError)) {
        setStep(2);
        setSubsteps(previous=>({...previous,2:sections[2].find(item=>item.state==='pending')?.id || 'consent'}));
        setReviewAttempt((attempt) => attempt + 1);
        props.clearErrors('realActivity');
      } else setStep(0);
    }
  }, [props.submitError]);
  const buttons: IModalButton[] = [
    {
      text: 'Cancelar',
      type: 'button',
      disabled: props.loading,
      onClick: props.onCloseUnsaved,
    },
    ...(step > 0
      ? [
          {
            text: 'Voltar',
            type: 'button' as const,
            arrowBack: true,
            disabled: props.loading,
            onClick: () => { const index=sections[step].findIndex(item=>item.id===activeSection.id); if(index>0) selectSubstep(sections[step][index-1].id); else move(step-1); },
          },
        ]
      : []),
    step < 3
      ? {
          text: 'Avançar',
          type: 'button',
          arrowNext: true,
          disabled: props.loading,
          onClick: (event) => {
            event.preventDefault();
            const index = sections[step].findIndex(item=>item.id===activeSection.id);
            const next = sections[step].slice(index+1).find(item=>item.state==='pending' || item.state==='complete');
            if (next) selectSubstep(next.id); else move(step + 1);
          },
        }
      : props.isDirty
        ? { text: 'Salvar avaliação', type: 'submit', disabled: props.loading }
        : {
            text: 'Concluir revisão e sair',
            type: 'button',
            disabled: props.loading,
            onClick: () => props.onClose(),
          },
  ];
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Avaliação de insalubridade do Anexo 13"
      sx={{
        width: 'min(1120px, calc(100vw - 24px))',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (props.loading) return;
        if (aiPending) { move(1); return; }
        if (hypothesisPending) { move(2); return; }
        if (step < 3) {
          move(step + 1);
          return;
        }
        if (!props.isDirty) {
          props.onClose();
          return;
        }
        for (let at = 0; at < 3; at++) {
          const message = annex13WizardStepError(at, value, props.data.risk, props.data.exposure ?? props.data.occupationalRiskData?.exposure);
          if (message) {
            setNotice(message);
            if (at === 1) { setSelectionAttempt((attempt) => attempt + 1); setSubsteps(previous=>({...previous,1:'selection'})); }
          if (at === 2) { setReviewAttempt((attempt) => attempt + 1); setSubsteps(previous=>({...previous,2:sections[2].find(item=>item.state==='pending')?.id || 'consent'})); }
            setStep(at);
            return;
          }
        }
        void props.handleSubmit(props.onSubmit as any)(event);
      }}
    >
      <SModalHeader
        title={`Insalubridade — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline step={step} accessible={accessible} sections={sections} disabled={props.loading} onSelect={move} />
      <Box ref={scroll} sx={{overflowY:'auto',minHeight:0,mt:4,pr:2}}>
        <Stack direction={{xs:'column',md:'row'}} spacing={6} sx={{alignItems:'flex-start'}}>
          <Box sx={{width:{xs:'100%',md:220},flexShrink:0}}>
            <Annex13SubTimeline step={step} sections={sections[step]} active={activeSection.id} disabled={props.loading} onSelect={selectSubstep} />
          </Box>
          <Box component="section" aria-labelledby="annex13-step-heading" sx={{minWidth:0,flex:1,width:'100%',pb:6}}>
            <Typography variant="caption" color="text.secondary">{current.label} · {activeSection.id === 'exposure' ? 'Disponível' : activeSection.state === 'info' ? 'Consulta' : activeSection.state === 'optional' ? 'Opcional' : activeSection.state === 'complete' ? 'Concluída' : 'Ação necessária'}</Typography>
            <Typography ref={heading} component="h2" tabIndex={-1} id="annex13-step-heading" color="text.primary" sx={{fontSize:'1.1rem',fontWeight:600,mt:2,outline:'none'}}>{`${activeSection.number || `${step + 1}.${sections[step].indexOf(activeSection) + 1}`} `}{activeSection.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{mt:2,mb:5}}>{activeSection.help}</Typography>
            {notice && <Alert severity="warning" sx={{mb:4}}>{notice}</Alert>}
            {props.submitError && <Alert severity="error" sx={{mb:4}}>{props.submitError}</Alert>}
            <Box sx={{display:step>1 || (step===1 && activeSection.id==='references')?'none':undefined}}>
              <ActivityForm {...props} onHypothesisPendingChange={setHypothesisPending} biologicalSelectionPanel={step===1?activeSection.id:undefined} onAiPendingChange={setAiPending} activityStep={step} annex13Substep={step===0?activeSection.id:undefined} selectionRequired={step===1 && !!notice && !hasSelection} selectionAttempt={selectionAttempt} />
            </Box>
            <Stack spacing={5} sx={{display:step===1 && activeSection.id==='references'?'flex':'none'}}>
              {!selected.length && <Typography color="text.primary">Nenhuma operação selecionada. Volte a “Selecionar operação”.</Typography>}
              {selected.map((activity,index)=>{const item=activityPresentation(activity);return <Stack key={index} spacing={2} sx={{p:4,border:'1px solid',borderColor:'divider',borderRadius:'12px'}}>
                <Typography variant="caption" color="text.secondary">{item.reference}</Typography>
                <Typography variant="body2" color="text.primary">{item.label}</Typography>
                {item.detail && <Typography variant="body2" color="text.secondary">{item.detail}</Typography>}
                {activity.grauInsalubridade && <Typography variant="body2" color="text.primary">Grau de referência: {({MIN:'10%',MED:'20%',MAX:'40%'} as Record<string,string>)[activity.grauInsalubridade]}</Typography>}
              </Stack>})}
              <Box component="details"><Box component="summary" sx={{cursor:'pointer',color:'text.secondary'}}>Consultar critérios completos do agente</Box><Typography variant="body2" color="text.primary" sx={{mt:3}}>{review?.condition || 'Consulte as condições das referências selecionadas.'}</Typography></Box>
            </Stack>
            <Stack spacing={5} sx={{display:step===2?'flex':'none'}}>
              <Box sx={{display:activeSection.id==='exposure'?'block':'none'}}><ScenarioEvidence data={props.data} /></Box>
              <Annex13DeclarationForm {...props} section={activeSection.id} reviewAttempt={reviewAttempt} />
            </Stack>
            <Stack spacing={5} sx={{display:step===3 && activeSection.id==='conclusion'?'flex':'none'}}>
              <Annex13Conclusion risk={props.data.risk} row={{...row,activities:value}} />
            </Stack>
            <Stack spacing={4} sx={{display:step===3 && activeSection.id==='saving'?'flex':'none'}}>
              <Typography color="text.primary">{props.isDirty ? 'Confira o resultado e use “Salvar avaliação” no rodapé para gravar as alterações.' : 'Não há alterações locais. Você pode concluir a revisão e sair.'}</Typography>
              {sections[3][0].state==='pending' && <Alert severity="warning">Há pendências técnicas na conclusão. Consulte “Resultado e fundamentação” para identificar o motivo. Salvar não elimina essas pendências.</Alert>}
            </Stack>
          </Box>
        </Stack>
      </Box>
      <SModalButtons
        loading={props.loading}
        buttons={
          step === 3
            ? assessmentFinalButtons(buttons, props.onCloseUnsaved, props.loading)
            : buttons
        }
        onClose={props.onCloseUnsaved}
        sx={{ flexShrink: 0 }}
      />
    </SModalPaper>
  );
}
