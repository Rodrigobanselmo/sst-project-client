import {useEffect,useState} from 'react';
import {useQuery,useQueryClient} from 'react-query';
import {Alert,Dialog,DialogTitle,DialogContent,Stack,Typography,TextField,RadioGroup,Radio,FormControlLabel,Link} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {SActionButton} from '@v2/components/atoms/SActionButton/SActionButton';
import {SCircularCheckbox} from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {SModalButtons} from 'components/molecules/SModal/components/SModalButtons';
import {useGetCompanyId} from 'core/hooks/useGetCompanyId';
import {ApiRoutesEnum} from 'core/enums/api-routes.enums';
import {api} from 'core/services/apiClient';
import {SstDateField,useSstDateValidity} from './SstDateField';
import {esocialFormFieldsSx} from './EsocialFormSection';
const declarationLabels:Record<string,string>={selection:'Confirmo a seleção e o dimensionamento adequados da proteção para o agente, as concentrações e as limitações de uso.',task:'Confirmo a adequação à tarefa, ao usuário, aos demais EPIs e às vias de exposição pertinentes.',fitness:'Confirmo a aptidão pertinente ao uso do respirador.',fit:'Confirmo o ajuste adequado e o atendimento aos requisitos de vedação aplicáveis ao equipamento e ao usuário.',implementation:'Confirmo o cumprimento dos requisitos aplicáveis de uso e gestão do PPR, incluindo treinamento, conservação e manutenção.',filters:'Confirmo a compatibilidade dos filtros/cartuchos e os critérios adequados de substituição para as condições reais.',air:'Confirmo o atendimento aos requisitos aplicáveis de ar respirável, suprimento/autonomia e operação do equipamento.'};
const labels:Record<string,string>={efficientlyCheck:'Eficaz',epcCheck:'Medidas coletivas/administrativas consideradas',longPeriodsCheck:'Condições de funcionamento',validationCheck:'Validade',tradeSignCheck:'Periodicidade de troca',sanitationCheck:'Higienização',maintenanceCheck:'Manutenção',unstoppedCheck:'Uso ininterrupto',trainingCheck:'Treinamento'};
export function isAnnex11NeutralizationRisk(risk:any,row:any){return String(risk?.appendix)==='11'&&(row?.json?.type==='QUI'||row?.json?.chemicalMeasurementVersion===1)&&!row?.activities?.annex13Declaration&&!(row?.activities?.activities||[]).some((a:any)=>a.activityType==='INSALUBRIDADE');}
export function Annex11NeutralizationDialog({row,workspaceId,onClose,readOnly=false}:any){
 const {companyId}=useGetCompanyId();const cache=useQueryClient();
 const unit=workspaceId||row?.workspaceId;
 const url=`${ApiRoutesEnum.RISK_DATA}/${companyId}/${row?.riskFactorGroupDataId}/assessment/${row?.id}/annex11-neutralization`;
 const query=useQuery(['annex11-neutralization',row?.id,unit],async()=> (await api.get(url,{params:{workspaceId:unit}})).data,{enabled:!!row?.id&&!!unit,retry:false,staleTime:0});
 const [mode,setMode]=useState<'DECLARATORY'|'EVIDENCE'|null>(null);
 const [draft,setDraft]=useState<any>(null),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const {datesValid,dateFieldValidity}=useSstDateValidity();
 useEffect(()=>{if(query.data&&!draft){const p=query.data.proof;setDraft({mode:p?.mode||'EVIDENCE',declarations:p?.declarations||{},kind:p?.kind||(query.data.epis.length&&query.data.epis.every((e:any)=>/adução|autônom/i.test(e.equipment))?'AIR':'FILTER'),epiIds:p?.epiIds||[],evidence:p?.evidence||{},basis:p?.basis||'',reviewDate:p?.reviewDate||'',validUntil:p?.validUntil||'',accepted:false});}},[query.data,draft]);
 const change=(patch:any)=>setDraft((d:any)=>({...d,...patch,accepted:patch.accepted===true}));
 const close=()=>{if(!saving)onClose();};
 const save=async(decision:string)=>{if(saving||readOnly||query.isError||query.isFetching||!datesValid||!draft)return;setSaving(true);setError('');try{await api.post(url,{...draft,decision,context:query.data.context},{params:{workspaceId:unit}});await cache.invalidateQueries();onClose();}catch(e:any){const m=e?.response?.data?.message;setError(Array.isArray(m)?m.join(' '):typeof m==='string'?m:'Não foi possível confirmar a gravação. Confira os dados e tente novamente.');}finally{setSaving(false);}};
 const existingReady=!!draft?.epiIds?.length&&draft.epiIds.every((id:number)=>{const epi=query.data?.epis.find((e:any)=>e.id===id);return epi&&Object.values(epi.checks).every(Boolean);});
 const applicable=(query.data?.requirements||[]).filter((r:any)=>!r.kind||r.kind===draft?.kind);
 const allDeclared=applicable.length>0&&applicable.every((r:any)=>draft?.declarations?.[r.id]===true);
 const complete=!!draft&&!!draft.reviewDate&&!!draft.validUntil&&(mode==='DECLARATORY'?allDeclared:draft.basis.trim().length>=40&&applicable.every((r:any)=>(draft.evidence[r.id]||'').trim().length>=20));
 const choose=(choice:'DECLARATORY'|'EVIDENCE')=>{setMode(choice);change({mode:choice});};
 return <Dialog open fullWidth maxWidth="md" scroll="paper" onClose={close} aria-labelledby="annex11-neutralization-title" PaperProps={{sx:{borderRadius:'24px'}}}>
  <DialogTitle id="annex11-neutralization-title" sx={{display:'flex',gap:6,alignItems:'center',fontWeight:400,color:'text.primary'}}><Typography component="span" sx={{flex:1,fontSize:'20px',fontWeight:400,color:'text.primary'}}>Enquadramento — Neutralização por EPI — Anexo 11</Typography><SActionButton aria-label="Fechar comprovação de neutralização" onClick={close} disabled={saving}><CloseRoundedIcon/></SActionButton></DialogTitle>
  <DialogContent dividers><Stack spacing={8} sx={esocialFormFieldsSx}>
   {!mode&&<Stack spacing={6}><Typography color="text.primary">Como deseja registrar a avaliação de neutralização?</Typography><Typography variant="body2" color="text.primary">Escolha confirmar o cumprimento dos requisitos em um checklist declaratório ou registrar as evidências em detalhe. As duas modalidades preservam o responsável, a data e o histórico. O SimpleSST não certifica a eficácia física do equipamento.</Typography><SActionButton appearance="glass" disabled={!draft||query.isError} onClick={()=>choose('DECLARATORY')}>Checklist declaratório</SActionButton><SActionButton appearance="glass" disabled={!draft||query.isError} onClick={()=>choose('EVIDENCE')}>Registro de evidências</SActionButton>{query.data?.proof&&<Typography variant="body2" color="text.primary">Modalidade da última revisão: {query.data.proof.mode==='DECLARATORY'?'Checklist declaratório':'Registro de evidências'}.</Typography>}</Stack>}
   {mode&&<Alert severity="info">{mode==='DECLARATORY'?'Checklist declaratório: confirme que cumpriu os requisitos aplicáveis. Não é necessário cadastrar documentos ou descrever evidências nesta modalidade.':'Registro de evidências: identifique os documentos ou registros e fundamente a conclusão.'} A concentração ambiental e os alertas preventivos são preservados. O CA e o campo “Eficaz” isoladamente não substituem esta avaliação; o SimpleSST registra a declaração ou as evidências, sem certificar fisicamente o equipamento.</Alert>}
   {query.isLoading&&<Typography>Carregando os EPIs e a comprovação…</Typography>}
   {(query.isError||!unit)&&<Alert severity="error">Não foi possível consultar esta avaliação. Confira o estabelecimento e reabra Enquadramento.</Alert>}
   {query.data&&draft&&mode&&<>
    <Alert severity={['DEMONSTRATED','DECLARED'].includes(query.data.status)?'success':'warning'}>{query.data.text}</Alert>
    <Typography color="text.primary">1. EPIs já vinculados à avaliação</Typography>
    {!query.data.epis.length&&<Alert severity="warning">Nenhum EPI vinculado. Adicione o equipamento na coluna EPI e confira suas respostas de eficácia antes de reconhecer neutralização.</Alert>}
    {query.data.epis.map((epi:any)=><Stack key={epi.id} spacing={3}><FormControlLabel sx={{m:0,'& .MuiFormControlLabel-label':{color:'text.primary'}}} disabled={readOnly||saving} control={<SCircularCheckbox checked={draft.epiIds.includes(epi.id)} onChange={e=>change({epiIds:e.target.checked?[...draft.epiIds,epi.id]:draft.epiIds.filter((id:number)=>id!==epi.id)})}/>} label={`${epi.equipment} — CA ${epi.ca}`}/><Typography variant="body2" color="text.primary">{Object.entries(epi.checks).map(([k,v])=>`${labels[k]||k}: ${v?'Sim':'Não'}`).join(' · ')}</Typography></Stack>)}
    <Typography variant="body2" color="text.secondary">Respostas consultadas no vínculo existente do EPI. Edite-as na coluna EPI; elas não são repetidas nesta comprovação.</Typography>
    <Typography color="text.primary">2. Comprovação específica do cenário</Typography>
    <RadioGroup sx={{'& .MuiFormControlLabel-label':{color:'text.primary'}}} aria-label="Tipo de proteção respiratória" value={draft.kind} onChange={(_,kind)=>change({kind})}><FormControlLabel value="FILTER" disabled={readOnly||saving} control={<Radio/>} label="Respirador purificador de ar (filtros/cartuchos)"/><FormControlLabel value="AIR" disabled={readOnly||saving} control={<Radio/>} label="Adução de ar ou equipamento autônomo"/></RadioGroup>
    {mode==='DECLARATORY'?<Stack spacing={5}>
      <FormControlLabel sx={{m:0,'& .MuiFormControlLabel-label':{color:'text.primary'}}} disabled={readOnly||saving} control={<SCircularCheckbox checked={allDeclared} indeterminate={!allDeclared&&applicable.some((r:any)=>draft.declarations?.[r.id]===true)} onChange={e=>change({declarations:{...draft.declarations,...Object.fromEntries(applicable.map((r:any)=>[r.id,e.target.checked]))}})}/>} label="Marcar todos os aplicáveis"/>
      <Typography variant="body2" color="text.primary">Marcar todos preenche somente as declarações abaixo. A seleção do EPI e o aceite final permanecem separados.</Typography>
      {applicable.map((r:any)=><FormControlLabel key={r.id} sx={{m:0,'& .MuiFormControlLabel-label':{color:'text.primary'}}} disabled={readOnly||saving} control={<SCircularCheckbox checked={draft.declarations?.[r.id]===true} onChange={e=>change({declarations:{...draft.declarations,[r.id]:e.target.checked}})}/>} label={declarationLabels[r.id]||r.label}/>) }
    </Stack>:<>    {applicable.map((r:any)=><Stack key={r.id} spacing={3}><Typography color="text.primary">{r.label}</Typography><Typography variant="body2" color="text.primary">{r.detail}</Typography><TextField label={`Evidências — ${r.label}`} fullWidth multiline minRows={2} disabled={readOnly||saving} value={draft.evidence[r.id]||''} inputProps={{maxLength:4000}} onChange={e=>change({evidence:{...draft.evidence,[r.id]:e.target.value}})} helperText="Identifique documento/registro, data, abrangência e resultado. Se não aplicável, justifique tecnicamente. Não inclua dados clínicos."/></Stack>)}
    </>}
    <SstDateField label="Data da revisão" value={draft.reviewDate} disabled={readOnly||saving} onChange={reviewDate=>change({reviewDate})} onValidityChange={dateFieldValidity('reviewDate')}/>
    <SstDateField label="Revalidar até" value={draft.validUntil} disabled={readOnly||saving} onChange={validUntil=>change({validUntil})} onValidityChange={dateFieldValidity('validUntil')}/>
    <TextField label={mode==='DECLARATORY'?'Observações (opcional)':'Fundamentação da neutralização e abrangência'} fullWidth multiline minRows={3} disabled={readOnly||saving} value={draft.basis} inputProps={{maxLength:6000}} onChange={e=>change({basis:e.target.value})}/>
    <FormControlLabel sx={{m:0,'& .MuiFormControlLabel-label':{color:'text.primary'}}} disabled={readOnly||saving} control={<SCircularCheckbox checked={draft.accepted} onChange={e=>change({accepted:e.target.checked})}/>} label={mode==='DECLARATORY'?'Declaro, sob minha responsabilidade, que cumpri os requisitos aplicáveis assinalados e confirmo a neutralização por EPI para as condições e a abrangência examinadas.':'Revisei as evidências identificadas e adoto a fundamentação de neutralização para as condições e a abrangência examinadas.'}/>
    <Typography color="text.primary">Base técnica</Typography>
    <Typography variant="body2">NR-15, itens 15.4.1 e 15.4.1.2; NR-6, seleção e uso; hierarquia de prevenção da NR-1; PPR da Fundacentro, 4ª edição (2016), capítulos 3 a 13. Aplicar os requisitos pertinentes ao equipamento e ao cenário.</Typography>
    {(query.data.sources||[]).map((source:any)=><Link key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</Link>)}
    <Typography variant="body2">Histórico preservado: {query.data.history.length} revisões. {query.data.proof?.audit?`Última revisão: ${new Date(query.data.proof.audit.at).toLocaleString('pt-BR')} · responsável ${query.data.proof.audit.userId}.`:''}</Typography>
   </>}
   {error&&<Alert severity="error">{error}</Alert>}
  </Stack></DialogContent>
  <SModalButtons p={6} mt={0} buttons={!mode?[{text:'Fechar',onClick:close,disabled:saving}]:[{text:'Voltar',onClick:()=>{setMode(null);change({accepted:false});},disabled:saving},{text:'Cancelar',onClick:close,disabled:saving},{text:'Salvar pendência',appearance:'glass',onClick:()=>save('DRAFT'),disabled:saving||readOnly||query.isError||query.isFetching||!draft||!datesValid},{text:'Confirmar neutralização',onClick:()=>save('CONFIRM'),disabled:saving||readOnly||query.isError||query.isFetching||!draft?.accepted||!existingReady||!complete||!datesValid}]}/>
 </Dialog>;
}
