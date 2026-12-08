import { FormModelEditorSurface } from '../../components/FormModelEditorSurface';
import { FormsNavigation } from '../../../../components/FormsNavigation';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';

import { SPageHeader } from '@v2/components/molecules/SPageHeader/SPageHeader';
import { useRouter } from 'next/router';
import { FormModelAddContent } from './components/FormModelAddContent/FormModelAddContent';
import { Box } from '@mui/material';

export const FormModelAddPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  return (
    <>
      <SHeaderTag title={'Novo Modelo de Formulário'} />
      <SContainer>
        <FormsNavigation companyId={companyId} activeTab={FORM_TAB_ENUM.MODEL}>
          <Box sx={{ color: 'text.primary' }}>Novo modelo de formulário</Box>
        </FormsNavigation>
        <FormModelEditorSurface>
          <Box
            sx={{
              maxWidth: 800,
              mx: 'auto',
            }}
          >
            <SPageHeader mb={8} title="Novo Modelo de Formulário" />
            <FormModelAddContent companyId={companyId} />
          </Box>
        </FormModelEditorSurface>
      </SContainer>
    </>
  );
};
