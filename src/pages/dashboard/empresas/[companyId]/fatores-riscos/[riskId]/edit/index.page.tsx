import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation, useQueryClient } from 'react-query';
import { useSnackbar } from 'notistack';
import { Box, Chip, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import SPageTitle from 'components/atoms/SPageTitle';
import { SButton } from 'components/atoms/SButton';
import SFlex from 'components/atoms/SFlex';
import { SRiskFactorIcon } from 'assets/icons/SRiskFactorIcon';
import { RiskEditorFields } from 'components/organisms/modals/ModalAddRisk/components/RiskEditorFields/RiskEditorFields';
import { useAddRisk } from 'components/organisms/modals/ModalAddRisk/hooks/useAddRisk';
import { StackModalAddRisk } from 'components/organisms/modals/ModalAddRisk';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useAccess } from 'core/hooks/useAccess';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { api } from 'core/services/apiClient';
import { IErrorResp } from 'core/services/errors/types';
import { isGlobalCatalogRiskFactor } from 'core/utils/risk-factor-catalog-scope.util';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useDuplicateRiskFactor } from 'core/hooks/useDuplicateRiskFactor';
import { useQueryRisk } from 'core/services/hooks/queries/useQueryRisk/useQueryRisk';
import { pickRisksListQueryFromRouter } from 'components/organisms/tables/RisksTable/risksListQuery.util';
import { getSaveActionColor } from 'core/utils/save-action-color';

import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

