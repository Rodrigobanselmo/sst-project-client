import { FormModelEditorSurface } from '../../components/FormModelEditorSurface';
import { FormsNavigation } from '../../../../components/FormsNavigation';
import { FormCatalogPicker } from '../../../../components/FormCatalogPicker';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';
import { useState } from 'react';
import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';

import { useRouter } from 'next/router';
import { FormModelEditContent } from './components/FormModelEditContent/FormModelEditContent';
import { Box, Skeleton } from '@mui/material';
import { useFetchReadFormModel } from '@v2/services/forms/form/read-form-model/hooks/useFetchReadFormModel';

export const FormModelEditPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;
  const formId = router.query.id as string;
  const [dirty, setDirty] = useState(false);
  const { showConfirmation } = useConfirmationModal();
  const selectModel = async (id: string) => {
    if (
      dirty &&
      !(await showConfirmation({
        title: 'Trocar modelo',
        message:
          'Há alterações não salvas. Deseja descartá-las e abrir outro modelo?',
        confirmText: 'Descartar e trocar',
        cancelText: 'Continuar editando',
        variant: 'warning',
      }))
    )
      return;
    setDirty(false);
    void router.push({
      pathname: router.pathname,
      query: { ...router.query, id },
    });
  };

  const { form, isLoading } = useFetchReadFormModel({
    companyId,
    formId,
  });

  return (
    <>
      <SHeaderTag title={'Editar Modelo de Formulário'} />
      <SContainer>
        <FormsNavigation companyId={companyId} activeTab={FORM_TAB_ENUM.MODEL}>
          <FormCatalogPicker
            companyId={companyId}
            kind="model"
            label="Modelo de formulário"
            current={{ id: formId, name: form?.name || 'Carregando modelo…' }}
            onChange={selectModel}
          />
        </FormsNavigation>
        <FormModelEditorSurface>
          <Box
            sx={{
              maxWidth: 800,
              mx: 'auto',
            }}
          >
            {isLoading ? (
              <Skeleton height={400} />
            ) : !form ? (
              <div>Formulário não encontrado</div>
            ) : (
              <FormModelEditContent
                key={form.id}
                companyId={companyId}
                form={form}
                onDirtyChange={setDirty}
              />
            )}
          </Box>
        </FormModelEditorSurface>
      </SContainer>
    </>
  );
};
