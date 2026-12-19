import { RiskEditorTabActionsScope } from 'components/organisms/main/CompanyFlow/RiskEditorActionsContext';
import {
  RiskEditorActionsProvider,
  RiskEditorPageActions,
  RiskEditorRecordAction,
} from 'components/organisms/main/CompanyFlow/RiskEditorActionsContext';
import { resolveGseEntryStep } from '../gse-wizard-steps';
import { CharacterizationRecordPages } from 'components/organisms/main/CompanyFlow/CharacterizationRecordPages';
import { riskEditorSaveActionSx } from 'configs/theme/risk-editor-action';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { HierarchyDescriptionAssistant } from 'components/organisms/main/Tree/OrgTree/components/ModalEditCard/components/HierarchyDescriptionAssistant';
import { EditorProbabilityAiScope } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/EditorProbabilityAiScope';
import React, { useMemo } from 'react';
import { Wizard } from 'react-use-wizard';

import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined';
import { Box } from '@mui/material';
import { SPageHeader } from '@v2/components/molecules/SPageHeader/SPageHeader';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';
import WizardTabs from 'components/organisms/main/Wizard/components/WizardTabs/WizardTabs';
import { HierarchyHomoTable } from 'components/organisms/tables/HierarchyHomoTable/HierarchyHomoTable';
import { useRouter } from 'next/router';

import { IdsEnum } from 'core/enums/ids.enums';
import { getSaveActionColor } from 'core/utils/save-action-color';
import { IGho } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';
import { resolveHierarchyTypeLabelsFromCompany } from 'core/constants/maps/hierarchy-type-labels';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';
import { buildGseCargoTabRows } from 'core/utils/gse-effective-office-membership.util';
import {
  useWatch,
  Control,
  SubmitHandler,
  UseFormHandleSubmit,
  UseFormSetValue,
} from 'react-hook-form';

import { RiskFactorsAiProvider } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/RiskFactorsAiProvider';
import { EditGhoSelects } from './EditGhoSelects';
import { GhoAiAnalysisContent } from './GhoAiAnalysisContent';
import { RiskToolForGse } from './RiskToolForGse';
import { ApplyGseWizardStep } from './ApplyGseWizardStep';
import { initialAddGhoState } from '../hooks/useAddGho';
import {
  getGseWizardTabOptions,
  GSE_WIZARD_STEP,
  GSE_WIZARD_STEP_QUERY_KEY,
  GSE_WIZARD_TAB_LABELS,
  resolveGseWizardStepFromQuery,
} from '../gse-wizard-steps';
import { GhoSaveIntent } from '../gho-save-intent.util';
import { getGseLinkedWorkspaceIds } from '../get-gse-linked-workspace-ids.util';
import { useGseAiRiskAnalysis } from '../hooks/useGseAiRiskAnalysis';
import { StructuralSourceActions } from '@v2/features/sst-operational/StructuralSourceActions';

export type GhoAddLayout = 'modal' | 'page';

type GhoFormContentProps = {
  layout: GhoAddLayout;
  ghoData: typeof initialAddGhoState;
  ghoQuery: IGho;
  setGhoData: React.Dispatch<React.SetStateAction<typeof initialAddGhoState>>;
  control: Control<any>;
  setValue: UseFormSetValue<any>;
  handleSubmit: UseFormHandleSubmit<any>;
  onSubmit: SubmitHandler<{ name: string; description: string }>;
  onCloseUnsaved: () => void;
  onRemove: () => void;
  onAddHierarchy: () => void;
  hierarchies: IHierarchy[];
  loadingQuery: boolean;
  loading: boolean;
  isDirty?: boolean;
  setSaveIntent?: (intent: GhoSaveIntent) => void;
  createWorkspaceError?: string;
  onWorkspaceEdited?: () => void;
};

