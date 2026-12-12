/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import { Box } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { InputForm } from 'components/molecules/form/input';
import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import SDeleteIcon from 'assets/icons/SDeleteIcon';

import { phoneMask } from 'core/utils/masks/phone.mask';

import { useAddContact } from './hooks/useAddContact';

export const ModalAddContact = () => {
  const {
    registerModal,
    onCloseUnsaved,
    onSubmit,
    loading,
    contactData,
    setContactData,
    control,
    handleSubmit,
    isEdit,
    modalName,
    handleDelete,
    setValue,
  } = useAddContact();

  const buttons = [
    {},
    {
      text: isEdit ? 'Salvar' : 'Criar',
      variant: 'contained',
      type: 'submit',
      onClick: () => setContactData({ ...contactData }),
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(modalName)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      <SModalPaper
        center
        p={8}
        sx={{
          width: 'min(640px, calc(100vw - 32px))',
          boxSizing: 'border-box',
          borderRadius: '24px',
          color: 'text.primary',
          colorScheme: (theme) => theme.palette.mode,
          '& .MuiFormControl-root': { width: '100%', minWidth: 0 },
          '& .MuiOutlinedInput-root': { borderRadius: '20px' },
          '& .MuiInputBase-input': { color: 'text.primary' },
          '& input::placeholder, & textarea::placeholder': {
            color: 'text.secondary',
            opacity: 1,
          },
          '& .MuiInputAdornment-root, & .MuiInputAdornment-root .MuiSvgIcon-root':
            {
              color: 'text.secondary',
            },
        }}
        component="form"
        onSubmit={(handleSubmit as any)(onSubmit)}
      >
        <SModalHeader
          tagSx={{
            borderRadius: '999px',
            color: 'text.primary',
            borderColor: 'divider',
            '& .MuiSvgIcon-root': { color: 'text.secondary' },
          }}
          tag={isEdit ? 'edit' : 'add'}
          onClose={onCloseUnsaved}
          title={'Contato'}
          secondIcon={contactData?.id ? SDeleteIcon : undefined}
          secondIconClick={handleDelete}
        />

        <InputForm
          autoFocus
          defaultValue={contactData.name}
          setValue={setValue}
          label={'Nome para identificação'}
          labelPosition="center"
          InputLabelProps={{ shrink: true }}
          control={control}
          sx={{ mb: 5 }}
          placeholder={'nome...'}
          name="name"
          size="small"
        />
        <SFlex flexWrap="wrap" mb={5} gap={5}>
          <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
            <InputForm
              defaultValue={contactData.phone}
              label="Telefone Principal"
              setValue={setValue}
              control={control}
              placeholder={'(__) _____-____'}
              name="phone"
              labelPosition="center"
              InputLabelProps={{ shrink: true }}
              size="small"
              mask={phoneMask.apply}
            />
          </Box>
          <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
            <InputForm
              defaultValue={contactData.phone_1}
              label="Telefone Secundário"
              control={control}
              setValue={setValue}
              placeholder={'(__) _____-____'}
              name="phone_1"
              size="small"
              labelPosition="center"
              InputLabelProps={{ shrink: true }}
              mask={phoneMask.apply}
            />
          </Box>
        </SFlex>
        <InputForm
          defaultValue={contactData.email}
          label={'Email'}
          labelPosition="center"
          InputLabelProps={{ shrink: true }}
          control={control}
          setValue={setValue}
          sx={{ mb: 5 }}
          placeholder={'email...'}
          name="email"
          size="small"
        />
        <InputForm
          labelPosition="center"
          InputLabelProps={{ shrink: true }}
          defaultValue={contactData.obs}
          label={'Observações'}
          multiline
          minRows={3}
          setValue={setValue}
          maxRows={5}
          control={control}
          placeholder={'descreva sua observação...'}
          name="obs"
          size="small"
        />

        <SModalButtons
          loading={loading}
          onClose={onCloseUnsaved}
          buttons={buttons}
        />
      </SModalPaper>
    </SModal>
  );
};
