import { userModalSx } from './userModal.styles';
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Box, Typography } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SSwitch } from 'components/atoms/SSwitch';
import { STagButton } from 'components/atoms/STagButton';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { CompanyTag } from './components/CompanyTag';
import { EditUserSelects } from './components/EditUserSelects';
import { UserAccessScopeSection } from './components/UserAccessScopeSection';
import { IUseAddUser } from './hooks/useAddUser';

export const ModalAddUsersComponent = (props: IUseAddUser) => {
  const {
    registerModal,
    onCloseUnsaved,
    onEmailChanged,
    onSubmit,
    loading,
    userData,
    setUserData,
    control,
    handleSubmit,
    isEdit,
    handleOpenAccessSelect,
    handleOpenCompanySelect,
    handleOpenGroupCompanySelect,
    handleRemoveCompany,
    handleAccessScopeChange,
    isConsulting,
    isBusinessGroup,
    setValue,
    missingGroup,
    missingScopeSelection,
    isLoadingGroupMembers,
    hasLoadedGroupMembers,
    isResolvingEditLinks,
    isResolvingConsultingLinks,
    isConsultingCompaniesError,
  } = props;

  const buttons = [
    { type: 'button' },
    {
      text: isEdit ? 'Salvar' : 'Criar',
      variant: 'contained',
      type: 'submit',
    },
  ] as IModalButton[];

  return (
    <SModalPaper
      center
      sx={{
        ...userModalSx,
        width: 'min(680px, calc(100vw - 32px))',
        minWidth: '0 !important',
        maxWidth: 'calc(100vw - 32px) !important',
      }}
      p={8}
      component="form"
      onSubmit={(handleSubmit as any)(onSubmit)}
    >
      <SModalHeader
        tagSx={{ borderRadius: '999px' }}
        tag={isEdit ? 'edit' : 'add'}
        onClose={onCloseUnsaved}
        title={'Usuário'}
      />
      <SFlex gap={8} direction="column" mt={8}>
        <InputForm
          autoFocus
          setValue={setValue}
          defaultValue={userData.name}
          label={'Nome'}
          control={control}
          sx={{ width: '100%' }}
          placeholder={'nome do usuário...'}
          name="name"
          size="small"
        />
        {isEdit ? (
          <Box
            component="section"
            aria-label="E-mail de acesso"
            sx={{
              p: 6,
              bgcolor: 'action.hover',
              borderRadius: '16px',
              overflowWrap: 'anywhere',
            }}
          >
            <Typography variant="caption" color="text.secondary">
              E-mail de acesso atual
            </Typography>
            <Typography color="text.primary">
              {userData.email || 'Não informado'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Somente exibição. Para alterar, use o botão “Trocar e-mail”.
            </Typography>
          </Box>
        ) : (
          <InputForm
            setValue={setValue}
            defaultValue={userData.email}
            label={'Email'}
            control={control}
            sx={{ width: '100%' }}
            placeholder={'email do usuário...'}
            name="email"
            size="small"
            {...(!userData.sendEmail && {
              helperText:
                'Convidar usuário somente através de link compartilhável',
            })}
          />
        )}
      </SFlex>

      <SFlex mt={5} mb={10} gap={5} flexWrap="wrap">
        <Box>
          <STagButton
            sx={{ borderRadius: '999px' }}
            maxWidth="200px"
            large
            text={
              !!userData?.group && !!userData.group?.name
                ? userData.group.name
                : 'Adicionar Grupo de Acesso'
            }
            error={missingGroup}
            active={!!userData?.group && !!userData?.group?.name}
            onClick={handleOpenAccessSelect}
          />
          {missingGroup && (
            <SText fontSize={12} mt={2} color={'error.main'}>
              Selecione um grupo de acesso
            </SText>
          )}
        </Box>

        {!isEdit && (
          <Box pl={10} mt={-2} ml={'auto'}>
            <SSwitch
              onChange={() => {
                setUserData({
                  ...userData,
                  sendEmail: !userData.sendEmail,
                } as any);
              }}
              checked={userData.sendEmail}
              label="Enviar e-mail"
              sx={{ mr: 4 }}
              color="text.primary"
            />
          </Box>
        )}
        {isEdit && (
          <SFlex ml={'auto'} justify="end" gap={5}>
            <EditUserSelects
              userData={userData}
              setUserData={setUserData}
              onEmailChanged={onEmailChanged}
            />
          </SFlex>
        )}
      </SFlex>
      {isBusinessGroup && (
        <Box mt={10} mb={10}>
          {isLoadingGroupMembers && !hasLoadedGroupMembers ? (
            <SText fontSize={13} color="text.label">
              Carregando empresas do grupo...
            </SText>
          ) : null}
          {isResolvingEditLinks ? (
            <SText fontSize={13} color="text.label">
              Carregando vínculos do usuário no grupo...
            </SText>
          ) : null}
          <UserAccessScopeSection
            scope={userData.accessScope}
            onScopeChange={handleAccessScopeChange}
            selectedCompanies={userData.companies ?? []}
            onOpenCompanySelect={handleOpenGroupCompanySelect}
            onRemoveCompany={handleRemoveCompany}
            missingSelection={missingScopeSelection}
            disabled={
              !hasLoadedGroupMembers ||
              isLoadingGroupMembers ||
              isResolvingEditLinks
            }
          />
        </Box>
      )}
      {isConsulting && (
        <>
          <SText fontSize={14} color={'text.label'}>
            Acesso
          </SText>
          {isResolvingConsultingLinks ? (
            <SText fontSize={13} mt={2} color="text.label">
              Carregando vínculos do usuário...
            </SText>
          ) : null}
          {isConsultingCompaniesError ? (
            <SText fontSize={13} mt={2} color={'error.main'}>
              Não foi possível carregar os vínculos do usuário.
            </SText>
          ) : null}
          <SFlex mt={5} gap={5} flexWrap="wrap">
            {isConsulting && (
              <STagButton
                sx={{ borderRadius: '999px' }}
                maxWidth="200px"
                minWidth={180}
                text={'Empresas'}
                disabled={isResolvingConsultingLinks}
                onClick={() => handleOpenCompanySelect()}
              />
            )}

            {isConsulting && (
              <STagButton
                sx={{ borderRadius: '999px' }}
                maxWidth="200px"
                minWidth={180}
                text={'Grupos Empresariais'}
                disabled={isResolvingConsultingLinks}
                onClick={() => handleOpenCompanySelect({ isGroup: true })}
              />
            )}
            {isConsulting && (
              <STagButton
                sx={{ borderRadius: '999px' }}
                maxWidth="200px"
                minWidth={180}
                text={'Clínicas'}
                disabled={isResolvingConsultingLinks}
                onClick={() => handleOpenCompanySelect({ isClinic: true })}
              />
            )}
          </SFlex>
          <SFlex mt={5} mb={20} gap={5} flexWrap="wrap">
            {userData.companies.map((company) => {
              return (
                <CompanyTag
                  key={company.id}
                  company={company}
                  handleRemoveCompany={handleRemoveCompany}
                />
              );
            })}
          </SFlex>
        </>
      )}
      {/* <SelectRoles
          mt={5}
          data={userData}
          setData={(data) => setUserData({ ...data, group: null })}
        /> */}
      <SModalButtons
        loading={loading}
        onClose={onCloseUnsaved}
        buttons={buttons}
      />
    </SModalPaper>
  );
};
