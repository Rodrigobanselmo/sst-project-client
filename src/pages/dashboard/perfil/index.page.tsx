import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import { useRouter } from 'next/router';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { UserForm } from 'components/organisms/forms/UserForm';
import { ModalAddCouncil } from 'components/organisms/modals/ModalAddCouncil';
import { ModalSingleInput } from 'components/organisms/modals/ModalSingleInput';
import { NextPage } from 'next';

import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { Box, Container, styled } from '@mui/material';

export const STContainer = styled(Container)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: auto;
  margin-top: 50px;
`;

export const STSectionBox = styled(Box)`
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: auto;
  padding: 0 50px;

  @media (max-width: 1024px) {
    padding: 0 20px;
  }

  @media (max-width: 768px) {
    padding: 0 10px;
  }
`;

const Database: NextPage = () => {
  const router = useRouter();
  return (
    <>
      <SHeaderTag title={'Perfil'} />
      <STContainer>
        <STSectionBox component="section">
          <Box sx={{ mb: 6, alignSelf: 'flex-start' }}>
            <SActionButton
              appearance="brand-light"
              startIcon={<ArrowBackOutlined />}
              onClick={() => {
                if (window.history.length > 1) router.back();
                else router.push('/dashboard');
              }}
            >
              Voltar
            </SActionButton>
          </Box>
          <UserForm mb={20} passChange />
        </STSectionBox>
        <ModalSingleInput />
        <ModalAddCouncil />
      </STContainer>
    </>
  );
};

export default Database;

export const getServerSideProps = withSSRAuth(
  async () => {
    return {
      props: {},
    };
  },
  { skipCompanyCheck: true },
);