const RiskEditPage: NextPage = () => {
  const router = useRouter();
  const { isMaster } = useAccess();
  const { preventWarn } = usePreventAction();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const companyId = router.query.companyId as string;
  const riskId = router.query.riskId as string;
  const {
    canDuplicateRiskFactor,
    requestDuplicateRiskFactor,
    requestLocalCompanyCopy,
  } = useDuplicateRiskFactor();

  const {
    data: risk,
    isLoading,
    isError,
  } = useQueryRisk({ companyId, id: riskId }, { refetchOnMount: 'always' });

  const handleBackToList = () => {
    const listQuery = pickRisksListQueryFromRouter(router.query);
    void router.push({
      pathname: RoutesEnum.RISKS.replace(/:companyId/g, companyId),
      query: listQuery,
    });
  };

  const props = useAddRisk({
    initialData: risk as any,
    disableModalClose: true,
    onCancel: handleBackToList,
    riskEditorLayout: 'inline',
  });

  const {
    handleSubmit,
    onSubmit,
    onInvalidSubmit,
    onCloseUnsaved,
    requestSubmit,
    loading,
    isCatalogReadOnly,
    isDirty,
  } = props;

  const isGlobalRisk = isGlobalCatalogRiskFactor(risk ?? undefined);
  const promotion = useMutation(
    async (source: { companyId: string; id: string }) => {
      await api.post(
        `${ApiRoutesEnum.RISK}/promote/${source.companyId}/${source.id}`,
      );
    },
    {
      onSuccess: async () => {
        await queryClient.invalidateQueries([QueryEnum.RISK]);
        enqueueSnackbar('Fator de risco convertido para o padrão do sistema.', {
          variant: 'success',
        });
      },
      onError: (error: IErrorResp) => {
        enqueueSnackbar(
          error.response?.data?.message ||
            'Não foi possível converter o fator de risco.',
          { variant: 'error' },
        );
      },
    },
  );

  const saveActionColor = getSaveActionColor(isDirty);
  const saveDisabled = isCatalogReadOnly || loading || promotion.isLoading;

  if (isLoading) {
    return (
      <>
        <SHeaderTag title={'Carregando...'} />
        <SContainer>
          <CompanyWorkspaceContextualNavBar />
          <Box sx={{ px: 5, py: 10 }}>Carregando...</Box>
        </SContainer>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <SHeaderTag title={'Erro ao carregar risco'} />
        <SContainer>
          <CompanyWorkspaceContextualNavBar />
          <Box sx={{ px: 5, py: 10 }}>
            <p>
              Não foi possível carregar o fator de risco. Se a API foi
              atualizada recentemente, confirme que as migrations foram
              aplicadas com <code>npx prisma migrate deploy</code>.
            </p>
            <SButton variant="outlined" onClick={handleBackToList}>
              Voltar para lista
            </SButton>
          </Box>
        </SContainer>
      </>
    );
  }

  if (!risk) {
    return (
      <>
        <SHeaderTag title={'Risco não encontrado'} />
        <SContainer>
          <CompanyWorkspaceContextualNavBar />
          <Box sx={{ px: 5, py: 10 }}>
            <p>Risco não encontrado</p>
            <SButton variant="outlined" onClick={handleBackToList}>
              Voltar para lista
            </SButton>
          </Box>
        </SContainer>
      </>
    );
  }

  return (
    <>
      <SHeaderTag title={'Editar Fator de Risco'} />
      <SContainer>
        <CompanyWorkspaceContextualNavBar />
        <Box sx={{ px: 5, py: 10 }}>
          <SFlex align="center" gap={4} mb={8} justify="space-between">
            <SFlex align="center" gap={4}>
              <IconButton
                onClick={onCloseUnsaved}
                aria-label="Voltar"
                sx={{
                  color: 'text.primary',
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <ArrowBackIcon />
              </IconButton>
              <SPageTitle
                mb={0}
                icon={SRiskFactorIcon}
                subtitle="Edição de fator de risco"
              >
                Editar Fator de Risco
              </SPageTitle>
            </SFlex>
            <SFlex align="center" gap={2} flexWrap="wrap" justify="flex-end">
              <Chip
                size="small"
                variant="outlined"
                label={
                  isGlobalRisk
                    ? 'Padrão do sistema'
                    : 'Cadastro local da empresa'
                }
              />
              <SButton variant="outlined" size="small" onClick={onCloseUnsaved}>
                Cancelar
              </SButton>
              {canDuplicateRiskFactor && (
                <SButton
                  variant="outlined"
                  size="small"
                  onClick={() => requestDuplicateRiskFactor(risk)}
                >
                  Duplicar
                </SButton>
              )}
              <SButton
                variant="contained"
                size="small"
                type="submit"
                form="risk-factor-editor-form"
                color={saveActionColor}
                loading={loading}
                disabled={saveDisabled}
                onClick={() => requestSubmit('stay')}
              >
                Salvar
              </SButton>
              <SButton
                variant="outlined"
                size="small"
                type="submit"
                form="risk-factor-editor-form"
                color={saveActionColor}
                loading={loading}
                disabled={saveDisabled}
                onClick={() => requestSubmit('exit')}
              >
                Salvar e sair
              </SButton>
              {isMaster && !isGlobalRisk && (
                <SButton
                  variant="outlined"
                  size="small"
                  loading={promotion.isLoading}
                  disabled={
                    isDirty ||
                    loading ||
                    promotion.isLoading ||
                    risk.status !== 'ACTIVE'
                  }
                  title={
                    isDirty
                      ? 'Salve as alterações antes de converter.'
                      : undefined
                  }
                  onClick={() =>
                    preventWarn(
                      `“${risk.name}” ficará disponível para todas as empresas. Os vínculos existentes serão preservados.`,
                      () =>
                        promotion.mutate({
                          companyId: risk.companyId,
                          id: risk.id,
                        }),
                      {
                        title: 'Converter para o padrão do sistema?',
                        confirmText: 'Converter',
                      },
                    )
                  }
                >
                  Converter para padrão do sistema
                </SButton>
              )}
              <IconButton
                onClick={onCloseUnsaved}
                aria-label="Fechar"
                sx={{
                  color: 'text.primary',
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <CloseIcon />
              </IconButton>
            </SFlex>
          </SFlex>
          <Box
            id="risk-factor-editor-form"
            component="form"
            onSubmit={(handleSubmit as any)(onSubmit, onInvalidSubmit)}
            sx={{
              mt: 6,
              border: '1px solid',
              borderColor: (theme) =>
                theme.palette.mode === 'dark'
                  ? theme.palette.background.border
                  : theme.palette.divider,
              borderRadius: 2,
              p: 8,
              backgroundColor: 'background.paper',
            }}
          >
            <RiskEditorFields
              {...props}
              canCopyToCompany={canDuplicateRiskFactor}
              onCopyToCompany={() => requestLocalCompanyCopy(risk, companyId)}
            />

            <SFlex justify="end" mt={10} gap={4}>
              <SButton variant="outlined" size="small" onClick={onCloseUnsaved}>
                Cancelar
              </SButton>
              <SButton
                variant="contained"
                size="small"
                type="submit"
                color={saveActionColor}
                loading={loading}
                disabled={saveDisabled}
                onClick={() => requestSubmit('stay')}
              >
                Salvar
              </SButton>
              <SButton
                variant="outlined"
                size="small"
                type="submit"
                color={saveActionColor}
                loading={loading}
                disabled={saveDisabled}
                onClick={() => requestSubmit('exit')}
              >
                Salvar e sair
              </SButton>
            </SFlex>
          </Box>
        </Box>
        <StackModalAddRisk />
      </SContainer>
    </>
  );
};

export default RiskEditPage;

export const getServerSideProps = withSSRAuth(async () => {
  return {
    props: {},
  };
});
