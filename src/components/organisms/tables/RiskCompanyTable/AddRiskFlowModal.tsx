import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import {
  resolveHierarchyTypeLabel,
  HIERARCHY_TYPE_LABEL_KEYS,
} from 'core/constants/maps/hierarchy-type-labels';
import { useRouter } from 'next/router';
import { Checkbox } from '@mui/material';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryGHOAll } from 'core/services/hooks/queries/useQueryGHOAll';
import { useMutUpsertManyRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertManyRiskData';
import { selectableRiskOrigins } from './selectable-risk-origins.util';
import { ApplyResidualOneToAllButton } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/components/ApplyResidualOneToAllButton/ApplyResidualOneToAllButton';
import { useMemo, useState } from 'react';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  MenuItem,
  Radio,
  Step,
  StepButton,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddIcon from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { SScaleFactorPill } from 'components/atoms/SScaleFactorPill';
import { STagRisk } from 'components/atoms/STagRisk';
import { RiskSelectFilterBar } from 'components/organisms/tagSelects/RiskSelect/RiskSelectFilterBar';
import {
  riskFilterMainRow,
  riskFilterErgonomicRow,
} from 'components/organisms/tagSelects/RiskSelect/constants/filters';
import { RiskToolByRiskV2 } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/RiskToolByRiskV2';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-data-type.constant';
import { ViewTypeEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-risk-type.constant';
import { useQueryAllRisk } from 'core/services/hooks/queries/useQueryRiskAll';
import { useQueryRiskGroupData } from 'core/services/hooks/queries/useQueryRiskGroupData';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { riskMatchesActiveFilters } from 'core/utils/risk-chip.util';
import { stringNormalize } from 'core/utils/strings/stringNormalize';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { setRiskAddState } from 'store/reducers/hierarchy/riskAddSlice';
import { setGhoState } from 'store/reducers/hierarchy/ghoSlice';

const targets = [
  {
    value: ViewsDataEnum.GSE,
    label: 'GSE',
    description: 'Grupos similares de exposição',
  },
  {
    value: ViewsDataEnum.HIERARCHY,
    label: 'Hierarquia',
    description: 'Diretorias, setores, subsetores e cargos',
  },
  {
    value: ViewsDataEnum.ENVIRONMENT,
    label: 'Ambiente',
    description: 'Ambientes de trabalho caracterizados',
  },
  {
    value: ViewsDataEnum.CHARACTERIZATION,
    label: 'Posto de trabalho / atividade',
    description: 'Postos, equipamentos e atividades caracterizadas',
  },
];

export function AddRiskFlowModal({
  onClose,
  initialRisk,
  initialGroupId = '',
}: {
  onClose: () => void;
  initialRisk?: IRiskFactors;
  initialGroupId?: string;
}) {
  const [step, setStep] = useState(initialRisk ? 1 : 0);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(100);
  const [filters, setFilters] = useState<string[]>([]);
  const [risk, setRisk] = useState<IRiskFactors | null>(initialRisk || null);
  const [target, setTarget] = useState<ViewsDataEnum | null>(null);
  const [groupId, setGroupId] = useState(initialGroupId);
  const router = useRouter();
  const { data: company } = useQueryCompany();
  const {
    data: ghos,
    isLoading: loadingGhos,
    isError: ghosError,
    refetch: refetchGhos,
  } = useQueryGHOAll();
  const linkRisks = useMutUpsertManyRiskData();
  const [workspaceId, setWorkspaceId] = useState(
    (router.query.tabWorkspaceId || router.query.workspaceId || '') as string,
  );
  const [selectedGseIds, setSelectedGseIds] = useState<string[]>([]);
  const [selectedHierarchyIds, setSelectedHierarchyIds] = useState<string[]>(
    [],
  );
  const [hierarchyLevel, setHierarchyLevel] = useState('');
  const {
    data: hierarchyMap,
    isLoading: loadingHierarchies,
    isError: hierarchiesError,
    refetch: refetchHierarchies,
  } = useQueryHierarchies();
  const isHierarchy = target === ViewsDataEnum.HIERARCHY;
  const requiresOrigins = !!target;
  const originNoun = isHierarchy
    ? 'nível hierárquico'
    : target === ViewsDataEnum.ENVIRONMENT
      ? 'ambiente'
      : target === ViewsDataEnum.CHARACTERIZATION
        ? 'posto, atividade ou equipamento'
        : 'GSE';

  const [gseSearch, setGseSearch] = useState('');
  const workspaces = (company.workspace || []).filter(
    (w) => w.status === 'ACTIVE',
  );
  const eligibleGhos = selectableRiskOrigins(ghos, target, workspaceId);
  const availableGses = selectableRiskOrigins(
    ghos,
    target,
    workspaceId,
    gseSearch,
  );
  const eligibleGseIds = new Set(eligibleGhos.map((g) => g.id));
  const validSelectedGseIds = selectedGseIds.filter((id) =>
    eligibleGseIds.has(id),
  );

  const eligibleHierarchies = Object.values(hierarchyMap).filter(
    (h) =>
      h.status === 'ACTIVE' &&
      !!workspaceId &&
      h.workspaceIds?.includes(workspaceId),
  );
  const availableHierarchies = eligibleHierarchies.filter(
    (h) =>
      (!hierarchyLevel || h.type === hierarchyLevel) &&
      stringNormalize(h.name).includes(stringNormalize(gseSearch)),
  );
  const eligibleHierarchyIds = new Set(eligibleHierarchies.map((h) => h.id));
  const validSelectedHierarchyIds = selectedHierarchyIds.filter((id) =>
    eligibleHierarchyIds.has(id),
  );
  const validOriginIds = isHierarchy
    ? validSelectedHierarchyIds
    : validSelectedGseIds;
  const originLabel = isHierarchy
    ? 'nível(is) hierárquico(s)'
    : target === ViewsDataEnum.ENVIRONMENT
      ? 'ambiente(s)'
      : target === ViewsDataEnum.CHARACTERIZATION
        ? 'elemento(s)'
        : 'GSE(s)';
  const availableOrigins = isHierarchy ? availableHierarchies : availableGses;

  const { data: risks, isLoading, isError, refetch } = useQueryAllRisk();
  const { data: groups } = useQueryRiskGroupData();
  const effectiveGroupId = groupId || (groups.length === 1 ? groups[0].id : '');
  const { onStackOpenModal } = useModal();
  const dispatch = useAppDispatch();
  const filtered = useMemo(
    () =>
      risks
        .filter(
          (r) =>
            !r.representAll &&
            riskMatchesActiveFilters(r, filters) &&
            stringNormalize(`${r.name} ${r.cas || ''}`).includes(
              stringNormalize(search),
            ),
        )
        .sort((a, b) =>
          a.name.trim().localeCompare(b.name.trim(), 'pt-BR', {
            sensitivity: 'base',
            numeric: true,
          }),
        ),
    [risks, filters, search],
  );
  const visible = filtered.slice(0, visibleCount);
  const next = async () => {
    if (step === 0 && risk) setStep(1);
    else if (step === 1 && risk && target && effectiveGroupId) {
      if (requiresOrigins) {
        if (!workspaceId || !validOriginIds.length || linkRisks.isLoading)
          return;
        try {
          await linkRisks.mutateAsync({
            companyId: company.id,
            riskFactorGroupDataId: effectiveGroupId,
            riskIds: [risk.id],
            homogeneousGroupIds: validOriginIds,
            ...(isHierarchy ? { type: HomoTypeEnum.HIERARCHY } : {}),
            workspaceId,
            keepEmpty: true,
          });
          await router.replace(
            {
              pathname: router.pathname,
              query: {
                ...router.query,
                tabWorkspaceId: workspaceId,
                ...(router.query.workspaceId ? { workspaceId } : {}),
              },
            },
            undefined,
            { shallow: true },
          );
        } catch {
          return;
        }
      }
      dispatch(
        setRiskAddState({
          risk,
          risks: [risk],
          viewType: ViewTypeEnum.SIMPLE_BY_RISK,
          viewData: target,
          isEdited: false,
        }),
      );
      dispatch(
        setGhoState({
          selected: null,
          search: '',
          searchRisk: '',
          searchSelect: '',
        }),
      );
      setStep(2);
    }
  };
  const selectedTarget = targets.find((t) => t.value === target);
  return (
    <Dialog
      open
      sx={{ zIndex: 1290 }}
      onClose={linkRisks.isLoading ? undefined : onClose}
      fullWidth
      maxWidth={step === 2 ? false : 'md'}
      PaperProps={{
        sx: {
          ...roundedModalSurfaceSx,
          width: step === 2 ? 'calc(100vw - 48px)' : undefined,
          maxHeight: 'calc(100dvh - 32px)',
        },
      }}
    >
      <DialogTitle
        sx={{
          color: 'text.primary',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        Adicionar risco
        <IconButton
          aria-label="Fechar inclusão de risco"
          disabled={linkRisks.isLoading}
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Box px={8} pb={6}>
        <Stepper
          activeStep={step}
          alternativeLabel
          sx={{
            '& .MuiStepLabel-label, & .MuiStepLabel-label.Mui-disabled': {
              color: 'text.secondary',
            },
            '& .MuiStepLabel-label.Mui-active, & .MuiStepLabel-label.Mui-completed':
              { color: 'text.primary' },
            '& .MuiStepConnector-line': { borderColor: 'divider' },
          }}
        >
          {['Agente', 'Vínculo', 'Caracterização'].map((label, i) => (
            <Step key={label} completed={i < step}>
              <StepButton
                disabled={i > step || linkRisks.isLoading}
                onClick={() => setStep(i)}
              >
                {label}
              </StepButton>
            </Step>
          ))}
        </Stepper>
        {risk && step > 0 && (
          <Box
            component="section"
            aria-label="Agente selecionado"
            mt={6}
            px={6}
            py={5}
            sx={{
              borderLeft: '3px solid',
              borderColor: 'primary.main',
              backgroundColor: 'action.hover',
              borderRadius: '8px',
            }}
          >
            <Typography color="text.secondary" fontSize={12} mb={3}>
              Agente selecionado
            </Typography>
            <Box display="flex" alignItems="center" flexWrap="wrap" gap={4}>
              <STagRisk riskFactor={risk} hideRiskName appearance="glass" />
              <Typography
                component="h2"
                color="text.primary"
                fontSize={18}
                fontWeight={600}
                sx={{ flex: '1 1 260px', overflowWrap: 'anywhere' }}
              >
                {risk.name}
              </Typography>
              <RiskClassificationTags risk={risk} />
              <Box display="flex" alignItems="center" gap={2}>
                <Typography color="text.secondary" fontSize={12}>
                  Severidade
                </Typography>
                <SScaleFactorPill kind="S" value={risk.severity} />
              </Box>
            </Box>
            {step === 2 && (
              <Typography color="text.secondary" fontSize={13} mt={3}>
                Vínculo: {selectedTarget?.label}
                {workspaceId && workspaces.find((w) => w.id === workspaceId)
                  ? ` · Estabelecimento: ${workspaces.find((w) => w.id === workspaceId)?.name}`
                  : ''}
              </Typography>
            )}
          </Box>
        )}
      </Box>
      <DialogContent
        sx={{ pt: 2, px: 8, minHeight: step === 2 ? '60vh' : 320 }}
      >
        {step === 0 && (
          <>
            <SToolbarBar
              mb={6}
              sx={{ width: '100%' }}
              search={
                <TextField
                  autoFocus
                  fullWidth
                  size="small"
                  placeholder="Pesquisar agente por nome ou CAS"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(100);
                  }}
                  inputProps={{ 'aria-label': 'Pesquisar agente' }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                  sx={toolbarSearchFieldSx}
                />
              }
            >
              <SActionButton
                appearance="brand-heavy"
                startIcon={<AddIcon />}
                onClick={() =>
                  onStackOpenModal(ModalEnum.RISK_ADD, { name: search })
                }
              >
                Adicionar
              </SActionButton>
            </SToolbarBar>
            <RiskSelectFilterBar
              polished
              mainRow={riskFilterMainRow}
              ergonomicRow={riskFilterErgonomicRow}
              activeFilters={filters}
              onClickFilter={(f) => {
                setVisibleCount(100);
                setFilters((current) =>
                  current.includes(f)
                    ? current.filter((v) => v !== f)
                    : [...current, f],
                );
              }}
            />
            {isLoading ? (
              <CircularProgress size={24} />
            ) : isError ? (
              <Box>
                <Typography color="text.primary">
                  Não foi possível carregar os agentes.
                </Typography>
                <SActionButton onClick={() => refetch()}>
                  Tentar novamente
                </SActionButton>
              </Box>
            ) : (
              <List
                aria-label="Agentes disponíveis"
                sx={{ mt: 5, maxHeight: '45vh', overflow: 'auto' }}
              >
                {visible.map((r) => (
                  <Box
                    key={r.id}
                    display="flex"
                    alignItems="center"
                    sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
                  >
                    <ListItemButton
                      selected={risk?.id === r.id}
                      onClick={() => setRisk(r)}
                      aria-label={`Selecionar agente ${r.name}`}
                      sx={{ gap: 4, py: 5 }}
                    >
                      <Radio
                        checked={risk?.id === r.id}
                        tabIndex={-1}
                        disableRipple
                        inputProps={{ 'aria-label': r.name }}
                      />
                      <STagRisk
                        riskFactor={r}
                        hideRiskName
                        appearance="glass"
                      />
                      <Typography
                        color="text.primary"
                        fontSize={14}
                        sx={{ flex: 1 }}
                      >
                        {r.name}
                      </Typography>
                      <SScaleFactorPill kind="S" value={r.severity} />
                    </ListItemButton>
                    <IconButton
                      aria-label={`Editar agente ${r.name}`}
                      onClick={() =>
                        onStackOpenModal(ModalEnum.RISK_ADD, {
                          ...r,
                          propagation: r.propagation?.join(', '),
                        })
                      }
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
                {filtered.length > visible.length && (
                  <SActionButton
                    appearance="command"
                    onClick={() => setVisibleCount((current) => current + 100)}
                  >
                    Mostrar mais agentes ({visible.length} de {filtered.length})
                  </SActionButton>
                )}
                {!visible.length && (
                  <Typography color="text.secondary" py={6}>
                    Nenhum agente encontrado.
                  </Typography>
                )}
              </List>
            )}
          </>
        )}
        {step === 1 && (
          <>
            <Typography
              color="text.primary"
              component="h2"
              fontSize={16}
              fontWeight={600}
              mb={6}
            >
              A que você deseja vincular o risco?
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              label="Sistema de Gestão SST"
              value={effectiveGroupId}
              onChange={(e) => setGroupId(e.target.value)}
              sx={{ mb: 8 }}
            >
              {groups.map((g) => (
                <MenuItem key={g.id} value={g.id}>
                  {g.name}
                </MenuItem>
              ))}
            </TextField>
            <Box
              display="grid"
              gap={4}
              sx={{ gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}
            >
              {targets.map((t) => (
                <ListItemButton
                  key={t.value}
                  selected={target === t.value}
                  onClick={() => {
                    setTarget(t.value);
                    setSelectedGseIds([]);
                    setSelectedHierarchyIds([]);
                    setGseSearch('');
                  }}
                  sx={{
                    border: '1px solid',
                    borderColor:
                      target === t.value ? 'primary.main' : 'divider',
                    borderRadius: '12px',
                    gap: 4,
                    py: 6,
                  }}
                >
                  <Radio
                    checked={target === t.value}
                    tabIndex={-1}
                    inputProps={{ 'aria-label': t.label }}
                  />
                  <Box>
                    <Typography
                      color="text.primary"
                      fontSize={14}
                      fontWeight={600}
                    >
                      {t.label}
                    </Typography>
                    <Typography fontSize={12} color="text.secondary">
                      {t.description}
                    </Typography>
                  </Box>
                </ListItemButton>
              ))}
            </Box>
            {requiresOrigins && (
              <Box mt={8}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Estabelecimento"
                  value={workspaceId}
                  onChange={(e) => {
                    setWorkspaceId(e.target.value);
                    setSelectedGseIds([]);
                    setSelectedHierarchyIds([]);
                  }}
                >
                  <MenuItem value="">Selecione o estabelecimento</MenuItem>
                  {workspaces.map((w) => (
                    <MenuItem key={w.id} value={w.id}>
                      {w.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  size="small"
                  label={`Pesquisar ${originNoun}`}
                  value={gseSearch}
                  onChange={(e) => setGseSearch(e.target.value)}
                  sx={{ mt: 6 }}
                />
                {isHierarchy && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Nível hierárquico"
                    value={hierarchyLevel}
                    onChange={(e) => setHierarchyLevel(e.target.value)}
                    sx={{ mt: 6 }}
                  >
                    <MenuItem value="">Todos os níveis</MenuItem>
                    {HIERARCHY_TYPE_LABEL_KEYS.map((level) => (
                      <MenuItem key={level} value={level}>
                        {resolveHierarchyTypeLabel(
                          level,
                          company.metadata?.hierarchyTypeLabels,
                        )}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
                {(isHierarchy ? loadingHierarchies : loadingGhos) ? (
                  <CircularProgress size={24} />
                ) : (isHierarchy ? hierarchiesError : ghosError) ? (
                  <SActionButton
                    onClick={() =>
                      isHierarchy ? refetchHierarchies() : refetchGhos()
                    }
                  >
                    Tentar carregar origens novamente
                  </SActionButton>
                ) : (
                  <List
                    aria-label={`${originLabel} disponíveis para vínculo`}
                    sx={{ maxHeight: 260, overflow: 'auto', mt: 4 }}
                  >
                    {availableOrigins.map((g) => (
                      <ListItemButton
                        key={g.id}
                        disabled={!workspaceId || linkRisks.isLoading}
                        onClick={() =>
                          (isHierarchy
                            ? setSelectedHierarchyIds
                            : setSelectedGseIds)((ids) =>
                            ids.includes(g.id)
                              ? ids.filter((id) => id !== g.id)
                              : [...ids, g.id],
                          )
                        }
                        sx={{ gap: 4 }}
                      >
                        <Checkbox
                          checked={(isHierarchy
                            ? selectedHierarchyIds
                            : selectedGseIds
                          ).includes(g.id)}
                          tabIndex={-1}
                          inputProps={{ 'aria-label': `Vincular ${g.name}` }}
                        />
                        <Box>
                          <Typography color="text.primary" fontSize={14}>
                            {g.name}
                          </Typography>
                          <Typography color="text.secondary" fontSize={12}>
                            {isHierarchy
                              ? `${resolveHierarchyTypeLabel(g.type, company.metadata?.hierarchyTypeLabels)}${hierarchyMap[g.id]?.parentId ? ` · ${hierarchyMap[hierarchyMap[g.id].parentId!]?.name || ''}` : ''}`
                              : (g.workspaceIds || [])
                                  .map(
                                    (id) =>
                                      workspaces.find((w) => w.id === id)?.name,
                                  )
                                  .filter(Boolean)
                                  .join(' · ') || 'Disponível na empresa'}
                          </Typography>
                        </Box>
                      </ListItemButton>
                    ))}
                    {!availableOrigins.length && (
                      <Typography color="text.secondary" py={4}>
                        {`Nenhum ${originNoun} disponível para este filtro.`}
                      </Typography>
                    )}
                  </List>
                )}
                <Typography color="text.secondary" fontSize={12} mt={4}>
                  {validOriginIds.length} {originLabel} selecionado(s). O
                  vínculo será criado ao clicar em Vincular e continuar.
                </Typography>
              </Box>
            )}
            <Typography color="text.secondary" fontSize={12} mt={6}>
              Na próxima etapa, preencha a caracterização do risco nos registros
              selecionados.
            </Typography>
          </>
        )}
        {step === 2 && risk && target && effectiveGroupId && (
          <Box
            sx={{ '& [data-risktool-wide="0"]': { m: 0, p: 0, width: '100%' } }}
          >
            <RiskToolByRiskV2
              key={`${risk.id}:${target}:${effectiveGroupId}`}
              risk={risk}
              riskGroupId={effectiveGroupId}
              viewData={target}
              topButtons={null}
              extraActions={
                <ApplyResidualOneToAllButton
                  command
                  riskGroupId={effectiveGroupId}
                  viewType={ViewTypeEnum.SIMPLE_BY_RISK}
                />
              }
            />
          </Box>
        )}
      </DialogContent>
      <Box px={8} pb={8}>
        <SModalButtons
          mt={4}
          buttons={[
            {
              text: step ? 'Voltar' : 'Fechar',
              disabled: linkRisks.isLoading,
              onClick: step ? () => setStep(step - 1) : onClose,
            },
            ...(step < 2
              ? [
                  {
                    text:
                      step === 1 && requiresOrigins
                        ? 'Vincular e continuar'
                        : 'Continuar',
                    loading: linkRisks.isLoading,
                    disabled:
                      step === 0
                        ? !risk
                        : !target ||
                          !effectiveGroupId ||
                          linkRisks.isLoading ||
                          (requiresOrigins &&
                            (!workspaceId || !validOriginIds.length)),
                    onClick: next,
                  },
                ]
              : [{ text: 'Fechar', onClick: onClose }]),
          ]}
        />
      </Box>
    </Dialog>
  );
}
import { RiskClassificationTags } from 'components/atoms/RiskClassificationTags';
