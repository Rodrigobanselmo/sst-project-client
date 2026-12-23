import TaskAltIcon from '@mui/icons-material/TaskAlt';
import { reviewSessionItems } from './exam-risk-review-session.util';
import { examRiskViewCopy } from './exam-risk-view-copy';
import FilterListIcon from '@mui/icons-material/FilterList';
import { SToolbarFilterSelect } from '@v2/components/atoms/SToolbarBar/SToolbarFilterSelect';
import { ExamRiskLoadedDetailsContext, useRegisterExamRiskDetail } from './ExamRiskLoadedDetails';
import { ExamRiskLibraryBulkSelection } from './ExamRiskLibraryBulkSelection';
import { useQueryClient as useCoverageQueryClient } from '@tanstack/react-query';
import { companyExamRiskCoverageQueryKeys } from '@v2/services/medicine/company-exam-risk-coverage/hooks/company-exam-risk-coverage.query-keys';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { bulkEditErrorMessage } from './exam-risk-bulk-error.util';
import { ergonomicFilterOptions, matchesPfro, pfroLabel } from './exam-risk-pfro.util';
import {
  ExamRiskBulkContext,
  useBulkLoadedLinks,
  visibleBulkLinks,
} from './ExamRiskBulkSelection';
import { BulkEditExamRiskModal } from './BulkEditExamRiskModal';
import { useMutBulkUpdateExamRisk } from 'core/services/hooks/mutations/checklist/exams/useMutBulkUpdateExamRisk/useMutBulkUpdateExamRisk';
import { isExamRiskQuantityApplicable } from 'core/utils/helpers/isExamRiskQuantityApplicable';
import { examRiskAiModeCopy } from './ExamRiskAiModePresentation';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { PermissionEnum } from 'project/enum/permission.enum';
import type { AdoptCoverageExam } from './ExamRiskAdoptExam';
import {
  FC,
  Fragment,
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
  Tooltip,
} from '@mui/material';
import { type ExamRiskCoverageFilter } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-decision.util';
import type { ICompanyExamRiskCoverageItem } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';
import { resolveCoverageStatusLabel } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-display.util';
import { useFetchCompanyExamRiskCoverageDetail } from '@v2/services/medicine/company-exam-risk-coverage/hooks/useFetchCompanyExamRiskCoverageDetail';
import { ExamRiskOverviewComparison } from './ExamRiskOverviewComparison';
import {
  sortOverviewRisks,
  type OverviewSort,
  type OverviewSortField,
} from './exam-risk-overview.util';
import AddIcon from '@mui/icons-material/Add';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import type { IExamToRisk } from 'core/interfaces/api/IExam';

type Props = {
  items: ICompanyExamRiskCoverageItem[];
  companyId: string;
  workspaceId?: string;
  activeFilter: ExamRiskCoverageFilter;
  isLoading?: boolean;
  isError?: boolean;
  onAddLink: (item: ICompanyExamRiskCoverageItem) => void;
  onEditLink: (link: IExamToRisk) => void;
  onAdoptExam?: AdoptCoverageExam;
  onViewCoverage: (riskId: string) => void;
  onCompleteCoverage: (item: ICompanyExamRiskCoverageItem) => void;
  onReviewWithAi: (item: ICompanyExamRiskCoverageItem) => void;
};


