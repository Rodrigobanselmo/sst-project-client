import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation, useQueryClient } from 'react-query';
import { useSnackbar } from 'notistack';
import { alpha, type Theme } from '@mui/material/styles';
import { getSaveActionColor } from 'core/utils/save-action-color';
import { Box, Chip, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SModalButtons } from 'components/molecules/SModal';
import { riskEditorSurfaceSx } from 'components/organisms/modals/ModalAddRisk/components/RiskEditorFields/risk-editor.styles';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import SaveAsOutlined from '@mui/icons-material/SaveAsOutlined';
import CancelOutlined from '@mui/icons-material/CancelOutlined';
import PublishedWithChangesOutlined from '@mui/icons-material/PublishedWithChangesOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import SFlex from 'components/atoms/SFlex';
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

  const saveCommandSx = (theme: Theme) => ({
    '&&, &&:hover, &&:active': {
      color:
        getSaveActionColor(isDirty) === 'error'
          ? theme.palette.error.main
          : theme.palette.text.primary,
      backgroundColor: 'transparent',
      border: 0,
    },
    '&&.Mui-disabled': { color: theme.palette.text.disabled },
  });
  const saveDisabled = isCatalogReadOnly || loading || promotion.isLoading;

  if (isLoading) {
    return (
      <>
        <SHeaderTag title={'Carregando...'} />
        <SContainer>
          <CompanyWorkspaceContextualNavBar revealNavigationCenter />
          <Box sx={{ px: { xs: 4, sm: 8 }, py: 6 }}>Carregando...</Box>
        </SContainer>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <SHeaderTag title={'Erro ao carregar risco'} />
        <SContainer>
          <CompanyWorkspaceContextualNavBar revealNavigationCenter />
          <Box sx={{ px: { xs: 4, sm: 8 }, py: 6 }}>
            <p>
              Não foi possível carregar o fator de risco. Se o serviço estiver
              indisponível, tente novamente em alguns instantes.
            </p>
            <SActionButton appearance="command" onClick={handleBackToList}>
              Voltar para lista
            </SActionButton>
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
          <CompanyWorkspaceContextualNavBar revealNavigationCenter />
          <Box sx={{ px: { xs: 4, sm: 8 }, py: 6 }}>
            <p>Risco não encontrado</p>
            <SActionButton appearance="command" onClick={handleBackToList}>
              Voltar para lista
            </SActionButton>
          </Box>
        </SContainer>
      </>
    );
  }

  return (
    <>
      <SHeaderTag title={'Editar Fator de Risco'} />
      <SContainer>
        <CompanyWorkspaceContextualNavBar revealNavigationCenter />
        <Box sx={{ px: { xs: 4, sm: 8 }, py: 6 }}>
          <SToolbarBar
            sx={{ width: '100%', mb: 2, justifyContent: 'flex-end' }}
          >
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
              <SActionButton
                appearance="command"
                startIcon={<CancelOutlined />}
                size="small"
                onClick={onCloseUnsaved}
              >
                Cancelar
              </SActionButton>
              {canDuplicateRiskFactor && (
                <SActionButton
                  appearance="command"
                  startIcon={<ContentCopyOutlined />}
                  size="small"
                  onClick={() => requestDuplicateRiskFactor(risk)}
                >
                  Duplicar
                </SActionButton>
              )}
              <SActionButton
                appearance="command"
                size="small"
                type="submit"
                form="risk-factor-editor-form"
                loading={loading}
                disabled={saveDisabled}
                sx={saveCommandSx}
                title={isDirty ? 'Alterações pendentes' : undefined}
                startIcon={<SaveOutlined />}
                onClick={() => requestSubmit('stay')}
              >
                Salvar
              </SActionButton>
              <SActionButton
                appearance="command"
                size="small"
                type="submit"
                form="risk-factor-editor-form"
                loading={loading}
                disabled={saveDisabled}
                sx={saveCommandSx}
                title={isDirty ? 'Alterações pendentes' : undefined}
                startIcon={<SaveAsOutlined />}
                onClick={() => requestSubmit('exit')}
              >
                Salvar e sair
              </SActionButton>
              {isMaster && !isGlobalRisk && (
                <SActionButton
                  appearance="command"
                  size="small"
                  startIcon={<PublishedWithChangesOutlined />}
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
                </SActionButton>
              )}
              <IconButton
                onClick={onCloseUnsaved}
                aria-label="Fechar"
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  color: 'text.primary',
                  width: 32,
                  height: 32,
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <CloseIcon />
              </IconButton>
            </SFlex>
          </SToolbarBar>
          <Box
            id="risk-factor-editor-form"
            component="form"
            onSubmit={(handleSubmit as any)(onSubmit, onInvalidSubmit)}
            sx={{
              ...riskEditorSurfaceSx,
              mt: 2,
              border: 0,
              borderRadius: 0,
              p: 0,
              backgroundColor: 'transparent',
              // On a page the field owns the surface; dialogs retain their paper.
              '&&&&&& .MuiOutlinedInput-root': {
                backgroundColor: (theme) =>
                  alpha(theme.palette.background.paper, 0.6),
                boxShadow: 'none',
              },
            }}
          >
            <RiskEditorFields
              {...props}
              canCopyToCompany={canDuplicateRiskFactor}
              onCopyToCompany={() => requestLocalCompanyCopy(risk, companyId)}
            />

            <SModalButtons
              sx={{
                mt: 10,
                pt: 8,
                borderTop: '1px solid',
                borderColor: 'divider',
                flexWrap: 'wrap',
              }}
              buttons={[
                {
                  text: 'Cancelar',
                  appearance: 'command',
                  startIcon: <CancelOutlined />,
                  onClick: onCloseUnsaved,
                },
                {
                  text: 'Salvar e sair',
                  appearance: 'command',
                  startIcon: <SaveAsOutlined />,
                  sx: saveCommandSx,
                  title: isDirty ? 'Alterações pendentes' : undefined,
                  type: 'submit',
                  loading,
                  disabled: saveDisabled,
                  onClick: () => requestSubmit('exit'),
                },
                {
                  text: 'Salvar',
                  appearance: 'command',
                  startIcon: <SaveOutlined />,
                  sx: saveCommandSx,
                  title: isDirty ? 'Alterações pendentes' : undefined,
                  type: 'submit',
                  loading,
                  disabled: saveDisabled,
                  onClick: () => requestSubmit('stay'),
                },
              ]}
            />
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
