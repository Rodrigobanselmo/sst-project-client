import { Alert, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { SstDateField } from '@v2/features/sst-operational/SstDateField';
import { ZERO_EVIDENCE_KINDS, ZeroExposureEvidence, zeroExposureEvidenceError, zeroExposureEvidenceReviewContext } from 'core/utils/zero-exposure-hold';
const labels = { VEDACAO: 'Integridade das vedações', ESTANQUEIDADE: 'Ensaio de estanqueidade', PROTECAO: 'Proteção contra contato por qualquer via' };
export function ZeroExposureEvidenceForm({ value, onChange, disabled, risk, row, activities }: { risk:any;row:any;activities:any; value?: ZeroExposureEvidence; onChange: (value: ZeroExposureEvidence) => void; disabled?: boolean }) {
  const evidence: ZeroExposureEvidence = value || { version: 1, records: ZERO_EVIDENCE_KINDS.map(kind=>({kind,reference:'',observedOn:'',findings:'',adequate:false})),validUntil:'',validated:false };
  const update = (patch: Partial<ZeroExposureEvidence>) => onChange({...evidence,...patch,validated:false,reviewContext:undefined});
  const record = (kind: string, patch: any) => update({records:evidence.records.map(r=>r.kind===kind?{...r,...patch}:r)});
  const error = zeroExposureEvidenceError({annex13Declaration:{zeroExposureEvidence:{...evidence,validated:true}}});
  const reviewCurrent = evidence.validated && evidence.reviewContext === zeroExposureEvidenceReviewContext(risk,{...row,activities:{...activities,annex13Declaration:{...activities.annex13Declaration,zeroExposureEvidence:evidence}}});
  return <Stack spacing={8} sx={{minWidth:0}}>
    <Typography component="h3" color="text.primary">Comprovação da hermetização e proteção</Typography>
    <Alert severity="info" sx={{color:'text.primary'}}>A interrupção permanece até a validação técnica dos documentos pelo responsável. Identifique documentos verificáveis e descreva o que demonstram. O sistema confere completude e rastreabilidade; não verifica sozinho o conteúdo dos documentos.</Alert>
    {ZERO_EVIDENCE_KINDS.map(kind=>{const r=evidence.records.find(r=>r.kind===kind)!;return <Stack key={kind} spacing={6} sx={{border:'1px solid',borderColor:'divider',borderRadius:'12px',p:6}}>
      <Typography component="h4" color="text.primary">{labels[kind]}</Typography>
      <TextField FormHelperTextProps={{sx:{color:"text.primary"}}} fullWidth label={`Documento — ${labels[kind]}`} helperText="Identificação, revisão e localização do relatório, ensaio ou registro verificável." value={r.reference} disabled={disabled} inputProps={{maxLength:1000}} onChange={e=>record(kind,{reference:e.target.value})}/>
      <SstDateField FormHelperTextProps={{sx:{color:"text.primary"}}} label={`Data da verificação — ${labels[kind]}`} value={r.observedOn} disabled={disabled} onChange={observedOn=>record(kind,{observedOn})} onValidityChange={()=>{}}/>
      <TextField fullWidth multiline minRows={2} label={`Resultado técnico — ${labels[kind]}`} value={r.findings} disabled={disabled} inputProps={{maxLength:4000}} onChange={e=>record(kind,{findings:e.target.value})}/>
      <FormControlLabel sx={{color:'text.primary', '& .MuiFormControlLabel-label, & .MuiFormControlLabel-label.Mui-disabled': {color:'text.primary'}}} control={<SCircularCheckbox checked={r.adequate} disabled={disabled} onChange={(_,adequate)=>record(kind,{adequate})}/>} label={`A evidência demonstra atendimento: ${labels[kind]}`}/>
    </Stack>})}
    <SstDateField FormHelperTextProps={{sx:{color:"text.primary"}}} label="Revalidar a comprovação até" value={evidence.validUntil} disabled={disabled} onChange={validUntil=>update({validUntil})} onValidityChange={()=>{}} helperText="Defina o prazo técnico de revalidação. Alterações no cenário exigem nova revisão antes desse prazo."/>
    <FormControlLabel sx={{color:'text.primary', '& .MuiFormControlLabel-label, & .MuiFormControlLabel-label.Mui-disabled': {color:'text.primary'}}} control={<SCircularCheckbox checked={reviewCurrent} disabled={disabled || (!!error && !evidence.validated)} onChange={(_,validated)=>{
      const next={...evidence,validated,reviewContext:undefined};
      onChange({...next,reviewContext:validated?zeroExposureEvidenceReviewContext(risk,{...row,activities:{...activities,annex13Declaration:{...activities.annex13Declaration,zeroExposureEvidence:next}}}):undefined});
    }}/>} label="Examinei os documentos identificados e valido a comprovação de hermetização e proteção contra qualquer exposição ou contato neste cenário."/>
    {evidence.validated && !reviewCurrent && <Alert severity="warning" sx={{color:"text.primary"}}>O cenário mudou. Revise os documentos e confirme novamente a validação.</Alert>}
    {error && <Typography variant="body2" color="text.primary">{error}</Typography>}
    <Typography variant="body2" color="text.primary">Após validar, confirme também o aceite da fundamentação abaixo e salve a avaliação. A hermetização e a proteção comprovadas serão vinculadas como controle existente. Será apresentada a sugestão de P1 para adoção explícita, sem atribuição de grau ou adicional de insalubridade.</Typography>
  </Stack>;
}
