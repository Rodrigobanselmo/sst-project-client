import { ActionPlanSavedEffectivenessReports } from './components/ActionPlanSavedEffectivenessReports';
import { ActionPlanGroupingControl } from './components/ActionPlanGroupingControl';
import { ActionPlanEvidenceSection } from './components/ActionPlanEvidenceSection';
import { Box, Typography, alpha } from '@mui/material';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { SModalWrapper } from '@v2/components/organisms/SModal/components/SModalWrapper/SModalWrapper';
import { ModalKeyEnum } from '@v2/hooks/useModal';
import { useFetchReadActionPlan } from '@v2/services/security/action-plan/action-plan/read-action-plan/hooks/useFetchReadActionPlan';
import { ActionPlanSubTasks } from './components/ActionPlanSubTasks';
import { ActionPlanExecutionSummary } from './components/ActionPlanExecutionSummary';
import { ActionPlanPlanningSection } from './components/ActionPlanPlanningSection';
import { ActionPlanEffectivenessSection } from './components/ActionPlanEffectivenessSection';
import { RecommendationTypeEnum } from '@v2/models/security/enums/recommendation-type.enum';
import { PropsWithChildren, useState, useCallback, useRef, Ref } from 'react';
import { recommendationTypeTranslation } from '@v2/models/security/translations/recommendation-type.translation';

const sectionGuidance: Record<string, string> = {
  'Status, responsável e prazo':
    'Defina o responsável, ajuste o prazo e atualize o andamento da execução pelos campos abaixo.',
  'Planejamento NR-01':
    'Defina como acompanhar a medida e quais critérios serão usados para verificar o resultado. Use Salvar Planejamento para gravar os dois campos.',
  'Execução e evidências':
    'Vincule recursos do sistema para acompanhar a execução e reúna comentários, fotos e documentos que fundamentem a verificação.',
  'Verificação de eficácia':
    'Avalie se a medida funcionou após sua execução. Conclusão e eficácia são registros diferentes.',
  Tarefas:
    'Divida a implementação em atividades com responsável, prioridade e prazo.',
  'Fotos da implementação':
    'Adicione evidências visuais da implementação desta medida de controle.',
  'Fotos da caracterização do risco':
    'Fotos vinculadas à caracterização do risco. Os controles de visibilidade aparecem conforme sua permissão.',
};

function DetailSection({
  title,
  children,
  sectionRef,
}: PropsWithChildren<{ title: string; sectionRef?: Ref<HTMLDetailsElement> }>) {
  return (
    <Box
      component="details"
      ref={sectionRef}
      sx={{
        p: '12px 0',
        '& > summary': {
          cursor: 'pointer',
          borderBottom: '2px solid',
          borderColor: (theme) =>
            theme.palette.mode === 'dark' ? '#fff' : theme.palette.text.primary,
          pb: '12px',
          fontSize: { xs: '20px', sm: '22px' },
          fontWeight: 700,
          color: 'text.primary',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
          },
        },
        '&[open] > summary': { mb: '12px' },
        '& [data-detail-heading]': { display: 'none' },
        '& > div': { mt: 0, mb: 0 },
      }}
    >
      <Box component="summary">{title}</Box>
      <Typography sx={{ fontSize: '14px', lineHeight: 1.5, mb: '10px' }}>
        {title.startsWith('Fontes geradoras')
          ? 'Condições, processos ou equipamentos associados à geração do risco nesta origem. A lista preserva os textos cadastrados.'
          : sectionGuidance[title]}
      </Typography>
      {children}
    </Box>
  );
}

