import {useState} from 'react';
import {Controller,useWatch} from 'react-hook-form';
import {Alert,Box,MenuItem,Stack,TextField,Typography} from '@mui/material';
import {SActionButton} from '@v2/components/atoms/SActionButton/SActionButton';
import {Annex11JourneyPanel} from '@v2/features/sst-operational/Annex11JourneyPanel';
import {CHEMICAL_SAMPLE_LABELS,chemicalSampleGroups} from 'core/utils/chemical-sample';
import {chemicalMeasurementToday,chemicalNumber,chemicalResultAtDate,fractionLabel,resultNumber} from 'core/utils/chemical-measurement';
import {currentChemicalRecords,nextMeasurementDay} from 'core/utils/chemical-measurement-history';
import {validAnnex11Journey} from 'core/utils/annex11-journey';
import {civilDateDisplay} from '@v2/features/sst-operational/civil-date';
import {MeasurementChangeDialog} from './MeasurementChangeDialog';
import type {IUseModalQuantity} from '../../hooks/useModalAddQuantity';

export function Annex11SampleForm({data,control,setValue,measurementChanges,chooseMeasurementChange,clearMeasurementError,setJourney,resetSample,initialAnnex11Journey}:IUseModalQuantity){
 const groups=chemicalSampleGroups(data.risk), registered=currentChemicalRecords(data.risk,data);
 const [type,setType]=useState(''),[choosing,setChoosing]=useState(false);
 const groupId=useWatch({control,name:'chemicalSample.groupId'}) as string;
 const group=groups.find(g=>g.id===groupId), available=groups.filter(g=>g.type===type);
 const existing=group?.criteria.map(c=>registered[c.id]).filter(Boolean)||[];
 const authorized=!!group&&existing.every(r=>!!measurementChanges[r.result.criterion.id]);
 const currentForDialog=[...existing].sort((a,b)=>(b.effectiveFrom||'').localeCompare(a.effectiveFrom||''))[0];
 const hasJourney=!!group?.criteria.some(c=>c.field==='nr15lt'&&c.type==='JOURNEY');
 const selectGroup=(id:string)=>{resetSample();setValue('chemicalSample.groupId',id);};
 return <Stack spacing={10} sx={{width:{xs:'100%',sm:700},maxWidth:'100%',mt:8}}>
  <Alert severity="info">Lance uma amostra por vez. O resultado será comparado com todos os limites do mesmo tipo, unidade e fração. Você não precisa preencher os outros tipos de amostra.</Alert>
  <TextField select fullWidth label="Tipo de amostra" value={type} onChange={e=>{const t=e.target.value;setType(t);const list=groups.filter(g=>g.type===t);selectGroup(list.length===1?list[0].id:'');}}>
   <MenuItem value="">Escolha o tipo de amostra</MenuItem>
   {Object.entries(CHEMICAL_SAMPLE_LABELS).filter(([key])=>groups.some(g=>g.type===key)).map(([key,label])=><MenuItem key={key} value={key}>{label}</MenuItem>)}
  </TextField>
  {!!type&&available.length>1&&<TextField select fullWidth label="Unidade e fração da amostra" value={groupId||''} onChange={e=>selectGroup(e.target.value)}>
   <MenuItem value="">Escolha a unidade e a fração</MenuItem>
   {available.map(g=><MenuItem key={g.id} value={g.id}>{g.unit} — {fractionLabel(g.fraction)}</MenuItem>)}
  </TextField>}
  {group&&<>
   <Typography color="text.primary">Comparações desta amostra — {group.unit} · {fractionLabel(group.fraction)}</Typography>
   <Stack spacing={4}>
    {group.criteria.map(c=>{const adjusted=c.field==='nr15lt'&&c.type==='JOURNEY'&&validAnnex11Journey(data.annex11Journey);const limit=adjusted?Number(((chemicalNumber(c.limit)||0)*data.annex11Journey!.factor).toPrecision(12)):c.limit;return <Box key={c.id}>
     <Typography color="text.primary">{c.label}: limite {limit} {c.unit}{adjusted?` (cadastro: ${c.limit} ${c.unit})`:''}.</Typography>
     {!!c.notes&&<Typography color="text.primary" variant="body2">{c.notes}</Typography>}
    </Box>;})}
   </Stack>
   {group.type==='JOURNEY'&&<Typography color="text.primary" variant="body2">TWA é o resultado representativo da jornada. Este lançamento não alimenta STEL, teto ou VMP. Confirme que a amostragem atende às condições das referências indicadas.</Typography>}
   {group.type==='STEL'&&<Typography color="text.primary" variant="body2">Informe o resultado de curta duração conforme o período de referência aplicável. Ele não substitui a média da jornada nem uma amostra de teto.</Typography>}
   {group.type==='CEILING'&&<Typography color="text.primary" variant="body2">Informe a amostra pontual destinada à comparação com valor teto. Teto e VMP são critérios separados.</Typography>}
   {group.type==='MAXIMUM'&&<Typography color="text.primary" variant="body2">Este resultado será usado somente no VMP da NR-15. Não substitui a média da jornada.</Typography>}
   {!!existing.length&&<Box sx={{border:1,borderColor:'divider',borderRadius:'24px',p:8}}>
    <Typography color="text.primary" sx={{mb:4}}>Dados registrados — preservados até salvar</Typography>
    {existing.map(latest=>{const row=chemicalResultAtDate(data,latest.result.criterion.id)||latest;return <Typography key={latest.result.criterion.id} color="text.primary">{latest.result.criterion.label}: {row.result.value} {row.result.criterion.unit}{row.measuredOn?` · coleta ${civilDateDisplay(row.measuredOn)}`:''}{latest.effectiveFrom&&latest.effectiveFrom>chemicalMeasurementToday()?` · programado ${latest.result.value} desde ${civilDateDisplay(latest.effectiveFrom)}`:''}.</Typography>;})}
    {new Set(existing.map(r=>r.result.value)).size>1&&<Alert severity="warning" sx={{mt:6}}>Há resultados anteriores diferentes para a mesma unidade e fração. Eles continuam preservados. Ao confirmar uma atualização, o novo resultado único será aplicado às referências indicadas.</Alert>}
    <SActionButton sx={{mt:6}} onClick={()=>setChoosing(true)}>{authorized?'Rever atualização da amostra':'Atualizar resultado da amostra'}</SActionButton>
    {authorized&&<Typography color="text.primary" variant="body2" sx={{mt:4}}>{measurementChanges[existing[0].result.criterion.id].intent==='CORRECTION'?'Correção do dado atual, com registro da versão anterior.':`Nova medição; vigência anterior até ${civilDateDisplay(measurementChanges[existing[0].result.criterion.id].previousEndOn!)} e nova desde ${civilDateDisplay(nextMeasurementDay(measurementChanges[existing[0].result.criterion.id].previousEndOn!))}.`}</Typography>}
   </Box>}
   {group.criteria.map(c=>{const entry=data.chemicalMeasurementTimeline?.criteria?.[c.id];if(!entry||(!entry.history?.length&&!entry.corrections?.length))return null;return <Box key={c.id} component="details" sx={{border:1,borderColor:'divider',borderRadius:'24px',p:6}}>
    <Typography component="summary" color="text.primary" sx={{cursor:'pointer'}}>Histórico e revisões — {c.label}</Typography>
    <Stack spacing={4} sx={{mt:6}}>
     {entry.history?.map((r,i)=><Typography key={'h'+i} color="text.primary">{r.result.value} {r.result.criterion.unit} — {r.effectiveFrom?civilDateDisplay(r.effectiveFrom):'início não informado'} até {civilDateDisplay(r.effectiveThrough)}. {r.reason}</Typography>)}
     {entry.corrections?.map((r,i)=><Typography key={'c'+i} color="text.primary">Versão corrigida: {r.result.value} {r.result.criterion.unit}. {r.reason}</Typography>)}
    </Stack>
   </Box>;})}
   <Controller name="chemicalSample.value" control={control} defaultValue="" render={({field})=><TextField {...field} value={field.value||''} label="Resultado da amostra" fullWidth inputProps={{inputMode:'decimal',maxLength:80}} InputProps={{readOnly:existing.length>0&&!authorized}} onClick={()=>{if(existing.length&&!authorized)setChoosing(true);}} onKeyDown={e=>{if(existing.length&&!authorized&&(e.key.length===1||e.key==='Enter'||e.key==='Backspace')){e.preventDefault();setChoosing(true);}}} onPaste={e=>{if(existing.length&&!authorized){e.preventDefault();setChoosing(true);}}} onChange={e=>{field.onChange(e);clearMeasurementError();}} helperText={`Unidade: ${group.unit}. Informe somente este resultado; os demais tipos podem ficar sem preenchimento.`} FormHelperTextProps={{sx:{color:'text.primary'}}}/>}/>
   <Controller name="chemicalSample.evidence" control={control} defaultValue="" render={({field})=><TextField {...field} value={field.value||''} label="Referência da amostragem ou do laudo (opcional)" fullWidth inputProps={{maxLength:2000}} InputProps={{readOnly:existing.length>0&&!authorized}}/>}/>
  </>}
  {hasJourney&&<Annex11JourneyPanel groupId={data.homogeneousGroupId} initial={initialAnnex11Journey} onChange={setJourney}/>}
  {choosing&&currentForDialog&&<MeasurementChangeDialog current={currentForDialog} related={existing.map(r=>`${r.result.criterion.label}: ${r.result.value} ${r.result.criterion.unit}`)} onClose={()=>setChoosing(false)} onChoose={change=>{
    for(const row of existing)chooseMeasurementChange(row.result.criterion.id,change);
    setValue('chemicalSample.value',change.intent==='CORRECTION'&&new Set(existing.map(r=>r.result.value)).size===1?existing[0].result.value:'');
    setValue('chemicalSample.evidence','');setChoosing(false);
  }}/>}
  {!groups.length&&<Alert severity="warning">Não há limite com unidade cadastrada para este fator.</Alert>}
 </Stack>;
}