const ExpandedRisk: FC<{
  companyId: string;
  workspaceId?: string;
  riskId: string;
  onEditLink: (link: IExamToRisk) => void;
  onAdoptExam?: AdoptCoverageExam;
  onCompleteCoverage: (item: ICompanyExamRiskCoverageItem) => void;
  onFinishReview: () => void;
}> = ({
  onEditLink,
  onAdoptExam,
  onCompleteCoverage,
  onFinishReview,
  ...params
}) => {
  const { data, isLoading, isError, refetch } =
    useFetchCompanyExamRiskCoverageDetail({ ...params, onlyPcmso: true });
  useRegisterExamRiskDetail(params.riskId, !isLoading && !isError && data?.riskId === params.riskId ? data : undefined);
  useBulkLoadedLinks(
    { ...params, riskName: data?.riskName ?? '' },
    !isLoading && !isError && data?.riskId === params.riskId
      ? data.adoptedExams.flatMap((exam) =>
          exam.linkId == null ? [] : [exam.linkId],
        )
      : [],
  );
  if (isLoading)
    return (
      <CircularProgress size={24} aria-label="Carregando exames do risco" />
    );
  if (isError)
    return (
      <Alert
        severity="error"
        action={
          <Button onClick={() => void refetch()}>Tentar novamente</Button>
        }
      >
        Não foi possível carregar os exames deste risco.
      </Alert>
    );
  if (!data || data.riskId !== params.riskId) return null;
  return (
    <>
      <Box role="toolbar" aria-label={`Revisão de ${data.riskName}`} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, mb: 8 }}>
        <RiskAdoptionAction data={data} onCompleteCoverage={onCompleteCoverage} allForRisk />
        <SActionButton appearance="command" startIcon={<TaskAltIcon />} onClick={onFinishReview}>
          Concluir revisão
        </SActionButton>
        <Typography variant="body2" color="text.secondary">Este risco permanece nesta lista até concluir a revisão.</Typography>
      </Box>
      <ExamRiskOverviewComparison
        data={data}
        companyId={params.companyId}
        workspaceId={params.workspaceId}
        onEditLink={onEditLink}
        onAdoptExam={onAdoptExam}
      />
    </>
  );
};

export const RiskAdoptionAction: FC<{ data: ICompanyExamRiskCoverageItem; onCompleteCoverage: (item: ICompanyExamRiskCoverageItem) => void; showRiskName?: boolean; allForRisk?: boolean }> = ({ data, onCompleteCoverage, showRiskName, allForRisk }) => {
  const { isAuthSuccess } = useAuthShow();
  const canCreate = isAuthSuccess({ permissions: [PermissionEnum.EXAM_RISK], cruds: 'c' });
  const completeAction =
    canCreate && data.missingRecommendedExams.length > 0 ? (
        <Tooltip
          describeChild
          disableInteractive={false}
          componentsProps={{
            tooltip: {
              sx: {
                bgcolor: '#30343B',
                color: '#F5F5F5',
                maxWidth: 420,
                p: 2,
                lineHeight: 1.55,
              },
            },
          }}
          title={
            <Box>
              <Typography color="text.primary"
                variant="body2"
                mb={1}
                sx={{ color: '#FFFFFF', fontWeight: 700, lineHeight: 1.5 }}
              >
                Selecione vários exames recomendados pela Biblioteca para este
                fator de risco e adote-os em uma única operação.
              </Typography>
              <Typography color="text.primary"
                variant="body2"
                mb={1.5}
                sx={{ color: 'inherit', lineHeight: 1.55 }}
              >
                Os vínculos serão criados no estabelecimento selecionado, com os
                parâmetros das respectivas recomendações.
              </Typography>
              <Typography color="text.primary"
                variant="body2"
                sx={{ color: '#FFFFFF', fontWeight: 700 }}
              >
                Exames disponíveis para adoção:
              </Typography>
              <Box
                role="region"
                aria-label="Exames disponíveis para adoção"
                tabIndex={0}
                sx={{
                  maxHeight: 200,
                  overflowY: 'auto',
                  my: 1,
                  '&:focus-visible': { outline: '2px solid currentColor' },
                }}
              >
                <Box
                  component="ul"
                  sx={{
                    m: 0,
                    pl: 2,
                    '& li': { py: 0.375, lineHeight: 1.5, color: 'inherit' },
                  }}
                >
                  {data.missingRecommendedExams.map((exam) => (
                    <li key={exam.examId}>{exam.examName}</li>
                  ))}
                </Box>
              </Box>
              <Typography color="text.primary"
                variant="body2"
                sx={{
                  color: 'inherit',
                  lineHeight: 1.55,
                  borderTop: '1px solid rgba(255, 255, 255, 0.22)',
                  pt: 1.25,
                }}
              >
                Você poderá selecionar ou desmarcar exames e conferir a prévia
                dos parâmetros antes de confirmar. A prévia poderá identificar
                recomendações inelegíveis.
              </Typography>
            </Box>
          }
        >
          <SActionButton
            size="small"
            appearance="command"
            startIcon={<PlaylistAddCheckIcon />}
            onClick={() => onCompleteCoverage(data)}
          >
            {`${allForRisk ? 'Adotar todos os exames deste risco' : 'Adotar exames pendentes'} (${data.missingRecommendedExams.length})${showRiskName ? ` — ${data.riskName}` : ''}`}
          </SActionButton>
        </Tooltip>
    ) : null;
  return completeAction;
};

