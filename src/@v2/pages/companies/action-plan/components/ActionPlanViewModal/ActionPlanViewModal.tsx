import { ActionPlanSavedEffectivenessReports } from './components/ActionPlanSavedEffectivenessReports';
import { ActionPlanGroupingControl } from './components/ActionPlanGroupingControl';
import { ActionPlanEvidenceSection } from './components/ActionPlanEvidenceSection';
import { Box, Typography } from '@mui/material';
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
  'Status da medida':
    'Consulte o status, o prazo, o responsável e os trabalhadores expostos. Status, prazo e responsável podem ser alterados pelas respectivas colunas da tabela.',
  'Planejamento NR-01':
    'Defina como acompanhar a medida e quais critérios serão usados para verificar o resultado. Use Salvar Planejamento para gravar os dois campos.',
  Evidências:
    'Comentários, fotos e documentos vinculados à medida, reunidos para fundamentar a verificação.',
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
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        p: '12px 16px',
        '& > summary': {
          cursor: 'pointer',
          fontSize: 14,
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
      <Typography sx={{ fontSize: 12, lineHeight: 1.5, mb: '10px' }}>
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
      title="Detalhes da medida de controle"
      rounded
      minWidthDesk={720}
      maxWidthDesk={960}
      closeButtonOptions={{
        text: 'Fechar',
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
          <ActionPlanGroupingControl
            key={`${workspaceId}/${riskDataId}/${recommendationId}`}
            actionPlan={actionPlan}
            companyId={companyId}
          />
          <Box>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              Origem · {actionPlan.originType}
            </Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 700 }}>
              {actionPlan.name}
            </Typography>
          </Box>
          <Box
            sx={{ p: '16px', bgcolor: 'action.hover', borderRadius: '16px' }}
          >
            <Typography sx={{ fontSize: 14, fontWeight: 700, mb: '6px' }}>
              Recomendação
            </Typography>
            {recommendationType && (
              <Typography sx={{ fontSize: 12, mb: '6px' }}>
                {recommendationTypeTranslation[recommendationType]}
              </Typography>
            )}
            <Typography sx={{ fontSize: 14, lineHeight: 1.5 }}>
              {actionPlan.recommendation.name}
            </Typography>
          </Box>
          <DetailSection
            title={`Fontes geradoras (${actionPlan.generateSources.length})`}
          >
            <Box
              component="ul"
              sx={{
                m: 0,
                pl: '18px',
                '& li': { mb: '4px', fontSize: 13, lineHeight: 1.45 },
              }}
            >
              {actionPlan.generateSources.map((source) => (
                <li key={source.id}>{source.name}</li>
              ))}
            </Box>
            {!actionPlan.generateSources.length && (
              <Typography sx={{ fontSize: 13 }}>
                Nenhuma fonte geradora informada.
              </Typography>
            )}
          </DetailSection>
          <DetailSection title="Status da medida">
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
          <DetailSection title="Evidências">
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
