import {ImpactMonitoring} from './ImpactMonitoring';
import { Alert, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { useAuth } from 'core/contexts/AuthContext';
import { useEnsureCharacterizationTabWorkspace } from 'core/hooks/useEnsureCharacterizationTabWorkspace';
import { readHoFieldPath } from 'core/constants/ho-field-navigation';
import { HoHeatMonitoring } from './ho-heat-monitoring';

export function HoFieldAssessmentsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const companyId =
    typeof router.query.companyId === 'string' ? router.query.companyId : '';
  const { workspaceId, isWorkspaceFilterReady } =
    useEnsureCharacterizationTabWorkspace({ companyId });
  const { group, agent } = readHoFieldPath(router.query.fieldPath);
  const title = agent?.label || group?.label || 'Avaliações de campo';
  return (
    <>
      <SHeaderTag
        title={
          group
            ? `${title} — Avaliações de campo`
            : 'Avaliações de campo — Monitoramento de HO'
        }
      />
      <SContainer sx={{ color: 'text.primary' }}>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        <Stack
          spacing={12}
          sx={{
            mt: 8,
            '&& .MuiTypography-root': { color: 'text.primary' },
            '& .MuiInputLabel-root, & .MuiFormHelperText-root': {
              color: 'text.secondary',
            },
          }}
        >
          {agent?.id !== 'calor' && (
            <Typography
              variant="h5"
              component="h1"
              sx={{ color: 'text.primary' }}
            >
              {title}
            </Typography>
          )}
          {(!isWorkspaceFilterReady || user?.id == null) && (
            <Alert severity="info">
              Carregando o contexto das avaliações de campo…
            </Alert>
          )}
          {isWorkspaceFilterReady && !workspaceId && (
            <Alert severity="info">
              Selecione um estabelecimento para acessar as avaliações de campo.
            </Alert>
          )}
          {companyId &&
            workspaceId &&
            isWorkspaceFilterReady &&
            user?.id != null && (
              <>
                {!group && (
                  <Typography>
                    Selecione Agentes físicos ou Agentes químicos na navegação
                    acima.
                  </Typography>
                )}
                {group?.id === 'fisicos' && !agent && (
                  <Typography>
                    Selecione Ruído, Calor ou Vibrações na navegação acima.
                  </Typography>
                )}
                {agent?.id === 'calor' && (
                  <HoHeatMonitoring
                    key={`${companyId}:${workspaceId}`}
                    companyId={companyId}
                    workspaceId={workspaceId}
                  />
                )}
                {agent?.id==='ruido'&& <ImpactMonitoring key={companyId+workspaceId} company={companyId} workspace={workspaceId}/>}
                {agent && agent.id !== 'calor' && agent.id !== 'ruido' && (
                  <Typography>
                    A ficha de campo de {agent.label.toLocaleLowerCase('pt-BR')}{' '}
                    ainda não está disponível.
                  </Typography>
                )}
              </>
            )}
        </Stack>
      </SContainer>
    </>
  );
}
