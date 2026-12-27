import {useEffect,useState} from 'react';
import {useQuery} from 'react-query';
import {Alert,Box,Dialog,DialogContent,DialogTitle,Link,Stack,Typography} from '@mui/material';
import {SCircularCheckbox} from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {SActionButton} from '@v2/components/atoms/SActionButton/SActionButton';
import {SModalButtons} from 'components/molecules/SModal/components/SModalButtons';
import {CompanyShiftsPanel} from 'pages/dashboard/empresas/[companyId]/novo/[stage]/components/EmployeeStage/CompanyShiftsPanel';
import {useGetCompanyId} from 'core/hooks/useGetCompanyId';
import {api} from 'core/services/apiClient';
import {queryClient} from 'core/services/queryClient';
import {ANNEX11_JOURNEY_NOTICE,ANNEX11_JOURNEY_SOURCES,Annex11Journey,annex11JourneyText,createAnnex11Journey,validAnnex11Journey} from 'core/utils/annex11-journey';

export function Annex11JourneyPanel({groupId,initial,onChange,compact=false}:{compact?:boolean;groupId?:string;initial?:any;onChange:(j:Annex11Journey|undefined)=>void}) {
 const {companyId}=useGetCompanyId();
 const key=['annex11-journey',companyId,groupId];
 const url=`company/${companyId}/shifts`;
 const query=useQuery(key,async()=> (await api.get(`/${url}/chemical-context`,{params:{groupId}})).data,{enabled:!!companyId&&!!groupId,staleTime:0,refetchOnMount:'always'});
 const ctx=query.data as any;
 const [acceptedFingerprint,setAcceptedFingerprint]=useState<string|undefined>(()=>validAnnex11Journey(initial)&&initial.mode==='ASSUMED'&&initial.accepted?initial.contextFingerprint:undefined),[open,setOpen]=useState(false);
 const ready=!!ctx&&!query.isError;
 const accepted=!!acceptedFingerprint&&acceptedFingerprint===ctx?.fingerprint;
 const known=ready&&ctx.status==='COMPLETE';
 const prolonged=!!ctx?.options?.some((o:any)=>(o.dailyMinutes||0)>480||(o.weeklyMinutes||0)>2880);

 const draft=ready&&(known||(accepted&&!prolonged))?createAnnex11Journey(known?'KNOWN':'ASSUMED',ctx.dailyMinutes||480,ctx.weeklyMinutes||2880,ctx.fingerprint):undefined;
 const signature=JSON.stringify(draft);
 useEffect(()=>{onChange(draft);},[signature,onChange]); // snapshot é recalculado no servidor ao salvar

 const closeRegistry=()=>{setOpen(false);queryClient.invalidateQueries(['annex11-journey']);};
 return <Box sx={{border:1,borderColor:'divider',borderRadius:'24px',p:8}}>
  <Stack spacing={6}>
   <Typography color="text.primary" sx={{fontSize:16}}>Jornada de trabalho — NR-15, Anexo 11</Typography>
   {!groupId&&<Alert severity="warning">Salve o cenário para identificar os trabalhadores e a jornada aplicável.</Alert>}
   {query.isFetching&&<Typography color="text.primary">Consultando as jornadas do grupo…</Typography>}
   {query.isError&&<Alert severity="error">Não foi possível consultar as jornadas. Tente novamente antes de salvar. <SActionButton onClick={()=>query.refetch()}>Consultar novamente</SActionButton></Alert>}
   {ready&&<>
    <Typography color="text.primary">{ctx.employeeCount} trabalhador(es) abrangido(s), conforme os cargos e vínculos do elemento ou GSE. {known?'Jornada diária e semanal completas.':ctx.status==='CONFLICTING'?'Jornadas diferentes identificadas.':ctx.status==='INCOMPLETE'?'Jornada incompleta para o cálculo diário e semanal.':'Jornada não definida.'}</Typography>
    {ctx.options?.map((o:any,i:number)=><Typography key={i} color="text.primary" variant="body2">{o.names.join(', ')} — {o.dailyMinutes?o.dailyMinutes/60+' h/dia':'sem duração diária'} · {o.weeklyMinutes?o.weeklyMinutes/60+' h/semana':'sem carga semanal'} · {o.employeeCount} vínculo(s)</Typography>)}
    {known?<Alert severity="info">{annex11JourneyText(draft)}</Alert>:<>
     <Alert severity="warning">{ANNEX11_JOURNEY_NOTICE}</Alert>
     {prolonged?<Alert severity="warning">Há jornada prolongada já conhecida. Complete a carga semanal/diária ou resolva as jornadas diferentes; não é possível presumir uma jornada menor que a identificada.</Alert>:<Box component="label" sx={{display:'flex',alignItems:'flex-start',gap:3,cursor:'pointer'}}>
      <SCircularCheckbox checked={accepted} onChange={(_,checked)=>{setAcceptedFingerprint(checked?ctx.fingerprint:undefined);onChange(checked?createAnnex11Journey('ASSUMED',480,2880,ctx.fingerprint):undefined);}}/>
      <Typography color="text.primary" sx={{pt:3}}>Declaro, sob minha responsabilidade técnica, que a jornada avaliada não excede 8 horas diárias nem 48 horas semanais, e confirmo a aplicação do LT cadastrado sem ajuste por jornada.</Typography>
     </Box>}
    </>}
    <SActionButton sx={{alignSelf:'flex-start'}} onClick={()=>setOpen(true)}>Cadastrar ou revisar jornada</SActionButton>
   </>}
   {!compact&&<><Typography color="text.primary" variant="body2">LT ajustado = LT do cadastro × menor fator diário/semanal, sem aumentar o limite. Base NR-15: 8 h/dia e 48 h/semana. O fator semanal é normalizado a 48 horas para não repetir a redução histórica de 40 para 48 horas. A correção é aplicada somente ao LT de média da jornada; teto e VMP permanecem independentes. O guia é uma referência técnica de 2018, não uma alteração do texto normativo nem autorização de prorrogação de jornada.</Typography>
   {ANNEX11_JOURNEY_SOURCES.map(s=><Link key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" variant="body2">{s.label}</Link>)}</>}
  </Stack>
  <Dialog open={open} onClose={closeRegistry} fullWidth maxWidth="md">
   <DialogTitle sx={{color:'text.primary',fontWeight:400}}>Cadastro de jornadas da empresa</DialogTitle>
   <DialogContent>
    <Stack spacing={8} sx={{pt:6}}>
     <Typography color="text.primary">Cadastre ou revise a duração diária e a carga semanal no cadastro de jornadas da empresa. Os vínculos são definidos no cadastro dos funcionários, pelo fluxo habitual.</Typography>
     <CompanyShiftsPanel title="Jornadas da empresa"/>
     <Link href={`/dashboard/empresas/${companyId}/novo/empregados`} target="_blank" rel="noopener noreferrer">Abrir cadastro de funcionários para conferir os vínculos de jornada</Link>
    </Stack>
   </DialogContent>
   <SModalButtons buttons={[{text:'Fechar',onClick:closeRegistry}]}/>
  </Dialog>
 </Box>;
}
