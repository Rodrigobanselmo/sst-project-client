import { TextField, MenuItem } from '@mui/material';
import { HeatFieldSheet } from './HeatFieldSheet';
import { emptyHeatAssessment } from 'core/utils/heat-assessment';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Alert } from '@mui/material';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import { Box } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SSwitch } from 'components/atoms/SSwitch';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';
import { SelectForm } from 'components/molecules/form/select';
import { clothesList } from 'project/enum/ibtu-clothes.enum';

import { floatMask } from 'core/utils/masks/float.mask';

import { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export const HeatForm = (props: IUseModalQuantity) => {
  const { control, data, setData, setValue } = props;
  if (data.heatAssessment) return <HeatFieldSheet {...props} />;
  return (
    <SFlex width={['100%', 600, 800]} direction="column" mt={8}>
      {props.heatHasExisting&&!data.heatFieldOperation&&<TextField select label="Como deseja salvar esta atualização?" value={props.heatIntent} onChange={e=>props.setHeatIntent(e.target.value as typeof props.heatIntent)}>
        <MenuItem value="">Escolha ao alterar a medição</MenuItem><MenuItem value="CORRECTION">Corrigir a medição atual</MenuItem><MenuItem value="NEW_MEASUREMENT">Adicionar nova medição mantendo a anterior</MenuItem>
      </TextField>}
      <Alert severity="info">Resultado anterior preservado. A ficha de campo permite calcular e revisar separadamente NR-15, NR-9 e NHO 06. A conversão não inventa leituras para o resultado existente.</Alert>
      <SActionButton appearance="brand-light" onClick={()=>{setValue('clothesType',0);setData(old=>({...old,heatAssessment:emptyHeatAssessment(true, 'DIRECT')}));}}>Preparar ficha de campo a partir de novas leituras</SActionButton>
      <SText mb={4} color="text.label" fontSize={14}>
        Dados de Calor
      </SText>
      <SFlex
        sx={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: '1fr 1fr',
          mb: 5,
        }}
      >
        <InputForm
          defaultValue={data.mw.replace('.', ',')}
          labelPosition="center"
          label="Taxa metabólica M[W]"
          control={control}
          setValue={setValue}
          placeholder={'Valor da taxa metabólica'}
          name="mw"
          size="small"
          endAdornment={'M[W]'}
          mask={floatMask.apply({ negative: false, decimal: 2 })}
        />
        <InputForm
          defaultValue={data.ibtug.replace('.', ',')}
          label="IBUTG [°C]"
          setValue={setValue}
          labelPosition="center"
          control={control}
          placeholder={'valor médio do IBUTG'}
          name="ibtug"
          size="small"
          endAdornment={'°C'}
          mask={floatMask.apply({ negative: false, decimal: 2 })}
        />
        <InputForm
          setValue={setValue}
          control={control}
          name="empty"
          sx={{ display: 'none' }}
        />
      </SFlex>
      <Box mb={10}>
        <SSwitch
          onChange={(e) => {
            setData({
              ...data,
              isAcclimatized: e.target.checked,
            });
          }}
          checked={!!data.isAcclimatized}
          label="Trabalhador aclimatizado"
          sx={{ mr: 4, ml: 5 }}
          color="text.light"
        />
      </Box>
      <Box mb={10}>
        <SelectForm
          setValue={setValue}
          label="Tipo Vestimento"
          control={control}
          sx={{ minWidth: ['100%', 600] }}
          placeholder={'Vestimento'}
          name="clothesType"
          size="small"
          options={clothesList}
          defaultValue={String(data.clothesType)}
        />
      </Box>
    </SFlex>
  );
};