export const ActionPlanViewModal = ({
  companyId,
  recommendationId,
  riskDataId,
  workspaceId,
  recommendationType,
}: {
  companyId: string;
  recommendationId: string;
  riskDataId: string;
  workspaceId: string;
  recommendationType?: RecommendationTypeEnum;
}) => {
  const planningSection = useRef<HTMLDetailsElement>(null);
  const [planningAssistantRequest, setPlanningAssistantRequest] = useState(0);
  const openPlanning = () => {
    if (planningSection.current) {
      planningSection.current.open = true;
      planningSection.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
    setPlanningAssistantRequest((value) => value + 1);
  };
  const [evidenceRevision, setEvidenceRevision] = useState(0);
  const evidenceChanged = useCallback(
    () => setEvidenceRevision((value) => value + 1),
    [],
  );
  const { actionPlan, isLoading } = useFetchReadActionPlan({
    companyId,
    recommendationId,
    riskDataId,
    workspaceId,
  });

  return (
    <SModalWrapper
      modalKey={ModalKeyEnum.ACTION_PLAN_VIEW}
      title={
        <Box
          sx={(theme) => ({
            width: '100%',
            minWidth: 0,
            px: { xs: '40px', sm: '52px' },
            py: { xs: '14px', sm: '16px' },
            borderRadius: '23px 23px 0 0',
            borderBottom: '1px solid',
            borderColor: alpha(theme.palette.text.primary, 0.16),
            background: `linear-gradient(135deg, ${alpha(theme.palette.common.white, theme.palette.mode === 'dark' ? 0.1 : 0.8)}, ${alpha(theme.palette.background.paper, 0.28)})`,
            backdropFilter: 'blur(16px) saturate(140%)',
            WebkitBackdropFilter: 'blur(16px) saturate(140%)',
            boxShadow: `inset 0 1px 0 ${alpha(theme.palette.common.white, 0.16)}, 0 4px 16px ${alpha(theme.palette.common.black, 0.06)}`,
          })}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: '20px', sm: '22px' },
              fontWeight: 700,
              lineHeight: 1.35,
              textAlign: 'center',
              color: 'text.primary',
              overflowWrap: 'break-word',
            }}
          >
            Planejamento e acompanhamento da medida de controle
          </Typography>
        </Box>
      }
      rounded
      fullBleedHeader
      minWidthDesk="min(92vw, 1400px)"
      maxWidthDesk="min(92vw, 1400px)"
      closeButtonOptions={{
        text: 'Fechar',
        appearance: 'glass',
      }}
    >
      {isLoading || !actionPlan ? (
        <SSkeleton height={30} width={300} />
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            minHeight: 0,
            maxHeight: '70dvh',
            overflowY: 'auto',
            px: '2px',
            '& > *': { flexShrink: 0 },
            '& .MuiTypography-root': { color: 'text.primary' },
            '& .MuiOutlinedInput-root': {
              borderRadius: '16px',
              color: 'text.primary',
              '& fieldset': { borderColor: 'divider' },
            },
            '& .MuiInputLabel-root': { color: 'text.secondary' },
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: 'text.secondary',
            },
            '&& .MuiButton-root, && .MuiButton-root > div': {
              color: 'text.primary',
              borderColor: 'divider',
            },
            '& [data-empty-photos]': {
              height: 100,
              bgcolor: 'action.hover',
              borderRadius: '16px',
            },
          }}
        >
          <Box
            component="section"
            aria-label="Identificação da medida"
            sx={(theme) => ({
              border: '1px solid',
              borderColor:
                theme.palette.mode === 'dark'
                  ? alpha(theme.palette.common.white, 0.3)
                  : theme.palette.divider,
              borderRadius: '22px',
              p: { xs: '16px', sm: '20px' },
              bgcolor: 'transparent',
            })}
          >
            <Box
              sx={(theme) => ({
                pb: '12px',
                mb: '12px',
                borderBottom: '1px solid',
                borderColor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.3)
                    : theme.palette.divider,
              })}
            >
              <Typography sx={{ fontSize: '14px', fontWeight: 700, mb: '6px' }}>
                Recomendação
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: '16px', sm: '17px' },
                  fontWeight: 600,
                  lineHeight: 1.5,
                  overflowWrap: 'anywhere',
                }}
              >
                {actionPlan.recommendation.name}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                columnGap: '28px',
                rowGap: '8px',
              }}
            >
              <Typography
                sx={{
                  fontSize: '14px',
                  lineHeight: 1.6,
                  overflowWrap: 'anywhere',
                }}
              >
                <Box component="strong" sx={{ fontWeight: 600 }}>
                  Origem — {actionPlan.originType}:
                </Box>{' '}
                {actionPlan.name}
              </Typography>
              {recommendationType && (
                <Typography sx={{ fontSize: '14px', lineHeight: 1.6 }}>
                  <Box component="strong" sx={{ fontWeight: 600 }}>
                    Tipo de recomendação:
                  </Box>{' '}
                  {recommendationTypeTranslation[recommendationType]}
                </Typography>
              )}
            </Box>
            <Typography sx={{ fontSize: '14px', lineHeight: 1.6, mt: '8px' }}>
              <Box component="strong" sx={{ fontWeight: 600 }}>
                Trabalhadores expostos neste vínculo:
              </Box>{' '}
              {actionPlan.exposedWorkersCount}
            </Typography>
            <Box
              component="details"
              sx={(theme) => ({
                mt: '12px',
                pt: '12px',
                borderTop: '1px solid',
                borderColor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.3)
                    : theme.palette.divider,
                '& > summary': {
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                  },
                },
              })}
            >
              <Box component="summary">
                Fontes geradoras ({actionPlan.generateSources.length}) ·
                informação de origem
              </Box>
              {actionPlan.generateSources.length ? (
                <Box
                  component="ul"
                  sx={{
                    my: '10px',
                    pl: '20px',
                    '& li': { fontSize: '14px', lineHeight: 1.5, mb: '6px' },
                  }}
                >
                  {actionPlan.generateSources.map((source) => (
                    <li key={source.id}>{source.name}</li>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" sx={{ mt: '8px' }}>
                  Nenhuma fonte geradora informada.
                </Typography>
              )}
            </Box>
            <ActionPlanGroupingControl
              key={`${workspaceId}/${riskDataId}/${recommendationId}`}
              actionPlan={actionPlan}
              companyId={companyId}
            />
          </Box>
          <DetailSection title="Status, responsável e prazo">
            <ActionPlanExecutionSummary actionPlan={actionPlan} />
          </DetailSection>
          <DetailSection
            title="Planejamento NR-01"
            sectionRef={planningSection}
          >
            <ActionPlanPlanningSection
              assistantOpenRequest={planningAssistantRequest}
              actionPlan={actionPlan}
              companyId={companyId}
            />
          </DetailSection>
          <DetailSection title="Execução e evidências">
            <ActionPlanEvidenceSection
              actionPlan={actionPlan}
              companyId={companyId}
              onChange={evidenceChanged}
            />
          </DetailSection>
          <DetailSection title="Verificação de eficácia">
            <ActionPlanEffectivenessSection
              onOpenPlanning={openPlanning}
              evidenceRevision={evidenceRevision}
              actionPlan={actionPlan}
              companyId={companyId}
            />
            <ActionPlanSavedEffectivenessReports
              key={`${workspaceId}/${riskDataId}/${recommendationId}`}
              companyId={companyId}
              application={actionPlan.uuid}
            />
          </DetailSection>
          <DetailSection title="Tarefas">
            <ActionPlanSubTasks actionPlan={actionPlan} boxProps={{ m: 0 }} />
          </DetailSection>
        </Box>
      )}
    </SModalWrapper>
  );
};
