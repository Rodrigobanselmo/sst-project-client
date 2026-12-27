import {useState} from 'react';
import {Link,Stack,Typography} from '@mui/material';
import {isSilicaNormalizedRisk,silicaNormalizedConclusion,silicaFraction} from 'core/utils/silica-normalized-conclusion';
import {EsocialFormSection} from './EsocialFormSection';
export function SilicaNormalizedDiagnostic({risk,row}:any){
 const [expanded,setExpanded]=useState(false);
 if(!isSilicaNormalizedRisk(risk))return null;
 const result=silicaNormalizedConclusion(risk,row);
 return <Stack spacing={5} sx={{minWidth:0,overflowWrap:'anywhere'}}>
  <Typography color="text.primary">Insalubridade — NR-15, Anexo 12 — Sílica livre cristalizada ({silicaFraction(risk)==='RESPIRABLE'?'poeira respirável':'poeira total'})</Typography>
  <Typography variant="body2" sx={theme=>({fontWeight:700,color:theme.palette.mode==='dark'?theme.palette.primary.main:theme.palette.text.primary})}>{result.statusLabel}</Typography>
  <Typography variant="body2" color="text.primary">{result.summary}</Typography>
  <EsocialFormSection title="Base técnica e legal" expanded={expanded} onChange={setExpanded}><Stack spacing={5}>
   <Typography color="text.primary" variant="body2" sx={{whiteSpace:'pre-line'}}>{result.text}</Typography>
   {result.sources.map(s=><Link key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</Link>)}
  </Stack></EsocialFormSection>
 </Stack>;
}
