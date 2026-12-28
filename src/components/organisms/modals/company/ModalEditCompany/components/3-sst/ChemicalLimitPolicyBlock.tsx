import React, {useEffect, useImperativeHandle, useState} from 'react';
import {Alert, Box, FormControl, FormControlLabel, Radio, RadioGroup, Tooltip, Typography} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {api} from 'core/services/apiClient';
import {queryClient} from 'core/services/queryClient';

type Mode='MOST_RESTRICTIVE'|'NR15_ACGIH';
type View={mode:Mode;revision:number};
export type SaveChemicalLimitPolicy=()=>Promise<void>;
const options: {value:Mode;label:string;help:string}[]=[
 {value:'MOST_RESTRICTIVE',label:'Limites mais restritivos (padrão)',help:'Na classificação preventiva dos agentes químicos, considera as referências aplicáveis da NR-15 e internacionais, adotando a comparação mais conservadora para o mesmo tipo de avaliação, período e unidade.'},
 {value:'NR15_ACGIH',label:'NR-15, com ACGIH na ausência de limite',help:'Prioriza os limites aplicáveis da NR-15, mesmo quando superiores aos internacionais. Na ausência de limite na NR-15 para o agente, usa a ACGIH como referência para prevenção, conforme o item 9.6.1.1 da NR-9. Sem limite aplicável nas duas fontes, informa a pendência.'},
];
export function ChemicalLimitPolicyBlock({companyId,saveRef}:{companyId:string;saveRef:React.Ref<SaveChemicalLimitPolicy>}){
 const [data,setData]=useState<View|null>(null),[draft,setDraft]=useState<Mode|null>(null),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 useEffect(()=>{let active=true;setData(null);setDraft(null);api.get<View>(`company/${companyId}/chemical-limit-policy`).then(r=>{if(active)setData(r.data)}).catch(()=>{if(active)setError('Não foi possível carregar o critério de limites. Reabra a configuração.');});return()=>{active=false};},[companyId]);
 useImperativeHandle(saveRef,()=>async()=>{
  if(!data){setError('Aguarde o carregamento do critério de limites.');throw Error('Critério indisponível');}
  if(!draft||draft===data.mode)return;
  setSaving(true);setError('');
  try{const r=await api.put<View>(`company/${companyId}/chemical-limit-policy`,{mode:draft,revision:data.revision});setData(r.data);setDraft(null);await queryClient.invalidateQueries({predicate:query=>JSON.stringify(query.queryKey).includes(companyId)});}
  catch(e:any){setError(e.response?.data?.message||'Não foi possível salvar o critério. Reabra a configuração.');throw e;}
  finally{setSaving(false);}
 },[companyId,data,draft]);
 return <Box sx={{mb:12}}>
  <Typography component="h3" sx={{fontWeight:400,color:'text.primary',mb:4}}>Limites de exposição para HO e PGR — agentes químicos</Typography>
  <FormControl disabled={!data||saving} fullWidth>
   <RadioGroup aria-label="Critério de limites de exposição para HO e PGR" value={draft??data?.mode??'MOST_RESTRICTIVE'} onChange={e=>setDraft(e.target.value as Mode)}>
    {options.map(option=><Box key={option.value} sx={{display:'flex',alignItems:'center',gap:2}}>
      <FormControlLabel value={option.value} control={<Radio/>} label={option.label} sx={{color:'text.primary'}}/>
      <Tooltip title={option.help} arrow enterTouchDelay={0}><Box component="span" tabIndex={0} aria-label={`Sobre ${option.label}`} sx={{display:'inline-flex',color:'text.secondary'}}><InfoOutlinedIcon fontSize="small"/></Box></Tooltip>
    </Box>)}
   </RadioGroup>
  </FormControl>
  <Typography variant="body2" color="text.secondary" sx={{mt:3}}>A escolha orienta a classificação preventiva dos agentes químicos. As medições e os históricos são preservados; a caracterização da insalubridade segue os critérios próprios da NR-15.</Typography>
  {error&&<Alert severity="error" sx={{mt:4}}>{error}</Alert>}
 </Box>;
}