export const ExamRiskCoverageDecisionBlocks: FC<Props> = ({
  items,
  companyId,
  workspaceId,
  activeFilter,
  isLoading,
  isError,
  onViewCoverage,
  onEditLink,
  onAdoptExam,
  onAddLink,
  onCompleteCoverage,
  onReviewWithAi,
}) => {
  const [expandedRiskIds, setExpandedRiskIds] = useState<string[]>([]);
  const [sort, setSort] = useState<OverviewSort>({
    field: 'riskName',
    direction: 'asc',
  });
  const { isAuthSuccess } = useAuthShow();
  const canAddLink = isAuthSuccess({
    permissions: [PermissionEnum.EXAM_RISK],
    cruds: 'c',
  });
  const [pfro, setPfro] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [libraryActive, setLibraryActive] = useState(false);
  const [details, setDetails] = useState<Record<string, ICompanyExamRiskCoverageItem>>({});
  const coverageCache = useCoverageQueryClient();
  const registerDetail = useCallback((riskId: string, data?: ICompanyExamRiskCoverageItem) => {
    setDetails(current => {
      if (current[riskId] === data) return current;
      const next = { ...current };
      if (data) next[riskId] = data; else delete next[riskId];
      return next;
    });
  }, []);

  const [loaded, setLoaded] = useState<Record<string, IExamToRisk[]>>({});
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const reviewScope = `${companyId}:${workspaceId ?? ''}:${activeFilter}:${pfro}`;
  const [reviewSession, setReviewSession] = useState<{ scope: string; rows: Record<string, ICompanyExamRiskCoverageItem> }>({ scope: reviewScope, rows: {} });
  const reviewItems = useMemo(() => reviewSessionItems(items, reviewSession.scope === reviewScope ? reviewSession.rows : {}, details), [items, reviewSession, reviewScope, details]);
  useEffect(() => {
    setReviewSession({ scope: reviewScope, rows: {} });
    setExpandedRiskIds([]);
  }, [reviewScope]);
  const retainReview = (item: ICompanyExamRiskCoverageItem) => setReviewSession(current => ({ scope: reviewScope,
    rows: { ...(current.scope === reviewScope ? current.rows : {}), [item.riskId]: item } }));
  const finishReview = (riskId: string) => {
    setReviewSession(current => { const rows = { ...current.rows }; delete rows[riskId]; return { ...current, rows }; });
    setExpandedRiskIds(current => current.filter(id => id !== riskId));
    setSelected([]);
  };
  const saving = useRef(false);
  const { isAuthSuccess: bulkAuth } = useAuthShow();
  const canBulk = bulkAuth({
    permissions: [PermissionEnum.EXAM_RISK],
    cruds: 'u',
  });
  const mutation = useMutBulkUpdateExamRisk();
  const register = useCallback((riskId: string, links: IExamToRisk[]) => {
    setLoaded((current) => ({ ...current, [riskId]: links }));
  }, []);
  useEffect(() => {
    setSelected([]);
    setBulkOpen(false);
  }, [companyId, workspaceId, activeFilter, pfro]);
  const eligible = visibleBulkLinks(loaded, reviewItems, pfro);
  const ids = [...new Set(eligible.map((link) => link.id))];
  const effectiveSelected = selected.filter((id) => ids.includes(id));
  const eligibleKey = ids.join(',');
  useEffect(() => {
    setSelected((current) => current.filter((id) => ids.includes(id)));
  }, [eligibleKey]);
  const toggle = (id: number) => {
    if (!libraryActive && !mutation.isLoading && ids.includes(id))
      setSelected((current) =>
        current.includes(id)
          ? current.filter((value) => value !== id)
          : [...current, id],
      );
  };
  const isOverview = activeFilter === 'analyzed';
  const visibleItems = useMemo(
    () => sortOverviewRisks(reviewItems, isOverview ? sort : { field: 'riskName', direction: 'asc' }),
    [reviewItems, sort, isOverview],
  );
  const header = (field: OverviewSortField, label: string) =>
    isOverview ? (
      <TableSortLabel
        active={sort.field === field}
        direction={sort.field === field ? sort.direction : 'asc'}
        onClick={() =>
          setSort((current) => ({
            field,
            direction:
              current.field === field && current.direction === 'asc'
                ? 'desc'
                : 'asc',
          }))
        }
      >
        {label}
      </TableSortLabel>
    ) : (
      label
    );
  const copy = examRiskViewCopy[activeFilter];
  const visibleDetails = Object.values(details).filter(detail => reviewItems.some(item => item.riskId === detail.riskId && matchesPfro(item, pfro)));

  return (
    <ExamRiskLoadedDetailsContext.Provider value={registerDetail}>
    <ExamRiskLibraryBulkSelection
      key={`${companyId}:${workspaceId ?? ''}:${activeFilter}:${pfro}`}
      exams={visibleDetails.flatMap(detail => detail.recommendedExams)}
      onSaved={async () => { await coverageCache.invalidateQueries({ queryKey: companyExamRiskCoverageQueryKeys.all() }, { throwOnError: true }); }}
      onSelectionActive={setLibraryActive}
      companySelection={canBulk ? { count: effectiveSelected.length, available: ids.length, pending: mutation.isLoading, selectAll: () => setSelected(ids), clear: () => setSelected([]), edit: () => setBulkOpen(true) } : undefined}
      toolbarFilters={<SToolbarFilterSelect label="Tipo de risco" icon={<FilterListIcon />} value={pfro} allValue="" allLabel="Todos" onChange={setPfro} options={[
        ...Object.entries({ QUI: 'Químicos', FIS: 'Físicos', BIO: 'Biológicos', ACI: 'Acidentes', ERG: 'Ergonômicos — Todos', OUTROS: 'Outros' }).map(([value, label]) => ({ value, label })),
        ...ergonomicFilterOptions(items).map(subgroup => ({ value: `ERG:${subgroup.id}`, label: `ERG – ${subgroup.name}` })),
      ]} />}
      toolbarActions={canAddLink && visibleDetails.some(detail => detail.missingRecommendedExams.length > 0) ? visibleDetails.filter(detail => detail.missingRecommendedExams.length > 0).map(detail => <RiskAdoptionAction key={detail.riskId} data={detail} showRiskName={visibleDetails.filter(item => item.missingRecommendedExams.length > 0).length > 1} onCompleteCoverage={onCompleteCoverage} />) : null}
    >
    <ExamRiskBulkContext.Provider
      value={
        canBulk
          ? { selected: effectiveSelected, eligibleIds: ids, toggle, register, disabled: libraryActive || mutation.isLoading }
          : null
      }
    >
      <Box mt={2} mb={2}>

        {bulkError && <Alert severity="error">{bulkError}</Alert>}
        <BulkEditExamRiskModal
          open={bulkOpen && canBulk}
          count={effectiveSelected.length}
          canEditQuantitative={
            effectiveSelected.length > 0 &&
            eligible
              .filter((link) => effectiveSelected.includes(link.id))
              .every((link) => isExamRiskQuantityApplicable(link.risk))
          }
          isSaving={mutation.isLoading}
          onClose={() => {
            if (!mutation.isLoading) setBulkOpen(false);
          }}
          onConfirm={async (patch) => {
            if (
              !effectiveSelected.length ||
              mutation.isLoading ||
              saving.current
            )
              return;
            saving.current = true;
            setBulkError('');
            try {
              const result = await mutation.mutateAsync({
                ids: effectiveSelected,
                companyId,
                patch,
              });
              if (!result)
                throw new Error('Não foi possível confirmar a atualização.');
              setSelected([]);
              setBulkOpen(false);
            } catch (error) {
              setBulkError(
                bulkEditErrorMessage(error),
              );
            } finally {
              saving.current = false;
            }
          }}
        />

        {isLoading ? (
          <Typography color="text.primary" role="status">Carregando riscos…</Typography>
        ) : isError ? (
          <Alert severity="warning">
            Não foi possível carregar os riscos. Use a ação de recarregar no
            detalhamento dos vínculos para tentar novamente.
          </Alert>
        ) : (
          <TableContainer
            sx={{
              mt: '24px',
              borderTop: '1px solid',
              borderBottom: '1px solid',
              borderColor: 'divider',
              borderRadius: 0,
            }}
          >
            <Table size="small" aria-label={copy.title} sx={{ borderCollapse: 'separate', borderSpacing: 0 }}>
              <TableHead>
                <TableRow>
                  <TableCell
                    sortDirection={
                      isOverview && sort.field === 'riskName'
                        ? sort.direction
                        : false
                    }
                  >
                    {header('riskName', 'Fator de risco')}
                  </TableCell>
                  <TableCell
                    sortDirection={
                      isOverview && sort.field === 'coverage'
                        ? sort.direction
                        : false
                    }
                  >
                    {header('coverage', 'Situação de cobertura')}
                  </TableCell>
                  <TableCell
                    align="center"
                    sortDirection={
                      isOverview && sort.field === 'adoptedCount'
                        ? sort.direction
                        : false
                    }
                  >
                    {header('adoptedCount', 'Exames adotados (quantidade)')}
                  </TableCell>
                  <TableCell
                    align="center"
                    sortDirection={
                      isOverview && sort.field === 'missingCount'
                        ? sort.direction
                        : false
                    }
                  >
                    {header(
                      'missingCount',
                      'Recomendações pendentes (quantidade)',
                    )}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow aria-hidden="true">
                  <TableCell colSpan={4} sx={{ height: '20px', p: 0, border: 0 }} />
                </TableRow>
                {!visibleItems.filter(
                  (item) => matchesPfro(item, pfro),
                ).length && (
                  <TableRow>
                    <TableCell colSpan={4}>
                      Nenhum risco nesta situação.
                    </TableCell>
                  </TableRow>
                )}
                {visibleItems
                  .filter((item) => matchesPfro(item, pfro))
                  .map((item, index, items) => {
                    const expanded = expandedRiskIds.includes(item.riskId);
                    const aiCopy = examRiskAiModeCopy(item.hasAnyAdoptedExam);
                    return (
                      <Fragment key={item.riskId}>
                        <TableRow hover sx={{
                          '& > .MuiTableCell-root': {
                            borderTop: expanded ? 0 : '1px solid',
                            borderBottom: expanded ? '2px solid' : '1px solid',
                            borderColor: 'divider',
                            transition: 'border-color 180ms ease',
                            '&:first-of-type': {
                              '&&': { borderLeft: expanded ? 0 : '1px solid', borderLeftColor: 'divider' },
                              borderTopLeftRadius: expanded ? 0 : '999px',
                              borderBottomLeftRadius: expanded ? 0 : '999px',
                            },
                            '&:last-of-type': {
                              '&&': { borderRight: expanded ? 0 : '1px solid', borderRightColor: 'divider' },
                              borderTopRightRadius: expanded ? 0 : '999px',
                              borderBottomRightRadius: expanded ? 0 : '999px',
                            },
                          },
                          ...(!expanded && {
                            '&:hover > .MuiTableCell-root, &:focus-within > .MuiTableCell-root': {
                              borderColor: 'primary.main',
                              '&:first-of-type, &:last-of-type': {
                                '&&': { borderLeftColor: 'primary.main', borderRightColor: 'primary.main' },
                              },
                            },
                          }),
                        }}>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  flexShrink: 0,
                                  flexWrap: 'nowrap',
                                }}
                              >
                                <IconButton
                                  size="small"
                                  aria-label={`${expanded ? 'Recolher' : 'Expandir'} exames de ${item.riskName}`}
                                  aria-expanded={expanded}
                                  aria-controls={
                                    expanded
                                      ? `risk-detail-${item.riskId}`
                                      : undefined
                                  }
                                  onClick={() => {
                                    if (!expanded) retainReview(item);
                                    setExpandedRiskIds((current) =>
                                      expanded
                                        ? current.filter(
                                            (id) => id !== item.riskId,
                                          )
                                        : [...current, item.riskId],
                                    );
                                  }}
                                >
                                  <ChevronRightIcon
                                    sx={{
                                      transform: expanded
                                        ? 'rotate(90deg)'
                                        : undefined,
                                    }}
                                  />
                                </IconButton>
                                {canAddLink && (
                                  <IconButtonRow
                                    icon={<AddIcon sx={{ fontSize: 16 }} />}
                                    tooltipTitle="Adicionar exame"
                                    aria-label={`Adicionar exame a ${item.riskName}`}
                                    sx={{
                                      mx: 0,
                                      width: 22,
                                      height: 22,
                                      p: 0,
                                      flexShrink: 0,
                                      border: '1px solid',
                                      borderColor: 'divider',
                                      borderRadius: '50%',
                                    }}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      onAddLink(item);
                                    }}
                                  />
                                )}
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <IconButtonRow
                                    icon={
                                      <AutoAwesomeIcon sx={{ fontSize: 16 }} />
                                    }
                                    tooltipTitle={
                                      <Box sx={{ '& *': { color: 'inherit' } }}>
                                        <Typography
                                          component="div"
                                          fontWeight={700}
                                          color="inherit"
                                        >
                                          {aiCopy.title}
                                        </Typography>
                                        <Typography
                                          component="div"
                                          variant="body2"
                                          color="inherit"
                                        >
                                          {aiCopy.description}
                                        </Typography>
                                      </Box>
                                    }
                                    aria-label={`${aiCopy.title} — ${item.riskName}`}
                                    sx={{
                                      mx: 0,
                                      width: 24,
                                      height: 24,
                                      p: 0,
                                      flexShrink: 0,
                                    }}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      onReviewWithAi(item);
                                    }}
                                  />
                                </Box>
                              </Box>
                              <Box sx={{ minWidth: 0 }}>
                                <Typography color="text.primary" variant="body2" fontWeight={600}>
                                  <Chip
                                    size="small"
                                    variant="outlined"
                                    label={pfroLabel(item)}
                                    sx={{ mr: 1 }}
                                  />
                                  {item.riskName}
                                </Typography>
                                {!isOverview && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {item.riskGroup.name}
                                    {item.riskSubgroup
                                      ? ` / ${item.riskSubgroup.name}`
                                      : ''}
                                  </Typography>
                                )}
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={resolveCoverageStatusLabel(item)}
                              onClick={() => onViewCoverage(item.riskId)}
                            />
                          </TableCell>
                          <TableCell align="center">
                            {item.adoptedCount}
                          </TableCell>
                          <TableCell align="center">
                            {item.missingCount}
                          </TableCell>
                        </TableRow>
                        {expanded && (
                          <TableRow>
                            <TableCell colSpan={4}>
                              <Box id={`risk-detail-${item.riskId}`} p={2}>
                                <ExpandedRisk
                                  onCompleteCoverage={onCompleteCoverage}
                                  onFinishReview={() => finishReview(item.riskId)}
                                  onEditLink={onEditLink}
                                  onAdoptExam={onAdoptExam}
                                  companyId={companyId}
                                  workspaceId={workspaceId}
                                  riskId={item.riskId}
                                />
                              </Box>
                            </TableCell>
                          </TableRow>
                        )}
                        {index < items.length - 1 && (
                          <TableRow aria-hidden="true">
                            <TableCell
                              colSpan={4}
                              sx={{
                                height: expanded ? '40px' : '24px',
                                p: 0,
                                border: 0,
                              }}
                            />
                          </TableRow>
                        )}
                      </Fragment>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </ExamRiskBulkContext.Provider>
    </ExamRiskLibraryBulkSelection>
    </ExamRiskLoadedDetailsContext.Provider>
  );
};
