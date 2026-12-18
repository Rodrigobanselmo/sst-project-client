import React, { useState } from 'react';

import { Box } from '@mui/material';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { workspaceModalSx } from './workspace-modal.styles';
import SText from 'components/atoms/SText';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { STabs } from 'components/molecules/STabs';
import { useAccess } from 'core/hooks/useAccess';

import { ModalEnum } from 'core/enums/modal.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';

import { ModalWorkspaceStep } from './components/ModalWorkspaceStep';
import { PcmsoAttendanceServicesTable } from 'components/organisms/tables/PcmsoAttendanceServicesTable/PcmsoAttendanceServicesTable';
import { PcmsoExaminingPhysiciansWorkspaceTable } from 'components/organisms/tables/PcmsoExaminingPhysiciansWorkspaceTable/PcmsoExaminingPhysiciansWorkspaceTable';
import { WorkspaceFirstAidSection } from './components/WorkspaceFirstAidSection/WorkspaceFirstAidSection';
import { WorkspaceEmergencyPlanSection } from './components/WorkspaceEmergencyPlanSection/WorkspaceEmergencyPlanSection';
import { ConvertWorkspaceToCompanyModal } from './components/ConvertWorkspaceToCompanyModal/ConvertWorkspaceToCompanyModal';
import { WorkspaceModalKeepTabPanel } from './components/WorkspaceModalKeepTabPanel';
import { useEditWorkspace } from './hooks/useEditWorkspace';
import { useFormState } from 'react-hook-form';
import { StructuralSourceActions } from '@v2/features/sst-operational/StructuralSourceActions';

const WORKSPACE_TABS = [
  { label: 'Dados', type: 'button' as const },
  { label: 'Emergência', type: 'button' as const },
  { label: 'PCMSO', type: 'button' as const },
];

const WorkspaceModalContent = ({
  props,
}: {
  props: ReturnType<typeof useEditWorkspace>;
}) => {
  const { isMaster } = useAccess();
  const { companyId } = useGetCompanyId();
  const [convertOpen, setConvertOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const {
    onSubmit,
    registerModal,
    handleSubmit,
    onCloseUnsaved,
    companyData,
    loading,
    handleDelete,
  } = props;

  const isEditing = !!companyData.id;
  const { isDirty } = useFormState({ control: props.control });

  const buttons = [
    {
      text: companyData.id ? 'Salvar' : 'Criar',
      variant: 'contained',
      type: 'submit',
      onClick: () => {},
    },
  ] as IModalButton[];

  return (
    <>
      <SModal
        {...registerModal(ModalEnum.WORKSPACE_ADD)}
        keepMounted={false}
        onClose={onCloseUnsaved}
      >
        <SModalPaper
          p={8}
          center
          component="form"
          onSubmit={(handleSubmit as any)(onSubmit)}
          sx={{
            ...workspaceModalSx,
            minWidth: `min(${isEditing ? 1080 : 800}px, calc(100vw - 24px))`,
            maxWidth: 'calc(100vw - 24px)',
            width: isEditing ? 1280 : 900,
          }}
        >
          <SModalHeader
            tag="none"
            onClose={onCloseUnsaved}
            title={
              companyData.id
                ? 'Editar estabelecimento (área de trabalho)'
                : 'Adicionar estabelecimento (área de trabalho)'
            }
          />

          {isEditing && companyId && tab === 0 && (
            <StructuralSourceActions
              companyId={companyId}
              target={{ table: 'Workspace', id: companyData.id }}
              disabled={isDirty || loading}
              onChanged={onCloseUnsaved}
            />
          )}

          {isEditing ? (
            <>
              <STabs
                value={tab}
                mt={2}
                mb={4}
                options={WORKSPACE_TABS}
                onChange={(_, value) => setTab(Number(value))}
              />
              <Box
                sx={{
                  maxHeight: '70vh',
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  pr: 2,
                }}
              >
                <WorkspaceModalKeepTabPanel value={tab} index={0}>
                  <ModalWorkspaceStep {...props} />
                </WorkspaceModalKeepTabPanel>
                <WorkspaceModalKeepTabPanel value={tab} index={1}>
                  <WorkspaceFirstAidSection {...props} />
                  <Box sx={{ mt: 8 }}>
                    <SText color="text.secondary" fontSize={13} mb={-4}>
                      Clínicas, hospitais e ambulatórios de referência. São os
                      mesmos dados usados no PCMSO — não há cadastro paralelo.
                    </SText>
                    <PcmsoAttendanceServicesTable
                      workspaceId={companyData.id}
                      companyId={companyId}
                    />
                  </Box>
                  <WorkspaceEmergencyPlanSection
                    workspaceId={companyData.id}
                    companyId={companyId}
                  />
                </WorkspaceModalKeepTabPanel>
                <WorkspaceModalKeepTabPanel value={tab} index={2}>
                  <PcmsoExaminingPhysiciansWorkspaceTable
                    workspaceId={companyData.id}
                    companyId={companyId}
                  />
                </WorkspaceModalKeepTabPanel>
              </Box>
            </>
          ) : (
            <ModalWorkspaceStep {...props} />
          )}

          <SModalButtons
            loading={loading}
            onClose={onCloseUnsaved}
            buttons={[
              ...(companyData.id && isMaster
                ? [
                    {
                      text: 'Converter em empresa',
                      appearance: 'glass' as const,
                      onClick: () => setConvertOpen(true),
                    },
                  ]
                : []),
              ...(companyData.id
                ? [
                    {
                      text: 'Excluir',
                      color: 'error' as const,
                      variant: 'outlined' as const,
                      onClick: handleDelete,
                    },
                  ]
                : []),
              { text: 'Cancelar', onClick: onCloseUnsaved },
              ...buttons,
            ]}
          />
        </SModalPaper>
      </SModal>
      {companyData.id && (
        <ConvertWorkspaceToCompanyModal
          open={convertOpen}
          onClose={() => setConvertOpen(false)}
          onConverted={onCloseUnsaved}
          workspaceId={companyData.id}
          workspaceName={companyData.name}
        />
      )}
    </>
  );
};

export const ModalAddWorkspace = () => {
  const props = useEditWorkspace();
  return (
    <WorkspaceModalContent
      key={props.companyData.id || 'new-workspace'}
      props={props}
    />
  );
};
