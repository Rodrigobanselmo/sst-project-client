/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { FC } from 'react';

import { Box, Icon } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SIconButton from 'components/atoms/SIconButton';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';

import SDeleteIcon from 'assets/icons/SDeleteIcon';

import { ICompany } from 'core/interfaces/api/ICompany';
import { cnpjMask } from 'core/utils/masks/cnpj.mask';

export const CompanyTag: FC<
  { children?: any } & {
    company: ICompany;
    handleRemoveCompany: (company: ICompany) => void;
  }
> = ({ company, handleRemoveCompany }) => {
  return (
    <SFlex
      border={'1px solid'}
      borderColor="divider"
      minWidth={150}
      maxWidth="100%"
      flex="0 1 auto"
      px={4}
      borderRadius="16px"
      py={1}
      center
      sx={{ backgroundColor: 'transparent' }}
    >
      <STooltip
        title={
          <p>
            {company.name}
            <br /> {company.fantasy}
          </p>
        }
      >
        <Box sx={{ minWidth: 0 }}>
          <SText
            color="text.primary"
            sx={{ overflowWrap: 'anywhere' }}
            fontSize={12}
          >
            {company.name}
          </SText>
          <SText color="text.secondary" fontSize={11}>
            {cnpjMask.mask(company.cnpj)}
          </SText>
        </Box>
      </STooltip>
      <STooltip withWrapper title={'Remover'}>
        <SIconButton
          aria-label="Remover empresa do acesso"
          onClick={() => handleRemoveCompany(company)}
          size="small"
        >
          <Icon component={SDeleteIcon} sx={{ fontSize: '1rem' }} />
        </SIconButton>
      </STooltip>
    </SFlex>
  );
};
