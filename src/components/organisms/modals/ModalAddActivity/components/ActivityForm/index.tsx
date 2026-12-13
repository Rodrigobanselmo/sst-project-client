import {
  optionalBiologicalReferences,
  scenarioActivityChoice,
} from 'core/utils/biological-optional-references';
/* eslint-disable react/jsx-key */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';

import { IUseModalActivity } from '../../hooks/useModalAddActivity';
import SSelect from 'components/atoms/SSelect';
import { Box, ListSubheader, MenuItem } from '@mui/material';
import {
  RiskFactorActivities,
  ActivityTypeEnum,
} from 'core/interfaces/api/IRiskFactors';
import SIconButton from 'components/atoms/SIconButton';
import SDeleteIcon from 'assets/icons/SDeleteIcon';

export const ActivityForm = (props: IUseModalActivity) => {
  const { control, data, setValue, watch } = props;

  const activities = watch('activities') || [];

  const optionalReferences = optionalBiologicalReferences(data.risk);
  const availableActivities = [
    ...(data.risk.activities || []),
    ...optionalReferences,
  ];
  // Filter activities by type
  const periculosaActivities = availableActivities.filter(
    (activity) => activity.activityType === ActivityTypeEnum.PERICULOSIDADE,
  );
  const insalubreActivities = availableActivities.filter(
    (activity) => activity.activityType === ActivityTypeEnum.INSALUBRIDADE,
  );

  const socialActivities = availableActivities.filter(
    (a) => a.activityType === ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
  );
  const selectedSocial = activities.filter(
    (a: any) => a.activityType === ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
  );
  // Filter selected activities by type
  const selectedPericulosas = activities.filter(
    (activity: any) =>
      activity.activityType === ActivityTypeEnum.PERICULOSIDADE,
  );
  const selectedInsalubres = activities.filter(
    (activity: any) => activity.activityType === ActivityTypeEnum.INSALUBRIDADE,
  );

  const renderActivityMenu = (option: RiskFactorActivities) => {
    const subActivities = option?.subActivities || [];

    if (!subActivities.length)
      return (
        <MenuItem value={scenarioActivityChoice(option) as any}>
          {option.description}
        </MenuItem>
      );

    return [
      <ListSubheader>
        <SText sx={{ color: 'grey.500' }}>{option.description}</SText>
      </ListSubheader>,
      ...(subActivities.map((sub) => (
        <MenuItem
          key={sub.description as any}
          value={scenarioActivityChoice(option, sub.description) as any}
        >
          {sub.description}
        </MenuItem>
      )) || []),
    ];
  };

  return (
    <SFlex width={['100%', 600, 800]} direction="column" mt={8}>
      <SFlex
        sx={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: '1fr',
          mb: 10,
        }}
      >
        {optionalReferences.length > 0 && (
          <SText fontSize={12}>
            Referências opcionais e independentes. Selecione somente as
            aplicáveis a este cenário e descreva a atividade real. A escolha não
            altera o cadastro genérico nem marca PPP automaticamente.
          </SText>
        )}
        {/* Atividade Periculosa Selector */}
        {periculosaActivities.length > 0 && (
          <>
            <Box width={['100%']}>
              <SSelect
                size="small"
                placeholder="selecione..."
                label="Atividade Periculosa"
                labelPosition="top"
                options={periculosaActivities}
                onChange={(e) => {
                  const value = e.target.value as any;
                  // Check if already selected
                  const isDuplicate = activities.some(
                    (activity: any) => activity.id === value.id,
                  );
                  if (!isDuplicate) {
                    const newActivities = [...activities, value];
                    setValue('activities', newActivities);
                  }
                }}
                fullWidth
                value={null}
                renderMenu={renderActivityMenu}
              />
            </Box>

            {/* Display selected Periculosa activities */}
            {selectedPericulosas.map((activity: any, index: number) => {
              const globalIndex = activities.findIndex(
                (a: any) => a.id === activity.id,
              );
              return (
                <Box
                  key={activity.id || index}
                  width={['100%']}
                  sx={{
                    position: 'relative',
                    border: '2px solid',
                    borderColor: 'error.light',
                    minHeight: 40,
                    borderRadius: 1,
                    p: 2,
                    px: 5,
                    backgroundColor: 'error.lighter',
                  }}
                >
                  <SText color="error.dark" fontSize={13} fontWeight={600}>
                    {activity.description}
                  </SText>
                  <SText color="error.main">{activity.subActivity}</SText>
                  {activity.normativeReference && (
                    <SText fontSize={12}>{activity.normativeReference}</SText>
                  )}
                  {activity.grauInsalubridade && (
                    <SText fontSize={12}>
                      Grau de referência selecionado:{' '}
                      {activity.grauInsalubridade === 'MAX'
                        ? '40%'
                        : activity.grauInsalubridade}
                    </SText>
                  )}
                  {activity.condition && (
                    <SText fontSize={12}>{activity.condition}</SText>
                  )}
                  <SIconButton
                    onClick={() => {
                      setValue(
                        'activities',
                        activities.filter(
                          (_: any, i: number) => i !== globalIndex,
                        ),
                      );
                    }}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                    }}
                  >
                    <SDeleteIcon sx={{ color: 'error.main', fontSize: 18 }} />
                  </SIconButton>
                </Box>
              );
            })}
          </>
        )}

        {/* Atividade Insalubre Selector */}
        {insalubreActivities.length > 0 && (
          <>
            <Box width={['100%']}>
              <SSelect
                size="small"
                placeholder="selecione..."
                label="Atividade Insalubre"
                labelPosition="top"
                options={insalubreActivities}
                onChange={(e) => {
                  const value = e.target.value as any;
                  // Check if already selected
                  const isDuplicate = activities.some(
                    (activity: any) => activity.id === value.id,
                  );
                  if (!isDuplicate) {
                    const newActivities = [...activities, value];
                    setValue('activities', newActivities);
                  }
                }}
                fullWidth
                value={null}
                renderMenu={renderActivityMenu}
              />
            </Box>

            {/* Display selected Insalubre activities */}
            {selectedInsalubres.map((activity: any, index: number) => {
              const globalIndex = activities.findIndex(
                (a: any) => a.id === activity.id,
              );
              return (
                <Box
                  key={activity.id || index}
                  width={['100%']}
                  sx={{
                    position: 'relative',
                    border: '2px solid',
                    borderColor: 'warning.light',
                    borderRadius: 1,
                    minHeight: 40,
                    p: 2,
                    px: 5,
                    backgroundColor: 'warning.lighter',
                  }}
                >
                  <SText color="warning.dark" fontSize={13} fontWeight={600}>
                    {activity.description}
                  </SText>
                  <SText color="warning.main">{activity.subActivity}</SText>
                  {activity.normativeReference && (
                    <SText fontSize={12}>{activity.normativeReference}</SText>
                  )}
                  {activity.grauInsalubridade && (
                    <SText fontSize={12}>
                      Grau de referência selecionado:{' '}
                      {activity.grauInsalubridade === 'MAX'
                        ? '40%'
                        : activity.grauInsalubridade}
                    </SText>
                  )}
                  {activity.condition && (
                    <SText fontSize={12}>{activity.condition}</SText>
                  )}
                  <SIconButton
                    onClick={() => {
                      setValue(
                        'activities',
                        activities.filter(
                          (_: any, i: number) => i !== globalIndex,
                        ),
                      );
                    }}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                    }}
                  >
                    <SDeleteIcon sx={{ color: 'warning.main', fontSize: 18 }} />
                  </SIconButton>
                </Box>
              );
            })}
          </>
        )}

        {/* Referência previdenciária — LTCAT Selector */}
        {socialActivities.length > 0 && (
          <>
            <Box width={['100%']}>
              <SSelect
                size="small"
                placeholder="selecione..."
                label="Referência previdenciária — LTCAT"
                labelPosition="top"
                options={socialActivities}
                onChange={(e) => {
                  const value = e.target.value as any;
                  // Check if already selected
                  const isDuplicate = activities.some(
                    (activity: any) => activity.id === value.id,
                  );
                  if (!isDuplicate) {
                    const newActivities = [...activities, value];
                    setValue('activities', newActivities);
                  }
                }}
                fullWidth
                value={null}
                renderMenu={renderActivityMenu}
              />
            </Box>

            {/* Display selected Insalubre activities */}
            {selectedSocial.map((activity: any, index: number) => {
              const globalIndex = activities.findIndex(
                (a: any) => a.id === activity.id,
              );
              return (
                <Box
                  key={activity.id || index}
                  width={['100%']}
                  sx={{
                    position: 'relative',
                    border: '2px solid',
                    borderColor: 'info.light',
                    borderRadius: 1,
                    minHeight: 40,
                    p: 2,
                    px: 5,
                    backgroundColor: 'info.lighter',
                  }}
                >
                  <SText color="info.dark" fontSize={13} fontWeight={600}>
                    {activity.description}
                  </SText>
                  <SText color="info.main">{activity.subActivity}</SText>
                  {activity.normativeReference && (
                    <SText fontSize={12}>{activity.normativeReference}</SText>
                  )}
                  {activity.grauInsalubridade && (
                    <SText fontSize={12}>
                      Grau de referência selecionado:{' '}
                      {activity.grauInsalubridade === 'MAX'
                        ? '40%'
                        : activity.grauInsalubridade}
                    </SText>
                  )}
                  {activity.condition && (
                    <SText fontSize={12}>{activity.condition}</SText>
                  )}
                  <SIconButton
                    onClick={() => {
                      setValue(
                        'activities',
                        activities.filter(
                          (_: any, i: number) => i !== globalIndex,
                        ),
                      );
                    }}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                    }}
                  >
                    <SDeleteIcon sx={{ color: 'info.main', fontSize: 18 }} />
                  </SIconButton>
                </Box>
              );
            })}
          </>
        )}

        <InputForm
          multiline
          minRows={3}
          maxRows={4}
          defaultValue={data.realActivity}
          setValue={setValue}
          label="Atividade Real"
          control={control}
          placeholder={'Descrição atividade real...'}
          name="realActivity"
          size="small"
        />
      </SFlex>
    </SFlex>
  );
};
