import React, { useRef, useState, useEffect } from 'react';
import { useStore } from 'react-redux';
import { Wizard } from 'react-use-wizard';

import CircleIcon from '@mui/icons-material/Circle';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
} from '@mui/material';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import {
  companyDisplayNameKey,
  getCompanyDisplayNamePreference,
  type CompanyDisplayName,
} from '../../utils/company-display-name';
import { SDeleteButton } from 'components/molecules/SDeleteButton/SDeleteButton';
import WizardTabs from 'components/organisms/main/Wizard/components/WizardTabs/WizardTabs';
import { EmployeeSelect } from 'components/organisms/tagSelects/EmployeeSelect';
import { WorkspacesSelect } from 'components/organisms/tagSelects/WorkspacesSelect';
import { useSnackbar } from 'notistack';
import { selectHierarchyTreeSelectItem } from 'store/reducers/hierarchy/hierarchySlice';

import SDeleteIcon from 'assets/icons/SDeleteIcon';

import { QueryEnum } from 'core/enums/query.enums';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { IEmployee } from 'core/interfaces/api/IEmployee';
import {
  IQueryEmployee,
  useQueryEmployees,
} from 'core/services/hooks/queries/useQueryEmployees';
import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';
import { queryClient } from 'core/services/queryClient';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';

import { ModalEnum } from '../../../../../../../core/enums/modal.enums';
import { useAppSelector } from '../../../../../../../core/hooks/useAppSelector';
import { useHierarchyTreeActions } from '../../../../../../../core/hooks/useHierarchyTreeActions';
import { useRegisterModal } from '../../../../../../../core/hooks/useRegisterModal';
import { SButton as V2SButton } from '@v2/components/atoms/SButton/SButton';
import { useMutateEditHierarchy } from '@v2/services/enterprise/hierarchy/edit-hierarchy/hooks/useMutateEditHierarchy';
import {
  SEditor,
  SEditorToolbarOption,
} from '@v2/components/forms/fields/SEditor/SEditor';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import STooltip from '../../../../../../atoms/STooltip';
import SFlex from '../../../../../../atoms/SFlex';
import { SInput } from '../../../../../../atoms/SInput';
import { SSwitch } from '../../../../../../atoms/SSwitch';
import { STagAction } from '../../../../../../atoms/STagAction';
import SText from '../../../../../../atoms/SText';
import SModal, {
  SModalHeader,
  SModalPaper,
  SModalButtons,
} from '../../../../../../molecules/SModal';
import { nodeTypesConstant } from '../../constants/node-type.constant';
import { TreeTypeEnum } from '../../enums/tree-type.enums';
import { usePreventNode } from '../../hooks/usePreventNode';
import { ITreeMap, ITreeSelectedItem } from '../../interfaces';
import { TypeSelect } from '../Selects/TypeSelect';
import { ModalViewExamsData } from './components/ModalViewExamsData/ModalViewExamsData';
import { ModalViewRiskData } from './components/ModalViewRiskData';
import { useModalCard } from './hooks/useModalCard';
import { HierarchyDescriptionAssistant } from './components/HierarchyDescriptionAssistant';
import {
  descriptionSuggestionInput,
  DESCRIPTION_HIERARCHY_TYPES,
} from '@v2/services/enterprise/hierarchy/suggest-description/suggest-description.service';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { PermissionEnum } from 'project/enum/permission.enum';
import { StructuralSourceActions } from '@v2/features/sst-operational/StructuralSourceActions';

