import { Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { zeroExposureProbabilitySuggestion } from 'core/utils/zero-exposure-hold';

export function ZeroExposureProbabilitySuggestion({risk,row,onAdopt,disabled,disabledReason}: {risk:any;row:any;onAdopt:()=>void;disabled?:boolean;disabledReason?:string}) {
 const suggestion=zeroExposureProbabilitySuggestion(risk,row);
 if(!suggestion)return null;
 return <Stack spacing={3} sx={{maxWidth:190,mt:4,minWidth:0}}>
  <Typography variant="caption" color="text.primary" fontWeight={600}>{suggestion.adopted?'P1 — conforme a sugestão':'Sugestão: P1 — probabilidade mínima'}</Typography>
  <Typography variant="caption" color="text.primary">{suggestion.reason}</Typography>
  {!suggestion.adopted && <SActionButton disabled={disabled} onClick={onAdopt} sx={{alignSelf:'flex-start',whiteSpace:'normal',fontSize:12}}>Adotar P1 sugerida</SActionButton>}
  {disabled && disabledReason && <Typography variant="caption" color="text.primary">{disabledReason}</Typography>}
  {suggestion.diverges && <Typography variant="caption" sx={theme=>({color:theme.palette.mode==='dark'?'warning.main':'text.primary'})}>A probabilidade difere de P1. Revise as condições de falha ou intervenção e justifique a avaliação na fundamentação.</Typography>}
 </Stack>;
}
