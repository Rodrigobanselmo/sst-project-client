import { useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import DomainOutlined from '@mui/icons-material/DomainOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import PersonOutline from '@mui/icons-material/PersonOutline';
import {
  Alert,
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';
import { EmployeeSelect } from 'components/organisms/tagSelects/EmployeeSelect';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { characterizationDisplayName } from 'core/utils/risk-linkage-guards.util';
import type { IGho } from 'core/interfaces/api/IGho';
import type { IHierarchy } from 'core/interfaces/api/IHierarchy';
import type { IEmployee } from 'core/interfaces/api/IEmployee';
import { useQueryEmployee } from 'core/services/hooks/queries/useQueryEmployee/useQueryEmployee';
import {
  GhoOrHierarchySelect,
  getFilter,
} from '../RiskToolHeader/RiskToolGhoHorizontal';
import {
  ViewsDataEnum,
  viewsDataOptionsConstant,
} from '../../utils/view-data-type.constant';

type Entity = IGho | IHierarchy;
export type EntityCategoryPickerProps = {
  label?: string;
  onClear?: () => void;
  companyId: string;
  active: ViewsDataEnum;
  onChoose: (type: ViewsDataEnum, entity: Entity, applied?: () => void) => void;
  standaloneWorkspaceId?: string;
  onAdd?: (type: ViewsDataEnum) => void;
  /** Compose category commands into the entity view's existing toolbar. */
  renderToolbar?: (commands: ReactNode) => ReactNode;
};

/** Each category owns its search; opening a list never changes the current selection. */
export function EntityCategoryPicker({
  label = 'Adicionar risco por:',
  onClear,
  companyId,
  active,
  onChoose,
  onAdd,
  standaloneWorkspaceId,
  renderToolbar,
}: EntityCategoryPickerProps) {
  const selected = useAppSelector((state) =>
    standaloneWorkspaceId ? null : state.gho.selected,
  );
  const { workspaceId: tabWorkspaceId } = useTabWorkspaceId();
  const workspaceId = standaloneWorkspaceId || tabWorkspaceId;
  const { onStackOpenModal } = useModal();
  const [employee, setEmployee] = useState<IEmployee | null>(null);
  const [employeeSelection, setEmployeeSelection] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const {
    data: employeeDetails,
    isLoading,
    isError,
  } = useQueryEmployee(
    { companyId, id: employee?.id },
    { enabled: !!employee },
  );
  const employeeActive = !!selected && employeeSelection?.id === selected.id;
  const choose = (type: ViewsDataEnum, entity: Entity) =>
    onChoose(type, entity, () => setEmployeeSelection(null));
  const chooseOffice = (office: IHierarchy) => {
    if (!employee) return;
    const name = employee.name;
    onChoose(ViewsDataEnum.HIERARCHY, office, () => {
      setEmployeeSelection({ id: office.id, name });
      setEmployee(null);
    });
  };
  const createOffice = () => {
    if (!employeeDetails?.hierarchyId) return;
    setEmployee(null);
    onStackOpenModal(ModalEnum.AUTOMATE_SUB_OFFICE, {
      companyId,
      hierarchyId: employeeDetails.hierarchyId,
      hierarchy: employeeDetails.hierarchy,
      selectedEmployees: [employeeDetails],
      callback: (office: IHierarchy | null) => {
        if (office)
          onChoose(ViewsDataEnum.HIERARCHY, office, () =>
            setEmployeeSelection({ id: office.id, name: employeeDetails.name }),
          );
      },
    });
  };
  const renderPicker = (type: ViewsDataEnum, change = false) => {
    const label = change ? 'Trocar' : viewsDataOptionsConstant[type].short;
    const pressed =
      type === ViewsDataEnum.EMPLOYEE
        ? employeeActive
        : !employeeActive && active === type;
    const renderButton = ({
      onClick,
    }: {
      onClick: (event: MouseEvent<HTMLDivElement>) => void;
    }) => (
      <SActionButton
        size="small"
        appearance={
          renderToolbar
            ? 'command'
            : pressed && !change
              ? 'brand-light'
              : 'glass'
        }
        startIcon={
          renderToolbar ? (
            type === ViewsDataEnum.GSE ? (
              <GroupsOutlined />
            ) : type === ViewsDataEnum.CHARACTERIZATION ? (
              <DomainOutlined />
            ) : type === ViewsDataEnum.HIERARCHY ? (
              <AccountTreeOutlined />
            ) : (
              <PersonOutline />
            )
          ) : undefined
        }
        endIcon={<KeyboardArrowDownRounded />}
        title={change ? 'Trocar entidade selecionada' : label}
        aria-pressed={!change ? pressed : undefined}
        aria-label={change ? 'Trocar entidade selecionada' : label}
        aria-haspopup="menu"
        onClick={(event) =>
          onClick(event as unknown as MouseEvent<HTMLDivElement>)
        }
      >
        {label}
      </SActionButton>
    );
    if (type === ViewsDataEnum.EMPLOYEE)
      return (
        <EmployeeSelect
          key={type}
          menuProps={{ polishedLayout: true }}
          multiple={false}
          addButton={false}
          preload
          queryEmployee={{ companyId, ...(workspaceId ? { workspaceId } : {}) }}
          handleSelect={(item: IEmployee) => setEmployee(item)}
          renderButton={renderButton}
        />
      );
    return (
      <GhoOrHierarchySelect
        key={type}
        menuProps={{ polishedLayout: true }}
        isHierarchy={type === ViewsDataEnum.HIERARCHY}
        companyId={companyId}
        workspaceId={workspaceId || undefined}
        allFilters
        handleSelect={(entity: Entity) => choose(type, entity)}
        {...(getFilter({ viewDataType: type }) as any)}
        renderButton={renderButton}
        additionalButton={onAdd ? () => onAdd(type) : undefined}
      />
    );
  };
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '100%',
      }}
    >
      {!renderToolbar && (
        <Box
          role="group"
          aria-label="Selecionar entidade"
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <Typography variant="body2" color="text.primary" sx={{ mr: '4px' }}>
            {label}
          </Typography>
          {[
            ViewsDataEnum.GSE,
            ViewsDataEnum.CHARACTERIZATION,
            ViewsDataEnum.HIERARCHY,
            ViewsDataEnum.EMPLOYEE,
          ].map((type) => renderPicker(type))}
        </Box>
      )}
      {selected && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {employeeActive
                ? 'Funcionário selecionado'
                : active === ViewsDataEnum.CHARACTERIZATION
                  ? 'Elemento caracterizado selecionado'
                  : active === ViewsDataEnum.GSE
                    ? 'GSE selecionado'
                    : 'Nível hierárquico selecionado'}
            </Typography>
            <Typography
              component="h2"
              color="text.primary"
              sx={{
                fontWeight: 700,
                fontSize: { xs: '1rem', sm: '1.125rem' },
                lineHeight: 1.4,
                m: 0,
                overflowWrap: 'anywhere',
              }}
            >
              {employeeActive
                ? `${employeeSelection.name} — ${selected.name}`
                : active === ViewsDataEnum.CHARACTERIZATION
                  ? characterizationDisplayName(
                      selected.description,
                      selected.name,
                    )
                  : selected.name}
            </Typography>
          </Box>
          {!renderToolbar &&
            renderPicker(
              employeeActive ? ViewsDataEnum.EMPLOYEE : active,
              true,
            )}
        </Box>
      )}
      {selected && onClear && (
        <Box>
          <SActionButton
            size="small"
            onClick={() => {
              onClear();
              setEmployeeSelection(null);
            }}
          >
            Mostrar todos
          </SActionButton>
        </Box>
      )}
      {renderToolbar?.(
        <Box
          role="group"
          aria-label="Selecionar entidade"
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            gap: 2,
            flexShrink: { xs: 1, md: 0 },
            maxWidth: { xs: '100%', md: 'none' },
          }}
        >
          {[
            ViewsDataEnum.GSE,
            ViewsDataEnum.CHARACTERIZATION,
            ViewsDataEnum.HIERARCHY,
            ViewsDataEnum.EMPLOYEE,
          ].map((type) => renderPicker(type))}
          {selected &&
            renderPicker(
              employeeActive ? ViewsDataEnum.EMPLOYEE : active,
              true,
            )}
        </Box>,
      )}
      <Dialog
        open={!!employee}
        onClose={() => setEmployee(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: '24px' } }}
      >
        <DialogTitle sx={{ color: 'text.primary' }}>
          Riscos de {employee?.name}
        </DialogTitle>
        <DialogContent>
          {isLoading ? (
            <CircularProgress size={24} />
          ) : isError ? (
            <Alert severity="error">
              Não foi possível carregar os vínculos do funcionário. Feche e
              tente novamente.
            </Alert>
          ) : (
            employeeDetails && (
              <>
                <Typography
                  variant="body2"
                  sx={{ mb: '12px', color: 'text.primary' }}
                >
                  Selecione um cargo desenvolvido para trabalhar com os riscos
                  personalizados do funcionário.
                </Typography>
                <Box
                  sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  {(employeeDetails.subOffices || []).map((office) => (
                    <SActionButton
                      key={office.id}
                      appearance="brand-light"
                      onClick={() => chooseOffice(office)}
                    >
                      {office.name}
                    </SActionButton>
                  ))}
                </Box>
                {!employeeDetails.subOffices?.length && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: '12px' }}
                  >
                    Este funcionário ainda não tem cargo desenvolvido vinculado.
                  </Typography>
                )}
                <SActionButton
                  sx={{ mt: '12px' }}
                  disabled={!employeeDetails.hierarchyId}
                  onClick={createOffice}
                >
                  Criar cargo desenvolvido
                </SActionButton>
                <Typography
                  variant="caption"
                  display="block"
                  color="text.secondary"
                  sx={{ mt: '8px' }}
                >
                  A criação será confirmada em uma etapa separada.
                </Typography>
              </>
            )
          )}
        </DialogContent>
        <SModalButtons
          sx={{ px: 8, pb: 8 }}
          buttons={[{ text: 'Fechar', onClick: () => setEmployee(null) }]}
        />
      </Dialog>
    </Box>
  );
}
