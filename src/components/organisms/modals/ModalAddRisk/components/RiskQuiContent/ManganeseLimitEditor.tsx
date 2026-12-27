import { Alert, Stack, TextField, Typography } from '@mui/material';
import { parseLimitSpecifications } from 'core/utils/limit-specifications';
import { IUseAddRisk } from '../../hooks/useAddRisk';

/** Stable item slots preserve the criterion IDs already used by measurements. */
export function ManganeseLimitEditor({editor}:{editor:IUseAddRisk}) {
 const {watch,getValues,setValue,riskData,isCatalogReadOnly}=editor;
 const specs=parseLimitSpecifications(watch('limitSpecifications') ?? riskData.json?.limitSpecifications) ?? {version:1 as const,fields:{}};
 const spec=specs.fields.nr15lt ?? {fraction:'UNSPECIFIED' as const,notes:'Jornada de até 8 horas.',values:[]};
 const change=(index:number,patch:Record<string,string>)=>{
  const current=parseLimitSpecifications(getValues('limitSpecifications') ?? riskData.json?.limitSpecifications) ?? specs;
  const previous=current.fields.nr15lt ?? spec;
  const values=[...previous.values];
  for(let i=0;i<2;i++)if(!values[i])values[i]={value:'',unit:'mg/m3',fraction:i===0?'DUST_OPERATIONS':'FUME_OPERATIONS',notes:`Anexo 12, Manganês, item ${i+1}.`};
  values[index]={...values[index],...patch};
  setValue('limitSpecifications',{...current,fields:{...current.fields,nr15lt:{...previous,values}}},{shouldDirty:true,shouldValidate:true});
 };
 return <Stack spacing={8} sx={{mt:6}}>{[1,2].map((item,index)=>{
  const row=spec.values[index],value=row?.value ?? '',reference=item===1?5:1;
  const numeric=Number(value.replace(',','.'));
  const invalid=!value.trim() || !/^\d+(?:[.,]\d+)?$/.test(value.trim()) || numeric<=0;
  return <Stack key={item} spacing={4}>
   <TextField label={`NR-15 LT — Item ${item} (mg/m³)`} fullWidth size="small" value={value} disabled={isCatalogReadOnly} InputLabelProps={{shrink:true}} inputProps={{inputMode:'decimal'}} error={invalid} helperText={invalid?'Informe um limite numérico maior que zero.':item===1?'Poeiras e operações abrangidas pelo item 1.':'Operações abrangidas pelo item 2 / fumos.'} onChange={e=>change(index,{value:e.target.value,unit:'mg/m3'})}/>
   {!invalid && numeric!==reference && <Alert severity="warning">O limite adotado difere da referência legal conhecida: {reference} mg/m³ (Anexo 12, item {item}). Confira a fonte e documente o fundamento da adoção. A divergência não impede a edição.</Alert>}
   <TextField label={`Fundamentação do limite — Item ${item}`} fullWidth multiline minRows={2} value={row?.notes ?? ''} disabled={isCatalogReadOnly} inputProps={{maxLength:4000}} onChange={e=>change(index,{notes:e.target.value})}/>
  </Stack>;
 })}<Typography color="text.primary" variant="body2">Os limites adotados integram os novos resultados. Avaliações anteriores conservam os limites registrados na ocasião da medição.</Typography></Stack>;
}
