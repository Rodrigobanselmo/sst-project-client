import { useDocumentModelAvailability } from 'core/hooks/useDocumentModelAvailability';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import {
  getPgrCompositionCheckboxes,
  PgrCompositionPart,
} from 'components/organisms/modals/ModalViewDocDownloads/helpers/pgr-download-composition.util';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { PgrSimulationModal, PgrSimulationData } from './PgrSimulationModal';
import PreviewOutlined from '@mui/icons-material/PreviewOutlined';
import { ModalEditDocumentModelData } from 'components/organisms/modals/ModalEditDocumentModel/ModalEditDocumentModel';
import { useAccess } from 'core/hooks/useAccess';
import { PermissionEnum } from 'project/enum/permission.enum';
import { resolveModelScope } from 'core/constants/company-models-navigation.constants';
import EditOutlined from '@mui/icons-material/EditOutlined';
import {
  getCompanyModelPath,
  getCompanyPgrBuilderPath,
} from 'core/constants/company-models-navigation.constants';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import {
  Box,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  Radio,
  RadioGroup,
  Menu,
  MenuItem,
  Popover,
  TextField,
} from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import SSaveIcon from 'assets/icons/SSaveIcon';
import STooltip from 'components/atoms/STooltip';
import { SiMicrosoftword } from 'react-icons/si';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import SText from 'components/atoms/SText';
import { SContainer } from 'components/atoms/SContainer';
import SModal, {
  SModalHeader,
  SModalPaper,
  SModalButtons,
} from 'components/molecules/SModal';
import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { modelFile, ModelFileError } from './modelFile';
import { api } from 'core/services/apiClient';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { useSnackbar } from 'notistack';
import {
  initialPgrModelChoices,
  PgrModelChoices,
  PgrModelPreview,
  decodeModelDocx,
} from './pgr-model-builder.types';
import { PgrWordPreview } from './PgrWordPreview';
function PreviewProgress({ label }: { label: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <>{label} · {seconds} s</>;
}

export function PgrModelBuilderPage() {
  const router = useRouter();
  const { isMaster, isValidPermissions } = useAccess();
  const modelScope = resolveModelScope(router.query.modelScope);
  const canEditModel =
    modelScope === 'system'
      ? isMaster
      : isValidPermissions([PermissionEnum.DOCUMENT_MODEL]);
  const companyId =
    typeof router.query.companyId === 'string' ? router.query.companyId : '';
  const workspaceId =
    typeof router.query.tabWorkspaceId === 'string'
      ? router.query.tabWorkspaceId
      : undefined;
  const { onStackOpenModal } = useModal();
  const { data: company } = useQueryCompany(companyId);
  const [toolsAnchor, setToolsAnchor] = useState<HTMLButtonElement | null>(
    null,
  );
  useEffect(() => {
    if (!router.isReady || workspaceId || !company?.workspace?.length) return;
    const available = company.workspace.filter(
      (item) => item.status === 'ACTIVE',
    );
    const selected = available.find((item) => item.isOwner) || available[0];
    if (selected)
      void router.replace(
        {
          pathname: router.pathname,
          query: { ...router.query, tabWorkspaceId: selected.id },
        },
        undefined,
        { shallow: true },
      );
  }, [router, company, workspaceId]);
  const navigationRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [workspaceTop, setWorkspaceTop] = useState(165);
  useEffect(() => {
    const measure = () => {
      if (workspaceRef.current)
        setWorkspaceTop(
          Math.round(workspaceRef.current.getBoundingClientRect().top),
        );
    };
    const observer = new ResizeObserver(measure);
    if (navigationRef.current) observer.observe(navigationRef.current);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);
  const [choices, setChoices] = useState<PgrModelChoices>(
    initialPgrModelChoices,
  );
  const [contentAnchor, setContentAnchor] = useState<HTMLButtonElement | null>(
    null,
  );
  const contextKey = `${companyId}:${workspaceId || ''}`;
  const [initializedContext, setInitializedContext] = useState('');
  const defaults = useQuery(
    ['pgr-model-builder-defaults', companyId, workspaceId],
    async () =>
      (
        await api.get<PgrModelChoices>(
          `/pgr-model-builder/${companyId}/defaults`,
          {
            params: { workspaceId },
          },
        )
      ).data,
    { enabled: !!companyId, refetchOnWindowFocus: false, retry: false },
  );
  useEffect(() => {
    if (!defaults.data || initializedContext === contextKey) return;
    setChoices(defaults.data);
    setInitializedContext(contextKey);
  }, [contextKey, defaults.data, initializedContext]);
  const defaultsReady = initializedContext === contextKey && !!defaults.data;
  const [debounced, setDebounced] = useState(choices);
  const [saveOpen, setSaveOpen] = useState(false);
  const [name, setName] = useState('');
  const [scope, setScope] = useState('company');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(choices), 400);
    return () => clearTimeout(timer);
  }, [choices]);
  const catalog = useQuery(
    ['pgr-model-builder-catalog', companyId],
    async () =>
      (
        await api.get<IDocumentModel[]>(
          `/pgr-model-builder/${companyId}/catalog`,
        )
      ).data,
    { enabled: !!companyId, staleTime: 0, refetchOnWindowFocus: false },
  );
  const selectedModelId =
    typeof router.query.modelId === 'string' ? router.query.modelId : '';
  const savedModels = useQuery(
    ['pgr-saved-models', companyId, workspaceId, modelScope],
    async () =>
      (
        await api.get<
          {
            id: number;
            type: DocumentTypeEnum;
            name: string;
            updatedAt: string;
            classifications?: IDocumentModel['classifications'];
            contentMetadata?: IDocumentModel['contentMetadata'];
            companyId?: string;
            simulationRequirements?: {
              requiresApplication: boolean;
              method: 'COPSOQ_III' | 'OTHER' | null;
            };
          }[]
        >(`/pgr-model-builder/${companyId}/saved-models`, {
          params: { workspaceId, modelScope },
        })
      ).data,
    {
      enabled:
        !!companyId && defaultsReady && (modelScope !== 'system' || isMaster),
      refetchOnWindowFocus: false,
      retry: false,
    },
  );
  const selectedModel = savedModels.data?.find(
    (item) => String(item.id) === selectedModelId,
  );
  const selectedType = selectedModel?.type || DocumentTypeEnum.PGR;
  const isPgrModel = selectedType === DocumentTypeEnum.PGR;
  const availability = useDocumentModelAvailability(companyId, workspaceId);
  const blockedReason = selectedModelId
    ? selectedModel
      ? availability.getDisabledReason({ ...selectedModel, type: selectedType })
      : savedModels.isError ? 'Não foi possível verificar este modelo. Tente novamente.' : savedModels.isLoading ? 'Consultando a disponibilidade do modelo…' : 'Modelo indisponível neste estabelecimento.'
    : undefined;
  const [simulationOpen, setSimulationOpen] = useState(false);
  const [simulation, setSimulation] = useState<{
    key: string;
    input: PgrSimulationData;
    preview: PgrModelPreview;
  }>();
  const simulationKey = JSON.stringify([
    companyId,
    workspaceId,
    modelScope,
    selectedModelId,
    selectedModel?.updatedAt,
  ]);
  const currentSimulation =
    simulation?.key === simulationKey ? simulation : undefined;
  const recommendedParts: PgrCompositionPart[] = isPgrModel ? ['mainDocument', 'inventoryByGse', 'actionPlanDetailed'] : ['mainDocument'];
  const [composition, setComposition] = useState<{
    key: string;
    parts: PgrCompositionPart[];
  }>();
  const parts =
    composition?.key === simulationKey ? composition.parts : recommendedParts;
  const [partsDraft, setPartsDraft] = useState<PgrCompositionPart[]>([]);
  const [partsOpen, setPartsOpen] = useState(false);
  const [applyingParts, setApplyingParts] = useState(false);
  const [partsError, setPartsError] = useState('');
  const supported = !!selectedModelId || !!catalog.data?.length;
  const settled = JSON.stringify(choices) === JSON.stringify(debounced);
  const [progress, setProgress] = useState('Preparando o modelo…');
  const [downloading, setDownloading] = useState(false);
  async function loadFile(body: object): Promise<PgrModelPreview> {
    const path = `/pgr-model-builder/${companyId}/saved-models/${selectedModelId}/file/`;
    const { file, digest, previewNotices } = await modelFile(path + 'pdf', body, setProgress);
    return { digest, previewNotices, pdfFile: file, wordRequest: { url: path + 'word', body },
      pdfBase64: '', docxBase64: '', sourceId: Number(selectedModelId), sourceName: selectedModel?.name || '', choices: debounced };
  }
  const preview = useQuery(
    [
      'pgr-model-builder-preview',
      modelScope,
      companyId,
      workspaceId,
      selectedModelId,
      selectedModel?.updatedAt,
      debounced,
      parts,
    ],
    async () =>
      selectedModelId && workspaceId
        ? loadFile({ workspaceId, modelScope, parts })
        : selectedModelId
        ? (
            await api.get<PgrModelPreview>(
              `/pgr-model-builder/${companyId}/saved-models/${selectedModelId}/preview`,
              {
                params: { workspaceId, modelScope, parts: parts.join(',') },
                timeout: 120000,
              },
            )
          ).data
        : (
            await api.post<PgrModelPreview>(
              `/pgr-model-builder/${companyId}/preview`,
              { choices: debounced, ...(workspaceId ? { workspaceId } : {}) },
              { timeout: 120000 },
            )
          ).data,
    {
      enabled:
        !blockedReason &&
        !currentSimulation &&
        !!companyId &&
        !!supported &&
        settled &&
        defaultsReady &&
        (modelScope !== 'system' || isMaster),
      staleTime: 300000,
      retry: false,
      refetchOnWindowFocus: false,
    },
  );
  const displayedPreview = currentSimulation?.preview || preview.data;
  const ready =
    !blockedReason &&
    defaultsReady &&
    supported &&
    settled &&
    !!displayedPreview &&
    (!!currentSimulation || (!preview.isFetching && !preview.isError));
  const choose = <K extends keyof PgrModelChoices>(
    key: K,
    title: string,
    options: { value: PgrModelChoices[K]; label: string }[],
    help?: string,
  ) => (
    <Box
      component="section"
      sx={{ pb: 4, borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
        <SText fontSize={13} color="text.primary" fontWeight={400}>
          {title}
        </SText>
        {help && (
          <STooltip title={help}>
            <SActionButton
              aria-label={`Ajuda: ${title}`}
              sx={{ minWidth: 24, width: 24, height: 24, p: 0 }}
            >
              <InfoOutlined sx={{ fontSize: 16 }} />
            </SActionButton>
          </STooltip>
        )}
      </Box>
      <RadioGroup
        row
        name={`pgr-model-${key}`}
        aria-label={title}
        value={String(choices[key])}
        onChange={(_, value) => {
          const option = options.find((item) => String(item.value) === value);
          if (option) setChoices((old) => ({ ...old, [key]: option.value }));
        }}
        sx={{ columnGap: 6, rowGap: 0 }}
      >
        {options.map((option) => (
          <FormControlLabel
            key={String(option.value)}
            value={String(option.value)}
            disabled={!defaultsReady || catalog.isLoading || catalog.isError}
            control={
              <Radio
                size="small"
                sx={{ p: 2, '& .MuiSvgIcon-root': { fontSize: 18 } }}
              />
            }
            label={option.label}
            sx={{
              m: 0,
              minHeight: 28,
              '& .MuiFormControlLabel-label': {
                color: 'text.primary',
                fontSize: 13,
                lineHeight: 1.4,
              },
            }}
          />
        ))}
      </RadioGroup>
    </Box>
  );

  async function save() {
    if (!ready || !preview.data || !name.trim()) {
      setError('Informe o nome do seu modelo.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const result = await api.post(`/pgr-model-builder/${companyId}/models`, {
        name: name.trim(),
        choices,
        expectedDigest: preview.data.digest,
        ...(scope === 'workspace' ? { workspaceId } : {}),
      });
      enqueueSnackbar(`Modelo “${result.data.name}” salvo para esta empresa.`, {
        variant: 'success',
      });
      setSaveOpen(false);
      await router.push(
        `${getCompanyModelPath(companyId, result.data.id)}${workspaceId ? `?tabWorkspaceId=${encodeURIComponent(workspaceId)}` : ''}`,
      );
    } catch (failure) {
      const message = (
        failure as { response?: { data?: { message?: string | string[] } } }
      ).response?.data?.message;
      setError(
        Array.isArray(message)
          ? message.join(' ')
          : message || 'Não foi possível salvar o modelo.',
      );
    } finally {
      setSaving(false);
    }
  }
  async function download() {
    if (!ready || !displayedPreview) return;
    setDownloading(true);
    try {
    const request = displayedPreview.wordRequest;
    const source = request ? (await modelFile(request.url, request.body)).file : decodeModelDocx(displayedPreview);
    const blob = new Blob([source], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `modelo-${selectedType.toLowerCase()}.docx`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      enqueueSnackbar(e instanceof ModelFileError ? e.message : 'Falha ao baixar o Word.', { variant: 'error' });
    } finally { setDownloading(false); }
  }
  if (modelScope === 'system' && !isMaster)
    return (
      <SContainer>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        <SText>Acesso exclusivo de MASTER.</SText>
      </SContainer>
    );
  return (
    <SContainer>
      <Box sx={{ pb: 12, '--pgr-workspace-top': `${workspaceTop}px` }}>
        <Box ref={navigationRef}>
          <CompanyWorkspaceContextualNavBar companyId={companyId} />
          <ModalEditDocumentModelData />
        </Box>
        <Box
          ref={workspaceRef}
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0,1fr)',
              lg: selectedModelId
                ? 'minmax(0, 1fr) 320px'
                : 'minmax(240px, 1fr) minmax(0, min(calc((100dvh - var(--pgr-workspace-top, 165px) - 52px) * 0.7071), calc(100vw - 660px))) minmax(240px, 1fr)',
            },
            gridTemplateAreas: {
              xs: '"actions" "choices" "preview"',
              lg: selectedModelId
                ? '"actions actions" "preview ."'
                : '"actions actions actions" "choices preview ."',
            },
            gap: { xs: 8, lg: 12 },
            alignItems: 'start',
          }}
        >
          <Box
            sx={{
              gridArea: 'choices',
              minWidth: 0,
              display: selectedModelId ? 'none' : undefined,
            }}
          >
            {!selectedModelId && (
              <SActionButton
                appearance="command"
                startIcon={<TuneOutlined />}
                aria-haspopup="dialog"
                aria-expanded={!!contentAnchor}
                aria-controls={contentAnchor ? 'pgr-model-content' : undefined}
                onClick={(event) => setContentAnchor(event.currentTarget)}
              >
                Conteúdo do modelo
              </SActionButton>
            )}
            <Popover
              id="pgr-model-content"
              open={!!contentAnchor}
              anchorEl={contentAnchor}
              onClose={() => setContentAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              PaperProps={{
                role: 'dialog',
                'aria-label': 'Conteúdo do modelo',
                sx: {
                  p: 8,
                  width: 360,
                  maxWidth: 'calc(100vw - 24px)',
                  maxHeight: '70dvh',
                  overflowY: 'auto',
                  borderRadius: '20px',
                },
              }}
            >
              <Box sx={{ display: 'grid', gap: 4 }}>
                <SText fontSize={16} color="text.primary">
                  Conteúdo do modelo
                </SText>
                {defaults.isError && (
                  <SText color="error.main">
                    Não foi possível consultar as configurações.{' '}
                    <SActionButton onClick={() => defaults.refetch()}>
                      Tentar novamente
                    </SActionButton>
                  </SText>
                )}
                {!defaultsReady && !defaults.isError && (
                  <SText>Consultando configurações…</SText>
                )}
                {choose(
                  'edition',
                  'Conteúdo',
                  [
                    { value: 'ESSENTIAL', label: 'Essencial' },
                    { value: 'COMPLETE', label: 'Completo + GRO' },
                  ],
                  'Escolha o documento base sucinto ou as diretrizes completas de gestão.',
                )}
                {choose('establishment', 'Local de atuação', [
                  { value: 'OWN', label: 'Próprio' },
                  { value: 'THIRD_PARTY', label: 'Terceiros' },
                ])}
                {choose('visit', 'Levantamento', [
                  { value: 'FIELD_VISIT', label: 'Visita de campo' },
                  { value: 'SUPPLIED_DATA', label: 'Dados fornecidos' },
                ])}
                {choose(
                  'psychosocial',
                  'Riscos psicossociais',
                  [
                    { value: false, label: 'Sem FRPS' },
                    { value: true, label: 'Com FRPS' },
                  ],
                  'Você está criando um modelo. O formulário aplicado será escolhido somente ao emitir o documento.',
                )}
                {choices.psychosocial &&
                  choose('method', 'Método psicossocial', [
                    { value: 'COPSOQ_III', label: 'COPSOQ III' },
                    { value: 'OTHER', label: 'Outros métodos' },
                  ])}
                {choose('matrix', 'Matriz de risco', [
                  { value: 'STANDARD', label: 'Padrão' },
                  { value: 'CUSTOM', label: 'Customizada' },
                ])}
                {choose('nr18', 'Tipo de PGR', [
                  { value: false, label: 'PGR geral' },
                  { value: true, label: 'Obras (NR18)' },
                ])}
                <SText fontSize={12} color="text.secondary">
                  Combine as opções conforme o documento desejado.
                </SText>
              </Box>
            </Popover>
          </Box>
          <Box sx={{ minWidth: 0, gridArea: 'preview' }}>
            {blockedReason ? (
              <Box role="alert" sx={{ p: 10, minHeight: 160 }}>
                <SText>{blockedReason}</SText>
              </Box>
            ) : catalog.isError ? (
              <>
                <SText color="error.main">
                  Não foi possível carregar os conteúdos.
                </SText>
                <SActionButton onClick={() => catalog.refetch()}>
                  Tentar novamente
                </SActionButton>
              </>
            ) : !supported && !catalog.isLoading ? (
              <SText>
                Não há componentes técnicos disponíveis no catálogo.
              </SText>
            ) : !ready ? (
              <Box
                role="status"
                sx={{
                  minHeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                {!preview.isError && <CircularProgress size={24} />}
                <SText>
                  {preview.isError
                    ? preview.error instanceof ModelFileError ? preview.error.message : ((preview.error as { response?: { data?: { code?: string; message?: string } } })?.response?.data?.code === 'DOCUMENT_APPLICATION_NOT_READY'
                        ? (preview.error as { response: { data: { message: string } } }).response.data.message
                        : 'Não foi possível preparar a prévia do documento. Tente novamente.')
                    : selectedModelId && workspaceId ? <PreviewProgress label={progress} /> : 'Montando as páginas do modelo…'}
                </SText>
                {preview.isError && (
                  <SActionButton onClick={() => preview.refetch()}>
                    Tentar novamente
                  </SActionButton>
                )}
              </Box>
            ) : (
              displayedPreview && (
                <>
                  <PgrWordPreview preview={displayedPreview} label={selectedModel?.name || "modelo PGR"} />
                </>
              )
            )}
          </Box>
          <Box
            aria-label="Ações da prévia"
            sx={{ gridArea: 'actions', minWidth: 0 }}
          >
            <SToolbarBar sx={{ width: '100%' }}>
              <SActionButton
                appearance="command"
                startIcon={<AddOutlined />}
                onClick={() => isPgrModel
                  ? router.push(`${getCompanyPgrBuilderPath(companyId)}${workspaceId ? `?tabWorkspaceId=${encodeURIComponent(workspaceId)}` : ''}`)
                  : onStackOpenModal(ModalEnum.DOCUMENT_MODEL_EDIT_DATA, { companyId, type: selectedType })
                }
              >
                Criar modelo
              </SActionButton>
              <SActionButton
                appearance="command"
                startIcon={<BuildOutlined />}
                aria-haspopup="menu"
                aria-expanded={!!toolsAnchor}
                aria-controls={toolsAnchor ? 'pgr-model-tools' : undefined}
                onClick={(event) => setToolsAnchor(event.currentTarget)}
              >
                Ferramentas
              </SActionButton>
              <Menu
                id="pgr-model-tools"
                anchorEl={toolsAnchor}
                open={!!toolsAnchor}
                onClose={() => setToolsAnchor(null)}
              >
                <MenuItem
                  disabled={!selectedModelId || !ready || !isPgrModel}
                  onClick={() => {
                    setToolsAnchor(null);
                    setPartsDraft([...parts]);
                    setPartsError('');
                    setPartsOpen(true);
                  }}
                >
                  Escolher partes do documento
                </MenuItem>
                <MenuItem
                  disabled={!company?.id}
                  onClick={() => {
                    setToolsAnchor(null);
                    onStackOpenModal(ModalEnum.COMPANY_EDIT, {
                      ...company,
                      isSavedCreation: false,
                      initialNavigation: { tab: 5 },
                    });
                  }}
                >
                  Configurar capa
                </MenuItem>
              </Menu>
              {selectedModel && (
                <SActionButton
                  appearance="command"
                  startIcon={<EditOutlined />}
                  disabled={!canEditModel}
                  onClick={() =>
                    onStackOpenModal(ModalEnum.DOCUMENT_MODEL_EDIT_DATA, {
                      id: Number(selectedModelId),
                      companyId: selectedModel.companyId || companyId,
                      type: selectedType,
                    })
                  }
                >
                  Editar modelo
                </SActionButton>
              )}
              {selectedModel && (
                <SActionButton
                  appearance="command"
                  startIcon={<PreviewOutlined />}
                  disabled={!!blockedReason}
                  onClick={() => setSimulationOpen(true)}
                >
                  Simular criação
                </SActionButton>
              )}
              {currentSimulation && (
                <SActionButton onClick={() => setSimulation(undefined)}>
                  Limpar simulação
                </SActionButton>
              )}
              <STooltip title="A prévia usa os dados cadastrados da empresa e do estabelecimento selecionado. Campos ainda não informados permanecem em branco.">
                <SActionButton
                  appearance="command"
                  startIcon={<InfoOutlined />}
                >
                  Detalhes
                </SActionButton>
              </STooltip>
              <SActionButton
                appearance="command"
                startIcon={<SiMicrosoftword size={18} aria-hidden="true" />}
                disabled={!ready || downloading}
                onClick={download}
              >
                {downloading ? 'Preparando Word…' : 'Baixar simulado'}
              </SActionButton>
              <SActionButton
                appearance="command"
                startIcon={<SSaveIcon />}
                disabled={!ready || !!selectedModelId}
                onClick={() => setSaveOpen(true)}
              >
                Salvar
              </SActionButton>
            </SToolbarBar>
          </Box>
        </Box>
        <SModal
          open={partsOpen}
          onClose={() => !applyingParts && setPartsOpen(false)}
        >
          <SModalPaper
            center
            width={560}
            p={12}
            sx={{ borderRadius: '24px', maxWidth: 'calc(100vw - 32px)' }}
          >
            <SModalHeader
              title="Escolher partes do documento"
              onClose={() => !applyingParts && setPartsOpen(false)}
            />
            <SText sx={{ mt: 8, mb: 6 }}>
              Recomendado: documento principal, inventário por GSE e plano de
              ação detalhado.
            </SText>
            <Box sx={{ display: 'grid', gap: 4, mb: 8 }}>
              {getPgrCompositionCheckboxes(DocumentTypeEnum.PGR).map((part) => (
                <FormControlLabel
                  key={part.id}
                  label={part.label}
                  sx={{
                    m: 0,
                    color: 'text.primary',
                    '& .MuiFormControlLabel-label': { color: 'text.primary' },
                  }}
                  control={
                    <Checkbox
                      icon={<RadioButtonUncheckedIcon />}
                      checkedIcon={<CheckCircleIcon />}
                      disabled={applyingParts}
                      checked={partsDraft.includes(part.id)}
                      onChange={(_, checked) =>
                        setPartsDraft((selected) =>
                          checked
                            ? [...selected, part.id]
                            : selected.filter((id) => id !== part.id),
                        )
                      }
                    />
                  }
                />
              ))}
              {partsError && (
                <SText role="alert" color="error.main">
                  {partsError}
                </SText>
              )}
            </Box>
            <SModalButtons
              loading={applyingParts}
              onClose={() => setPartsOpen(false)}
              buttons={[
                {},
                {
                  text: 'Aplicar',
                  disabled: !partsDraft.length || applyingParts,
                  onClick: async () => {
                    setApplyingParts(true);
                    setPartsError('');
                    try {
                      if (currentSimulation) {
                        const result = workspaceId ? { data: await loadFile({ workspaceId, modelScope, simulation: currentSimulation.input, parts: partsDraft }) } : await api.post<PgrModelPreview>(
                          `/pgr-model-builder/${companyId}/saved-models/${selectedModelId}/simulate`,
                          {
                            workspaceId,
                            modelScope,
                            simulation: currentSimulation.input,
                            parts: partsDraft,
                          },
                          { timeout: 120000 },
                        );
                        setSimulation({
                          ...currentSimulation,
                          preview: result.data,
                        });
                      }
                      setComposition({
                        key: simulationKey,
                        parts: [...partsDraft],
                      });
                      setPartsOpen(false);
                    } catch {
                      setPartsError(
                        'Não foi possível atualizar a prévia. Tente novamente.',
                      );
                    } finally {
                      setApplyingParts(false);
                    }
                  },
                },
              ]}
            />
          </SModalPaper>
        </SModal>
        {simulationOpen && selectedModel && (
          <PgrSimulationModal
            key={simulationKey}
            companyId={companyId}
            workspaceId={workspaceId}
            modelName={selectedModel.name}
            documentType={selectedType}
            requirements={selectedModel.simulationRequirements}
            companyName={company?.name}
            legalResponsible={company?.responsibleName}
            initial={currentSimulation?.input}
            onClose={() => setSimulationOpen(false)}
            onApply={async (input) => {
              const result = workspaceId ? { data: await loadFile({ workspaceId, modelScope, simulation: input, parts }) } : await api.post<PgrModelPreview>(
                `/pgr-model-builder/${companyId}/saved-models/${selectedModelId}/simulate`,
                { workspaceId, modelScope, simulation: input, parts },
                { timeout: 120000 },
              );
              setSimulation({
                key: simulationKey,
                input,
                preview: result.data,
              });
              setSimulationOpen(false);
            }}
          />
        )}
        <SModal open={saveOpen} onClose={() => !saving && setSaveOpen(false)}>
          <SModalPaper
            center
            width={560}
            p={12}
            sx={{ borderRadius: '24px', maxWidth: 'calc(100vw - 32px)' }}
          >
            <SModalHeader
              title="Salvar meu modelo de PGR"
              onClose={() => !saving && setSaveOpen(false)}
            />
            <Box sx={{ display: 'grid', gap: 8, py: 10 }}>
              <TextField
                label="Nome do modelo"
                value={name}
                onChange={(event) => setName(event.target.value)}
                fullWidth
                autoFocus
                inputProps={{ maxLength: 180 }}
              />
              <TextField
                select
                SelectProps={{ native: true }}
                label="Disponibilidade"
                value={scope}
                onChange={(event) => setScope(event.target.value)}
                fullWidth
              >
                <option value="company">Para esta empresa / cliente</option>
                {workspaceId && (
                  <option value="workspace">
                    Somente para o estabelecimento selecionado
                  </option>
                )}
              </TextField>
              <SText fontSize={12} color="text.secondary">
                Será criado um modelo particular, disponível na seleção
                tradicional de modelos.
              </SText>
              {error && (
                <SText role="alert" color="error.main">
                  {error}
                </SText>
              )}
            </Box>
            <SModalButtons
              loading={saving}
              onClose={() => setSaveOpen(false)}
              buttons={[
                {},
                {
                  text: 'Salvar modelo',
                  onClick: save,
                  disabled: !ready || !name.trim(),
                  variant: 'contained',
                },
              ]}
            />
          </SModalPaper>
        </SModal>
      </Box>
    </SContainer>
  );
}
