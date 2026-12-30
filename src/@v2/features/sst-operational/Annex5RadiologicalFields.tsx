import { Alert, MenuItem, Stack, TextField, Typography, FormControlLabel } from '@mui/material';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { annex5DoseLabels, annex5RadiologicalAssessment, emptyAnnex5Assessment, annex5Techniques } from 'core/utils/annex5-radiological-assessment';

export function Annex5RadiologicalFields({control,disabled=false}:any) {
  const [showMethodExceptions,setShowMethodExceptions]=useState(false);
  const [showExceptions,setShowExceptions]=useState(false);
  const values=useWatch({control})||{};
  const state=annex5RadiologicalAssessment(values);
  return <Stack spacing={4} sx={{mt:6}}>
    <Typography component="h2" color="text.primary">Contexto e comparação de todas as doses</Typography>
    <Alert severity="info">Todos os resultados aplicáveis são considerados. A data da medição não define o período da dose. O contexto abaixo não altera a vigência do cadastro. Doses do público não substituem doses ocupacionais.</Alert>
    <Controller name="radiologicalAssessment" control={control} defaultValue={emptyAnnex5Assessment()} render={({field})=>{
      const a=field.value||emptyAnnex5Assessment();
      const update=(patch:any)=>field.onChange({...a,...patch});
      const populated=Object.keys(annex5DoseLabels).filter(key=>values[key]!=null && String(values[key]).trim()!=='');
      const legacyPeriods=populated.map(key=>a.results[key]?.period).filter(Boolean);
      const common=a.commonPeriod ?? (legacyPeriods.length && legacyPeriods.every(p=>p===legacyPeriods[0]) ? legacyPeriods[0] : '');
      const setCommon=(period:string)=>update({commonPeriod:period,results:Object.fromEntries(Object.entries(a.results).map(([key,r]:[string,any])=>[key,{...r,period:r.period===common?'':r.period}]))});
      return <Stack spacing={4}>
        <TextField select label="Regime e referência normativa" value={a.regime} disabled={disabled} onChange={e=>update({regime:e.target.value})}>
          <MenuItem value="">A avaliar</MenuItem>
          <MenuItem value="PLANNED_2025">Exposição planejada — ANSN 3.01 / Resolução CNEN 344/2025</MenuItem>
          <MenuItem value="OTHER">Outro regime ou edição — requer avaliação específica</MenuItem>
        </TextField>
        <TextField label="Ano-calendário das doses (janeiro a dezembro)" value={a.year} disabled={disabled} onChange={e=>update({year:e.target.value})} helperText="Informe o ano representado pelo resultado anual; não transforme uma dose mensal ou pontual em dose anual sem suporte técnico." />
        <TextField multiline label="Documento / relatório dosimétrico e identificação da evidência" value={a.reference} disabled={disabled} onChange={e=>update({reference:e.target.value})} />
        <TechniqueField label="Método de avaliação" value={a.method} disabled={disabled} onChange={(method:string)=>update({method})} />
        <Typography variant="body2" color="text.secondary">A técnica aplica-se aos quatro resultados ocupacionais. Selecione a utilizada no relatório; não é necessário repetir as doses ou a unidade.</Typography>
        <FormControlLabel sx={{'& .MuiFormControlLabel-label':{color:'text.primary'}}} control={<SCircularCheckbox checked={showMethodExceptions || Object.values(a.resultMethods||{}).some(Boolean)} disabled={disabled} onChange={(_,checked)=>{setShowMethodExceptions(checked);if(!checked)update({resultMethods:{}});}} />} label="Algum resultado ocupacional utiliza técnica diferente" />
        {(showMethodExceptions || Object.values(a.resultMethods||{}).some(Boolean)) && (['doseFB','doseEye','doseSkin','doseHand'] as const).map(key=><TechniqueField key={key} label={`${annex5DoseLabels[key]} — técnica diferente`} inherit value={a.resultMethods?.[key]||''} disabled={disabled} onChange={(method:string)=>update({resultMethods:{...a.resultMethods,[key]:method}})} />)}
        <Typography variant="body2" color="text.secondary">Preencha somente as doses pertinentes. Campos vazios não são tratados como zero. Esclarecimentos específicos podem ser incluídos em Observações gerais da avaliação quando necessários para interpretar os resultados.</Typography>
        <TextField select label="Período comum das doses" value={common} disabled={disabled} onChange={e=>setCommon(e.target.value)} helperText="Aplica-se aos resultados acima. A comparação quinquenal abrange corpo inteiro e cristalino ocupacionais; os demais permanecem anuais.">
          <MenuItem value="">A avaliar</MenuItem><MenuItem value="ANNUAL">Anual — ano-calendário</MenuItem><MenuItem value="FIVE_YEAR">Quinquenal — cinco anos consecutivos</MenuItem>
        </TextField>
        <FormControlLabel sx={{'& .MuiFormControlLabel-label':{color:'text.primary'}}} control={<SCircularCheckbox checked={showExceptions} disabled={disabled} onChange={(_,checked)=>setShowExceptions(checked)} />} label="Há resultado com período diferente do comum" />
        {Object.entries(annex5DoseLabels).map(([key,label])=>{
          if(values[key] == null || String(values[key]).trim() === '') return null;
          const r=a.results[key]||{applicability:'',basis:'',period:'',previousAnnualDoses:[]};
          const effectivePeriod=r.period || (common==='FIVE_YEAR' && !['doseFB','doseEye'].includes(key) ? 'ANNUAL' : common);
          const different=!!r.period && r.period!==common;
          const change=(patch:any)=>update({results:{...a.results,[key]:{...r,...patch}}});
          if(!showExceptions && !different && effectivePeriod!=='FIVE_YEAR') return null;
          return <Stack spacing={3} key={key} sx={{pt:4,borderTop:1,borderColor:'divider'}}>
            {(showExceptions || different) && <FormControlLabel sx={{'& .MuiFormControlLabel-label':{color:'text.primary'}}} control={<SCircularCheckbox checked={different} disabled={disabled || !common} onChange={(_,checked)=>change({period:checked?(common==='ANNUAL'&&['doseFB','doseEye'].includes(key)?'FIVE_YEAR':'ANNUAL'):''})} />} label={`${label} — período diferente do comum`} />}
            {effectivePeriod==='FIVE_YEAR'&&<TextField multiline label={`${label} — fundamento da comparação quinquenal`} value={r.basis} disabled={disabled} onChange={e=>change({basis:e.target.value})} />}
            {(different || (!common && !!r.period)) && <TextField select label={`${label} — período de comparação`} value={r.period} disabled={disabled} onChange={e=>change({period:e.target.value})}>
              <MenuItem value="">A avaliar</MenuItem><MenuItem value="ANNUAL">Dose anual — ano-calendário</MenuItem>
              {['doseFB','doseEye'].includes(key)&&<MenuItem value="FIVE_YEAR">Média em cinco anos consecutivos e máximo em cada ano</MenuItem>}
            </TextField>}
            {effectivePeriod==='FIVE_YEAR'&&[4,3,2,1].map((offset,index)=><TextField key={offset} label={`${label} — dose anual de ${Number(a.year)?Number(a.year)-offset:`ano atual menos ${offset}`} (mSv)`} value={r.previousAnnualDoses[index]||''} disabled={disabled} onChange={e=>{const list=Array.from({length:4},(_,i)=>r.previousAnnualDoses[i]||'');list[index]=e.target.value;change({previousAnnualDoses:list});}} />)}
          </Stack>;
        })}
      </Stack>;
    }} />
    {!!state.comparisons.length&&<Alert severity="info"><Typography>Comparações dos resultados aplicáveis</Typography>{state.comparisons.map(c=><Typography key={c.key} variant="body2">{c.text}</Typography>)}</Alert>}
    {!!state.pending.length&&<Alert severity="warning"><Typography>O que falta completar</Typography><ul>{state.pending.map(p=><li key={p}>{p}</li>)}</ul></Alert>}
  </Stack>;
}

function TechniqueField({label,value,disabled,onChange,inherit=false}: {label:string;value:string;disabled:boolean;onChange:(value:string)=>void;inherit?:boolean}) {
  const [other,setOther]=useState(false);
  const custom=!!value && !(annex5Techniques as readonly string[]).includes(value);
  return <Stack spacing={4}>
    <TextField select label={label} value={custom||other?'OTHER':value} disabled={disabled} onChange={e=>{if(e.target.value==='OTHER')setOther(true);else{setOther(false);onChange(e.target.value);}}}>
      <MenuItem value="">{inherit?'Usar técnica comum':'Selecione a técnica'}</MenuItem>
      {annex5Techniques.map(technique=><MenuItem key={technique} value={technique}>{technique}</MenuItem>)}
      <MenuItem value="OTHER">Outra técnica / descrição existente</MenuItem>
    </TextField>
    {(custom||other) && <TextField multiline label={`${label} — descrição da técnica`} value={value} disabled={disabled} onChange={e=>onChange(e.target.value)} />}
  </Stack>;
}