export const ModalEditCard = () => {
  const selectedNode = useAppSelector(selectHierarchyTreeSelectItem);
  const { isAuthSuccess } = useAuthShow();
  const [employees, setEmployees] = useState<IEmployee[]>([]);
  const { data: hierarchies } = useQueryHierarchies();

  const isOffice = [TreeTypeEnum.OFFICE, TreeTypeEnum.SUB_OFFICE].includes(
    selectedNode?.type || ('' as any),
  );

  const isSubOffice =
    TreeTypeEnum.SUB_OFFICE == (selectedNode?.type || ('' as any));

  const isNotHierarchy = ![
    TreeTypeEnum.COMPANY,
    TreeTypeEnum.ESTABLISHMENT_GROUP,
    TreeTypeEnum.WORKSPACE,
  ].includes(selectedNode?.type || ('' as any));

  const query = {} as IQueryEmployee;

  if (isOffice && !isSubOffice)
    query.hierarchyId = isOffice
      ? String(selectedNode?.id).split('//')[0] || ''
      : '';

  if (isSubOffice)
    query.hierarchySubOfficeId = isOffice
      ? String(selectedNode?.id).split('//')[0] || ''
      : '';

  const {
    data: selectedEmployees,
    isLoading,
    refetch,
  } = useQueryEmployees(1, query, 1000);

  const { registerModal, getModalData, isOpen } = useRegisterModal();
  const formalDescriptionRef = useRef<HTMLInputElement | HTMLTextAreaElement>(
    null,
  );
  const interviewRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const focusField = getModalData<{ gseFocusField?: string }>(
    ModalEnum.HIERARCHY_TREE_CARD,
  )?.gseFocusField;
  const editorOpen = isOpen(ModalEnum.HIERARCHY_TREE_CARD);
  useEffect(() => {
    if (!editorOpen || !focusField) return;
    const timer = setTimeout(() => {
      const field =
        focusField === 'realDescription'
          ? interviewRef.current
          : formalDescriptionRef.current;
      field?.focus();
      field?.scrollIntoView?.({ block: 'nearest' });
    }, 200);
    return () => clearTimeout(timer);
  }, [editorOpen, focusField, selectedNode?.id]);
  const { onCloseModal } = useModal();
  const { nodePath, setEditNodeSelectedItem } = useModalCard();
  const { editNodes, removeNodes, createEmptyCard } = useHierarchyTreeActions();
  const editHierarchyMutation = useMutateEditHierarchy();
  const { getCompanyId, companyId } = useGetCompanyId();
  const { data: displayCompany } = useQueryCompany();
  const [companyNamePreference, setCompanyNamePreference] =
    useState<CompanyDisplayName>('legal');
  useEffect(() => {
    if (editorOpen && companyId)
      setCompanyNamePreference(getCompanyDisplayNamePreference(companyId));
  }, [editorOpen, companyId]);

  const { preventDelete } = usePreventNode();
  const { enqueueSnackbar } = useSnackbar();
  const { preventUnwantedChanges } = usePreventAction();

  const store = useStore<any>();
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const switchRef = useRef<HTMLInputElement>(null);
  const [workspacesIds, setWorkspaces] = useState<string[]>([]);
  const [showAdvancedConfig, setShowAdvancedConfig] = useState(false);
  const projectsTextRef = useRef('');

  // useControlClick('s', () => {
  //   if (isOpen(ModalEnum.HIERARCHY_TREE_CARD)) onSave();
  // });

  const structuralNameReadOnly = [
    TreeTypeEnum.COMPANY,
    TreeTypeEnum.WORKSPACE,
  ].includes(selectedNode?.type || ('' as any));

  const onSave = () => {
    if (structuralNameReadOnly) return;
    if (selectedNode) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { action, ...newNode } = selectedNode;

      // Get current workspaces from hierarchy if they exist
      const currentHierarchy =
        hierarchies[String(selectedNode.id).split('//')[0]];
      const currentWorkspaces = currentHierarchy?.workspaceIds || [];

      // Use provided workspaces or preserve current ones
      const finalWorkspaces =
        workspacesIds.length > 0 ? workspacesIds : currentWorkspaces;

      // Save metadata if projectsText has content
      if (projectsTextRef.current.trim() && selectedNode.action !== 'add') {
        const companyId = getCompanyId(selectedNode);
        const hierarchyId = String(selectedNode.id).split('//')[0];

        editHierarchyMutation.mutate({
          companyId,
          hierarchyId,
          metadata: {
            additionalData: projectsTextRef.current,
          },
        });
      }

      setEmployees([]);
      setWorkspaces([]);
      queryClient.invalidateQueries([QueryEnum.EMPLOYEES]);
      // Refetch da hierarquia para recalcular contagens agregadas nos ancestrais.
      if (companyId) {
        queryClient.invalidateQueries([QueryEnum.HIERARCHY, companyId]);
      }

      editNodes(
        [
          {
            ...newNode,
          },
        ],
        false,
        {
          isAdd: selectedNode.action === 'add',
          employeesIds: employees.map((e) => e.id),
          callBack: refetch,
          workspacesIds:
            finalWorkspaces.length > 0 ? finalWorkspaces : undefined,
        },
      );
      if (!switchRef.current?.checked)
        onCloseModal(ModalEnum.HIERARCHY_TREE_CARD);
      if (switchRef.current?.checked && newNode.parentId) {
        inputRef.current?.focus();
        createEmptyCard(newNode.parentId, { type: newNode.type });
      }
    }
  };

  const onCloseUnsaved = () => {
    const nodesMap = store.getState().hierarchy.nodes as ITreeMap;
    setEmployees([]);
    setWorkspaces([]);

    const close = () => {
      onCloseModal(ModalEnum.HIERARCHY_TREE_CARD);
      setEditNodeSelectedItem(null);
      if (selectedNode?.action === 'add') {
        removeNodes(selectedNode.id, true);
      }
    };

    const beforeNode = {
      action: selectedNode?.action,
      ...nodesMap[selectedNode?.id || ''],
    };

    if (preventUnwantedChanges(selectedNode, beforeNode, close)) return;
    close();
  };

  const onRemoveNode = () => {
    if (selectedNode?.id) {
      return preventDelete(
        () => {
          onCloseModal(ModalEnum.HIERARCHY_TREE_CARD);
          setWorkspaces([]);
          setEmployees([]);
          removeNodes(selectedNode.id);
          setEditNodeSelectedItem(null);
        },
        <span>
          <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>
            Deletar {selectedNode?.name}
          </p>
          Você tem certeza que deseja remover permanentemente? Remover esse
          item, você também removerá todos os items decendentes dele. <br />
        </span>,
        { inputConfirm: true },
      );
    }
  };

  const preventAddEmployee = () => {
    if (selectedNode?.action === 'add')
      return {
        preventOpen: true,
        onClick: () =>
          enqueueSnackbar('É preciso salvar antes de adicionar um empregado', {
            variant: 'warning',
          }),
      };

    return {};
  };

  const type = selectedNode?.type || TreeTypeEnum.COMPANY;
  const originalHierarchy = selectedNode
    ? hierarchies[String(selectedNode.id).split('//')[0]]
    : undefined;
  const hierarchyDraftChanged =
    !!selectedNode &&
    !!originalHierarchy &&
    ((selectedNode.label || '') !== (originalHierarchy.name || '') ||
      (selectedNode.description || '') !==
        (originalHierarchy.description || '') ||
      (selectedNode.realDescription || '') !==
        (originalHierarchy.realDescription || '') ||
      employees.length > 0 ||
      workspacesIds.length > 0);

  if (!selectedNode) return null;
  const allEmployees = removeDuplicate([...employees, ...selectedEmployees], {
    removeById: 'id',
  });
  const workspace = hierarchies[String(selectedNode.id).split('//')[0]]
    ? removeDuplicate([
        ...hierarchies[String(selectedNode.id).split('//')[0]].workspaceIds,
        ...(workspacesIds || []),
      ])
    : [...(workspacesIds || [])];

  return (
    <SModal
      {...registerModal(ModalEnum.HIERARCHY_TREE_CARD)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      <SModalPaper
        width={['100%', 600, 800, 1000]}
        center
        p={8}
        sx={{
          borderRadius: '24px',
          '& .MuiTextField-root .MuiInputBase-root': { borderRadius: '20px' },
          '& .MuiTextField-root fieldset': { borderRadius: 'inherit' },
        }}
      >
        <SModalHeader
          onClose={onCloseUnsaved}
          // secondIcon={type === TreeTypeEnum.COMPANY ? undefined : SDeleteIcon}
          // secondIconClick={onRemoveNode}
          onDelete={structuralNameReadOnly ? undefined : onRemoveNode}
          title={
            <Box width="100%">
              <SFlex mb={2} align="center">
                {structuralNameReadOnly ? (
                  <SText fontSize={12} color="text.secondary">
                    Consulta
                  </SText>
                ) : (
                  <STagAction
                    action={selectedNode?.action}
                    sx={{ borderRadius: '999px', py: 1, px: 5 }}
                  />
                )}
                <SText>
                  {selectedNode?.action === 'add'
                    ? nodeTypesConstant[type]?.title
                    : nodeTypesConstant[type]?.name}
                </SText>
              </SFlex>
              <SFlex align="center">
                <CircleIcon sx={{ fontSize: '10px', color: 'text.light' }} />
                {nodePath.map((path, index) => (
                  <SFlex align="center" key={`${path}-${index}`}>
                    <SText
                      className="noBreakText"
                      maxWidth={100}
                      color={'text.light'}
                      fontSize="13px"
                    >
                      {path}
                    </SText>
                    {!(index == nodePath.length - 1) && (
                      <NavigateNextIcon
                        sx={{ fontSize: '18px', color: 'text.light' }}
                      />
                    )}
                  </SFlex>
                ))}
              </SFlex>
            </Box>
          }
        />
        {isNotHierarchy && selectedNode.action !== 'add' && companyId && (
          <StructuralSourceActions
            companyId={companyId}
            target={{
              table: 'Hierarchy',
              id: String(selectedNode.id).split('//')[0],
            }}
            disabled={hierarchyDraftChanged}
            onChanged={onCloseUnsaved}
          />
        )}
        <Wizard
          header={
            <WizardTabs
              height={45}
              options={[
                { label: 'Dados Principais', sx: { fontSize: 12 } },
                { label: 'Riscos', sx: { fontSize: 12 } },
                { label: 'Exames', sx: { fontSize: 12 } },
              ]}
            />
          }
        >
          <Box mt={8}>
            {structuralNameReadOnly ? (
              <Box sx={{ mb: 10 }}>
                {type === TreeTypeEnum.COMPANY ? (
                  <FormControl fullWidth>
                    <FormLabel sx={{ color: 'text.secondary', fontSize: 12 }}>
                      Nome exibido no organograma
                    </FormLabel>
                    <RadioGroup
                      value={companyNamePreference}
                      onChange={(_, value) => {
                        const preference = value as CompanyDisplayName;
                        const label =
                          preference === 'fantasy'
                            ? displayCompany.fantasy
                            : displayCompany.name;
                        if (!label || !companyId) return;
                        try {
                          window.localStorage.setItem(
                            companyDisplayNameKey(companyId),
                            preference,
                          );
                        } catch {
                          enqueueSnackbar(
                            'A preferência será aplicada apenas nesta sessão.',
                            { variant: 'warning' },
                          );
                        }
                        setCompanyNamePreference(preference);
                        setEditNodeSelectedItem({ label });
                        editNodes([{ id: selectedNode.id, label }], true);
                      }}
                    >
                      <FormControlLabel
                        value="legal"
                        control={<Radio size="small" />}
                        label={
                          <Box sx={{ py: 2 }}>
                            <SText fontSize={12} color="text.secondary">
                              Razão social
                            </SText>
                            <SText color="text.primary">
                              {displayCompany.name || selectedNode.label}
                            </SText>
                          </Box>
                        }
                      />
                      <FormControlLabel
                        value="fantasy"
                        disabled={!displayCompany.fantasy?.trim()}
                        control={<Radio size="small" />}
                        label={
                          <Box sx={{ py: 2 }}>
                            <SText fontSize={12} color="text.secondary">
                              Nome fantasia
                            </SText>
                            <SText color="text.primary">
                              {displayCompany.fantasy?.trim() ||
                                'Não informado no cadastro'}
                            </SText>
                          </Box>
                        }
                      />
                    </RadioGroup>
                    <SText fontSize={12} color="text.secondary">
                      Preferência de exibição salva neste navegador para esta
                      empresa.
                    </SText>
                  </FormControl>
                ) : (
                  <>
                    <SText fontSize={12} color="text.secondary">
                      Nome
                    </SText>
                    <SText
                      sx={{ mt: 2, overflowWrap: 'anywhere' }}
                      color="text.primary"
                    >
                      {selectedNode.label}
                    </SText>
                  </>
                )}
                <SText fontSize={12} color="text.secondary" sx={{ mt: 4 }}>
                  {type === TreeTypeEnum.COMPANY
                    ? 'Para alterar este nome, acesse o cadastro da empresa.'
                    : 'Para alterar este nome, acesse o cadastro do estabelecimento.'}
                </SText>
              </Box>
            ) : (
              <SInput
                size="small"
                labelPosition="center"
                label={'Nome'}
                inputRef={inputRef}
                autoFocus
                fullWidth
                value={selectedNode?.label}
                onChange={(e) =>
                  setEditNodeSelectedItem({ label: e.target.value })
                }
                sx={{ mb: 10 }}
                placeholder={nodeTypesConstant[type]?.placeholder}
              />
            )}
            {nodeTypesConstant[type]?.placeholderDesc && (
              <>
                {DESCRIPTION_HIERARCHY_TYPES.includes(type as any) &&
                  isAuthSuccess({
                    permissions: [PermissionEnum.EMPLOYEE],
                    cruds: 'u',
                  }) && (
                    <HierarchyDescriptionAssistant
                      key={String(selectedNode.id)}
                      companyId={getCompanyId(selectedNode)}
                      input={descriptionSuggestionInput(
                        selectedNode,
                        workspacesIds.length
                          ? workspacesIds
                          : hierarchies[String(selectedNode.id).split('//')[0]]
                              ?.workspaceIds || [],
                      )}
                      description={selectedNode.description || ''}
                      onApply={(description) =>
                        setEditNodeSelectedItem({ description })
                      }
                    />
                  )}
                <SInput
                  value={selectedNode?.description || ''}
                  inputRef={formalDescriptionRef}
                  textActions
                  textActionsContext={String(selectedNode.id)}
                  label={'Descrição'}
                  onChange={(e) =>
                    setEditNodeSelectedItem({ description: e.target.value })
                  }
                  labelPosition="center"
                  fullWidth
                  size="small"
                  multiline
                  minRows={2}
                  maxRows={6}
                  sx={{ mb: 10 }}
                  placeholder={nodeTypesConstant[type]?.placeholderDesc || ''}
                />
              </>
            )}
            {!isSubOffice && nodeTypesConstant[type]?.placeholderRealDesc && (
              <SInput
                value={selectedNode?.realDescription || ''}
                inputRef={interviewRef}
                onChange={(e) =>
                  setEditNodeSelectedItem({ realDescription: e.target.value })
                }
                multiline
                labelPosition="center"
                textActions
                textActionsContext={String(selectedNode.id)}
                label={'Descrição real (Entrevista)'}
                fullWidth
                size="small"
                minRows={2}
                maxRows={6}
                sx={{ mb: 10 }}
                placeholder={nodeTypesConstant[type]?.placeholderRealDesc || ''}
              />
            )}

            {/* Advanced Configuration Section */}
            {false && (
              <Box
                mt={-6}
                width={'100%'}
                display={'flex'}
                flexDirection="column"
              >
                <V2SButton
                  text="Configuração avançada"
                  variant="text"
                  color="info"
                  size="s"
                  onClick={() => setShowAdvancedConfig(!showAdvancedConfig)}
                  buttonProps={{
                    sx: {
                      mb: 4,
                      ml: 'auto',
                      p: 0,
                      textTransform: 'none',
                      color: 'primary.main',
                    },
                  }}
                />

                {showAdvancedConfig && (
                  <Box sx={{ mb: 10 }}>
                    <Box display="flex" alignItems="center" mb={4}>
                      <SText fontSize={14} color="text.main">
                        Dados adicionais
                      </SText>
                      <STooltip title="Forma de adicionar informações extras no documento gerado que conterem esse cargo. Ele aparece no documento a partir do item 'Informações adicionais oriundas de cargos e setores'">
                        <HelpOutlineIcon
                          sx={{
                            fontSize: 16,
                            color: 'text.secondary',
                            ml: 1,
                            cursor: 'help',
                          }}
                        />
                      </STooltip>
                    </Box>
                    <SEditor
                      toolbarGlass
                      value={projectsTextRef.current}
                      toolbarOptions={[
                        SEditorToolbarOption.HEADING,
                        SEditorToolbarOption.BOLD,
                        SEditorToolbarOption.ITALIC,
                        SEditorToolbarOption.UNDO,
                        SEditorToolbarOption.REDO,
                      ]}
                      onChange={(value) => {
                        projectsTextRef.current = value;
                      }}
                      placeholder="Digite os projetos relacionados..."
                      containerProps={{
                        sx: {
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                        },
                      }}
                      editorContainerProps={{
                        sx: { minHeight: 80 },
                      }}
                    />
                  </Box>
                )}
              </Box>
            )}
          </Box>
          <ModalViewRiskData selectedNode={selectedNode} />
          <ModalViewExamsData selectedNode={selectedNode} />
        </Wizard>
        <SFlex gap={8} mt={10} align="center" flexWrap="wrap">
          <TypeSelect
            sx={{ borderRadius: '999px', px: 6 }}
            large
            node={selectedNode as ITreeSelectedItem}
            parentId={selectedNode?.parentId || 'no-node'}
            add={selectedNode?.action === 'add'}
            handleSelect={(option) =>
              setEditNodeSelectedItem({
                type: option.value as TreeTypeEnum,
              })
            }
          />
          {isOffice && (
            <EmployeeSelect
              sx={{ borderRadius: '999px', px: 6 }}
              multiple={false}
              editOnSelection
              large
              addButton={false}
              filterByHierarchyId={String(selectedNode.id)}
              text={'funcionários'}
              actualHierarchy={selectedNode}
              handleSelect={(_, list) => setEmployees(list)}
              selectedEmployees={allEmployees}
              loading={isLoading}
              searchAllEmployees
              {...preventAddEmployee()}
            />
          )}
          {isNotHierarchy && (
            <WorkspacesSelect
              sx={{ borderRadius: '999px', px: 6 }}
              large
              handleSelect={(item) =>
                Array.isArray(item) && setWorkspaces(item)
              }
              selected={workspace}
            />
          )}
        </SFlex>
        <SModalButtons
          pt={6}
          mt={6}
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            alignItems: 'center',
          }}
          buttons={
            structuralNameReadOnly
              ? [{ text: 'Fechar', onClick: onCloseUnsaved }]
              : [
                  { text: 'Cancelar', onClick: onCloseUnsaved },
                  {
                    text: 'Salvar',
                    onClick: onSave,
                    appearance: 'brand-heavy',
                  },
                ]
          }
        >
          {!structuralNameReadOnly && selectedNode?.action === 'add' && (
            <SSwitch
              inputRef={switchRef}
              label="Criar mais"
              sx={{ mr: 'auto' }}
              color="text.secondary"
            />
          )}
        </SModalButtons>
      </SModalPaper>
    </SModal>
  );
};