export const GhoFormContent = ({
  layout,
  ghoData,
  ghoQuery,
  setGhoData,
  control,
  setValue,
  handleSubmit,
  onSubmit,
  onCloseUnsaved,
  onRemove,
  onAddHierarchy,
  hierarchies,
  loadingQuery,
  loading,
  isDirty = false,
  setSaveIntent,
  createWorkspaceError,
  onWorkspaceEdited,
}: GhoFormContentProps) => {
  const [descriptionName, currentDescription] = useWatch({
    control,
    name: ['name', 'description'],
  });
  const router = useRouter();
  const { data: company } = useQueryCompany();
  const hierarchyQuery = useQueryHierarchies();
  const companyId = router.query.companyId as string;
  const preferredWorkspaceId = String(
    router.query.tabWorkspaceId || router.query.workspaceId || '',
  );
  const gseWorkspaceIds = getGseLinkedWorkspaceIds(ghoData, ghoQuery);
  const gseAi = useGseAiRiskAnalysis({ companyId, ghoData, ghoQuery });
  const coverageRows = useMemo(
    () =>
      buildGseCargoTabRows({
        nodes: Object.values(hierarchyQuery.data || {}),
        hierarchies,
        gseWorkspaceIds,
        workspaceNamesById: (company?.workspace || []).reduce(
          (acc, workspace) => {
            acc[workspace.id] = workspace.name;
            return acc;
          },
          {} as Record<string, string>,
        ),
        companyId,
        typeLabels: resolveHierarchyTypeLabelsFromCompany(company),
      }),
    [company, companyId, gseWorkspaceIds, hierarchies, hierarchyQuery.data],
  );
  const workspaceNamesById = (company?.workspace || []).reduce(
    (acc, workspace) => {
      acc[workspace.id] = workspace.name;
      return acc;
    },
    {} as Record<string, string>,
  );
  const title = ghoData.id ? 'Editar GSE' : 'Grupo similar de exposição';
  const gseName = (ghoData.name || ghoQuery?.name || '').trim();
  const headerContextName = ghoData.id && gseName ? gseName : undefined;
  const exitLabel = ghoData.id ? 'Salvar e Sair' : 'Criar';
  const isPage = layout === 'page';
  const isEdit = !!ghoData.id;
  const saveActionColor = getSaveActionColor(isDirty);
  const risksTabDisabled = !isEdit;
  const returnWizardStep = resolveGseWizardStepFromQuery({
    ghoId: ghoData.id,
    queryGhoId: router.query.ghoId,
    queryStep: router.query[GSE_WIZARD_STEP_QUERY_KEY],
  });
  const requestedStep = isPage
    ? resolveGseEntryStep(isEdit, returnWizardStep ?? ghoData.initialWizardStep)
    : GSE_WIZARD_STEP.DATA;
  const canApplyInitialStep = isPage && isEdit;
  const wizardTabsOptions = getGseWizardTabOptions({
    layout,
    isEdit,
  }).map((option) =>
    option.label === GSE_WIZARD_TAB_LABELS.AI_ANALYSIS
      ? {
          ...option,
          icon: (
            <AutoFixHighOutlinedIcon
              sx={{ fontSize: 16, color: 'primary.main' }}
            />
          ),
          iconPosition: 'start' as const,
        }
      : option,
  );

  const wizard = (
    <Wizard
      startIndex={canApplyInitialStep ? requestedStep : GSE_WIZARD_STEP.DATA}
      header={
        <>
          <RiskEditorTabActionsScope
            steps={[GSE_WIZARD_STEP.DATA, GSE_WIZARD_STEP.CARGOS]}
          />
          <ApplyGseWizardStep
            requestedStep={canApplyInitialStep ? requestedStep : undefined}
            enabled={canApplyInitialStep}
          />
          <CharacterizationRecordPages
            kind="gse"
            enabled={isPage && isEdit}
            options={wizardTabsOptions}
            fallback={
              <WizardTabs
                shadow
                {...(isPage && {
                  onChangeTab: (index, cb) =>
                    risksTabDisabled && index >= GSE_WIZARD_STEP.RISKS
                      ? undefined
                      : cb(index),
                })}
                options={wizardTabsOptions}
              />
            }
          />
        </>
      }
    >
      <Box
        sx={{ ...hierarchyEditorFieldsSx, px: isPage ? 0 : 2, pt: 6, pb: 4 }}
      >
        <SFlex gap={8} direction="column">
          <Box>
            <SText fontSize={14} fontWeight={600} sx={{ mb: 2 }}>
              Nome
            </SText>
            <InputForm
              setValue={setValue}
              autoFocus
              defaultValue={ghoData.name}
              minRows={2}
              maxRows={4}
              label=""
              inputProps={{ 'aria-label': 'Nome' }}
              control={control}
              sx={{
                width: '100%',
                '&&&& .MuiOutlinedInput-root': {
                  borderRadius: 0,
                  backgroundColor: 'transparent',
                  boxShadow: 'none',
                  '&:hover, &.Mui-focused': { backgroundColor: 'transparent' },
                },
                '&&&& .MuiOutlinedInput-notchedOutline': {
                  border: 0,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 0,
                },
                '&&&& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline':
                  { borderColor: 'text.secondary' },
                '&&&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
                  { borderBottomWidth: 2, borderColor: 'primary.main' },
                '&&&& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline':
                  { borderColor: 'error.main' },
              }}
              placeholder="nome do GSE..."
              name="name"
              size="small"
            />
          </Box>
          <Box>
            <SFlex align="center" flexWrap="wrap" gap={2} mb={2}>
              <SText fontSize={14} fontWeight={600}>
                Descrição
              </SText>
              {ghoData.id && !loadingQuery && ghoQuery.id === ghoData.id && (
                <HierarchyDescriptionAssistant
                  inline
                  key={JSON.stringify([
                    ghoData.id,
                    gseWorkspaceIds,
                    hierarchies,
                  ])}
                  companyId={companyId}
                  unavailableMessage="Informe o nome e salve as alterações nos estabelecimentos antes de gerar a descrição."
                  input={
                    descriptionName?.trim() &&
                    (!ghoData.workspaceIdsTouched ||
                      JSON.stringify([...ghoData.workspaceIds].sort()) ===
                        JSON.stringify(
                          (ghoQuery.workspaces || [])
                            .map((workspace) => workspace.id)
                            .sort(),
                        ))
                      ? { gseId: ghoData.id, name: descriptionName.trim() }
                      : undefined
                  }
                  description={currentDescription || ''}
                  onApply={(description) =>
                    setValue('description', description, {
                      shouldDirty: true,
                      shouldTouch: true,
                      shouldValidate: true,
                    })
                  }
                />
              )}
            </SFlex>
            <InputForm
              multiline
              defaultValue={ghoData.description || ghoQuery.description}
              minRows={2}
              setValue={setValue}
              maxRows={4}
              textActions
              textActionsContext={`${companyId}:${ghoData.id}`}
              label=""
              inputProps={{ 'aria-label': 'Descrição' }}
              control={control}
              sx={{ width: '100%' }}
              placeholder="descrição do GSE..."
              name="description"
              size="small"
            />
          </Box>
          <EditGhoSelects
            ghoQuery={ghoQuery}
            ghoData={ghoData}
            setGhoData={setGhoData}
            workspaceError={ghoData.id ? undefined : createWorkspaceError}
            onWorkspaceEdited={onWorkspaceEdited}
          />
        </SFlex>
      </Box>

      <Box
        sx={{ ...hierarchyEditorFieldsSx, px: isPage ? 0 : 2, pt: 6, pb: 4 }}
      >
        <HierarchyHomoTable
          inlineTools={isPage && isEdit}
          onAdd={onAddHierarchy}
          loading={loadingQuery || hierarchyQuery.isLoading}
          hierarchies={hierarchies as any}
          coverageRows={coverageRows}
          groupByWorkspace
          preferredWorkspaceId={preferredWorkspaceId || undefined}
          gseWorkspaceIds={gseWorkspaceIds}
          workspaceNamesById={workspaceNamesById}
        />
      </Box>

      {isPage && (
        <Box
          sx={{
            px: 0,
            pb: 0,
            ...(isEdit
              ? {
                  height: 'auto',
                  overflow: 'visible',
                  display: 'flex',
                  flexDirection: 'column',
                }
              : {}),
          }}
        >
          {!isEdit ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 200,
              }}
            >
              <SText variant="body1" textAlign="center">
                Salve o GSE antes de vincular fatores de risco.
              </SText>
            </Box>
          ) : (
            <Box sx={{ minHeight: 0, overflow: 'visible' }}>
              <RiskFactorsAiProvider
                scrollWithPage
                target={{
                  kind: 'gse',
                  companyId,
                  gseId: ghoData.id,
                  ghoData,
                  ghoQuery: ghoQuery as IGho,
                  riskGroupId: gseAi.riskGroupId,
                  analysis: gseAi.analysis,
                }}
                renderGeneral={({ onClose }) => (
                  <GhoAiAnalysisContent
                    companyId={companyId}
                    ghoData={ghoData}
                    ghoQuery={ghoQuery}
                    aiRiskAnalysis={gseAi.analysis}
                    presentation="risksTabDialog"
                    onCloseDialog={onClose}
                  />
                )}
              >
                <EditorProbabilityAiScope
                  kind="GSE"
                  companyId={companyId}
                  ownerId={ghoData.id}
                  riskGroupId={gseAi.riskGroupId || ''}
                >
                  <RiskToolForGse
                    flowWithPage
                    companyId={companyId}
                    ghoId={ghoData.id}
                    ghoName={ghoData.name || ghoQuery.name}
                    gho={ghoQuery?.id ? (ghoQuery as IGho) : null}
                  />
                </EditorProbabilityAiScope>
              </RiskFactorsAiProvider>
            </Box>
          )}
        </Box>
      )}
      {isPage && (
        <GhoAiAnalysisContent
          companyId={companyId}
          ghoData={ghoData}
          ghoQuery={ghoQuery}
          aiRiskAnalysis={gseAi.analysis}
        />
      )}
    </Wizard>
  );

  const pageActions = (
    <SFlex
      align="center"
      gap={3}
      flexWrap="wrap"
      justifyContent="flex-end"
      sx={{
        flexShrink: 0,
        ml: 'auto',
      }}
    >
      {ghoData.id && (
        <RiskEditorRecordAction
          command="delete"
          appearance="glass"
          onClick={onRemove}
        >
          Excluir
        </RiskEditorRecordAction>
      )}
      <RiskEditorRecordAction
        command="cancel"
        appearance="brand-light"
        style={{ minWidth: 100 }}
        id={IdsEnum.CANCEL_BUTTON}
        onClick={onCloseUnsaved}
      >
        Cancelar
      </RiskEditorRecordAction>
      <RiskEditorRecordAction
        command="save"
        pendingChanges={saveActionColor === 'error'}
        type="submit"
        sx={
          saveActionColor === 'error' ? riskEditorSaveActionSx(true) : undefined
        }
        appearance="brand-light"
        style={{ minWidth: 100 }}
        loading={loading}
        disabled={loading}
        onClick={() => {
          setSaveIntent?.('stay');
          setGhoData({ ...ghoData });
        }}
      >
        Salvar
      </RiskEditorRecordAction>
      <RiskEditorRecordAction
        command="exit"
        pendingChanges={saveActionColor === 'error'}
        type="submit"
        sx={
          saveActionColor === 'error'
            ? riskEditorSaveActionSx(true, true)
            : undefined
        }
        appearance="brand-heavy"
        style={{ minWidth: 100 }}
        loading={loading}
        disabled={loading}
        onClick={() => {
          setSaveIntent?.('exit');
          setGhoData({ ...ghoData });
        }}
      >
        {exitLabel}
      </RiskEditorRecordAction>
    </SFlex>
  );

  if (isPage) {
    return (
      <RiskEditorActionsProvider>
        <Box
          component="form"
          onSubmit={(handleSubmit as any)(onSubmit)}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            width: '100%',
          }}
        >
          {!isEdit && (
            <SFlex
              align="flex-start"
              justify="space-between"
              gap={3}
              flexWrap="wrap"
              sx={{ flexShrink: 0, mb: 4 }}
            >
              {!isEdit && (
                <SPageHeader
                  mb={0}
                  title={title}
                  contextName={headerContextName}
                  onBack={onCloseUnsaved}
                />
              )}

              <SToolbarBar sx={{ ml: 'auto' }}>{pageActions}</SToolbarBar>
            </SFlex>
          )}

          {ghoData.id && (
            <>
              <StructuralSourceActions
                compact
                navigation
                companyId={companyId}
                target={{ table: 'HomogeneousGroup', id: ghoData.id }}
                disabled={isDirty || loading}
                onChanged={onCloseUnsaved}
              />
              <RiskEditorPageActions>{pageActions}</RiskEditorPageActions>
            </>
          )}

          <Box
            data-navigation-editor-content="true"
            sx={{
              flex: '0 0 auto',
              minHeight: 0,
              overflow: 'visible',
              pr: 0.5,
            }}
          >
            {wizard}
          </Box>
        </Box>
      </RiskEditorActionsProvider>
    );
  }

  return <Box mt={6}>{wizard}</Box>;
};
