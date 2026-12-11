import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import React from 'react';

import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { ModalAddScheduleBlock } from 'components/organisms/modals/ModalAddScheduleBlock/ModalAddScheduleBlock';
import { ScheduleBlockTable } from 'components/organisms/tables/ScheduleBlockTable/ScheduleBlockTable';
import { NextPage } from 'next';

import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

const Page: NextPage = () => {
  return (
    <>
      <SHeaderTag title={'Bloqueio de Agenda'} />
      <SContainer
        sx={{
          ...outlinedMaterialTableSx,
          bgcolor: 'transparent',
          boxShadow: 'none',
          color: 'text.primary',
        }}
      >
        <ScheduleBlockTable hideTitle />
      </SContainer>
      <ModalAddScheduleBlock />
    </>
  );
};

export default Page;

export const getServerSideProps = withSSRAuth(async () => {
  return {
    props: {},
  };
});
