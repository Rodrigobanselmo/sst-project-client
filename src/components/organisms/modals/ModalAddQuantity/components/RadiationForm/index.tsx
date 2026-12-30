import { annex5RadiologicalAssessment, annex5MethodDescription } from 'core/utils/annex5-radiological-assessment';
import { Annex5RadiologicalFields } from '@v2/features/sst-operational/Annex5RadiologicalFields';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Accordion, AccordionSummary, AccordionDetails, Alert, TextField, MenuItem, Stack, Typography } from '@mui/material';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { hasRadiationMeasurement, radiationDoseFields, radiationMeasurementChanges } from 'core/utils/radiation-measurement-history';

import SFlex from 'components/atoms/SFlex';
import { InputForm } from 'components/molecules/form/input';

import { floatMask } from 'core/utils/masks/float.mask';

import { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export const RadiationForm = (props: IUseModalQuantity) => {
  const { control, data, setValue } = props;
  return (
    <SFlex width={['100%', 600, 800]} direction="column" mt={8}>
      {hasRadiationMeasurement(data) && <TextField select fullWidth
        label="Como deseja salvar esta atualização?" value={props.radiationIntent}
        disabled={props.loading} sx={{ mb: 6 }}
        onChange={(e) => props.setRadiationIntent(e.target.value as typeof props.radiationIntent)}
        helperText="A data da medição é opcional. O período dosimétrico é definido no contexto radiológico abaixo; não altera a vigência do cadastro.">
        <MenuItem value="">Escolha uma opção</MenuItem>
        <MenuItem value="CORRECTION">Corrigir o registro atual</MenuItem>
        <MenuItem value="NEW_MEASUREMENT">Adicionar nova medição e manter o histórico</MenuItem>
      </TextField>}
      {!!props.radiationIntent && <Alert severity="info" sx={{ mb: 6 }}>
        {props.radiationIntent === 'NEW_MEASUREMENT'
          ? 'O resultado anterior será guardado no histórico. O novo resultado passará a fundamentar a avaliação atual.'
          : 'O registro atual será corrigido. A versão anterior ficará preservada como revisão para consulta.'}
      </Alert>}
      {!!data.radiationMeasurementTimeline?.history.some(record=>record.change==='NEW_MEASUREMENT') && <Accordion sx={{ mb: 6 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography color="text.primary">Histórico de medições ({data.radiationMeasurementTimeline.history.filter(record=>record.change==='NEW_MEASUREMENT').length})</Typography></AccordionSummary>
        <AccordionDetails><Stack spacing={5}>
          {data.radiationMeasurementTimeline.history.filter(record=>record.change==='NEW_MEASUREMENT').slice().reverse().map((record, i) => <Stack key={record.revision ?? i} spacing={1}>
            <Typography color="text.primary">{record.change === 'NEW_MEASUREMENT' ? 'Medição anterior' : 'Versão anterior à correção'}</Typography>
            {radiationDoseFields.filter(k => record.measurement[k] !== '').map(k => <Typography key={k} color="text.primary" variant="body2">
              {({ doseFB: 'Corpo inteiro — ocupacional', doseEye: 'Cristalino — ocupacional', doseSkin: 'Pele — ocupacional', doseHand: 'Mãos e pés — ocupacional', doseFBPublic: 'Corpo inteiro — público', doseEyePublic: 'Cristalino — público', doseSkinPublic: 'Pele — público' })[k]}: {record.measurement[k]} mSv
            </Typography>)}
            <Typography color="text.secondary" variant="caption">Data da medição: {record.measurement.measuredOn ? record.measurement.measuredOn.split('-').reverse().join('/') : 'não informada'} · Arquivada em {new Date(record.replacedAt).toLocaleString('pt-BR')}</Typography>
            {!!record.measurement.radiologicalAssessment && <Stack spacing={1}>
              <Typography color="text.primary" variant="body2">Contexto anterior — ano-calendário: {record.measurement.radiologicalAssessment.year || 'não definido'}</Typography>
              <Typography color="text.primary" variant="body2">Documento: {record.measurement.radiologicalAssessment.reference || 'não definido'}</Typography>
              <Typography color="text.primary" variant="body2">Método: {annex5MethodDescription(record.measurement.radiologicalAssessment) || 'não definido'}</Typography>
              <Typography color="text.primary" variant="body2">Representatividade: {record.measurement.radiologicalAssessment.representativeness || 'não definida'}</Typography>
              {annex5RadiologicalAssessment(record.measurement).comparisons.map(c=><Typography key={c.key} color="text.primary" variant="body2">{c.text}</Typography>)}
            </Stack>}
            {!!record.measurement.selectedMeasurement && <Typography color="text.primary" variant="body2">Resultado que fundamentava a exposição: {record.measurement.selectedMeasurement}</Typography>}
            {!!record.measurement.selectionReason && <Typography color="text.primary" variant="body2">Fundamento anterior: {record.measurement.selectionReason}</Typography>}
          </Stack>)}
        </Stack></AccordionDetails>
      </Accordion>}
      {!!data.radiationMeasurementTimeline?.history.some(record=>record.change==='CORRECTION') && <Accordion sx={{mb:6}}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography color="text.primary">Correções do registro ({data.radiationMeasurementTimeline.history.filter(record=>record.change==='CORRECTION').length})</Typography></AccordionSummary>
        <AccordionDetails><Stack spacing={5}>
          {data.radiationMeasurementTimeline.history.map((record,index,history)=>({record,index,changes:radiationMeasurementChanges(record.measurement,history[index+1]?.measurement||data)})).filter(({record})=>record.change==='CORRECTION').reverse().map(({record,index,changes})=><Stack key={record.revision??index} spacing={2}>
            <Typography color="text.primary">Correção de {record.measurement.measuredOn ? record.measurement.measuredOn.split('-').reverse().join('/') : 'medição sem data'} · {new Date(record.replacedAt).toLocaleString('pt-BR')}</Typography>
            {changes.length ? changes.map(change=><Typography key={change.key} color="text.primary" variant="body2">{change.label}: {change.before} → {change.after}</Typography>) : <Typography color="text.secondary" variant="body2">Registro anterior sem alteração de conteúdo identificada.</Typography>}
            {!!record.reason && <Typography color="text.primary" variant="body2">Observação da correção: {record.reason}</Typography>}
          </Stack>)}
        </Stack></AccordionDetails>
      </Accordion>}
      <Stack spacing={10}>
        {([
          { title: 'Indivíduo ocupacionalmente exposto', whole: 'doseFB', equivalent: [['doseEye', 'Cristalino'], ['doseSkin', 'Pele'], ['doseHand', 'Mãos e pés']] },
          { title: 'Indivíduo do público', whole: 'doseFBPublic', equivalent: [['doseEyePublic', 'Cristalino'], ['doseSkinPublic', 'Pele']] },
        ] as const).map((category, index) => {
          const doseInput = (name: typeof radiationDoseFields[number], label: string) => <InputForm
            key={name}
            setValue={setValue}
            defaultValue={data[name].replace('.', ',')}
            label={label}
            control={control}
            name={name}
            size="small"
            endAdornment="mSv"
            mask={floatMask.apply({ negative: false, decimal: 2, ltAccept: true })}
          />;
          return <Accordion key={category.title} defaultExpanded={category.whole==='doseFB'} disableGutters elevation={0} sx={{'&&':{border:0,borderRadius:0,backgroundColor:'transparent',boxShadow:'none'},'&::before':{display:'none'}}}>
            <AccordionSummary expandIcon={<ChevronRightRounded />} sx={{px:0,justifyContent:'flex-start','& .MuiAccordionSummary-content':{flexGrow:0,order:1},'& .MuiAccordionSummary-expandIconWrapper':{mr:3,color:'text.primary',transform:'rotate(0deg)'},'& .MuiAccordionSummary-expandIconWrapper.Mui-expanded':{transform:'rotate(90deg)'}}}>
            <Typography id={`radiation-category-${index}`} component="h2" sx={{fontSize:22,fontWeight:700,color:'text.primary'}}>{category.title}</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{px:0}}><Stack spacing={6}>
            <Stack spacing={4}>
              <Typography component="h3" sx={{fontSize:18,fontWeight:700,color:'text.primary'}}>Dose efetiva</Typography>
              {doseInput(category.whole, 'Corpo inteiro')}
            </Stack>
            <Stack spacing={4}>
              <Typography component="h3" sx={{fontSize:18,fontWeight:700,color:'text.primary'}}>Dose equivalente</Typography>
              <Stack sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:`repeat(${category.equivalent.length}, minmax(0, 1fr))`},gap:6}}>
                {category.equivalent.map(([name,label]: readonly [typeof radiationDoseFields[number], string])=>doseInput(name,label))}
              </Stack>
            </Stack>
          </Stack></AccordionDetails></Accordion>;
        })}
      </Stack>
      <Annex5RadiologicalFields control={control} disabled={props.loading} />
    </SFlex>
  );
};
