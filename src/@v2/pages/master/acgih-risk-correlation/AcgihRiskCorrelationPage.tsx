import { correlationSurfaceSx } from './acgih-correlation-presentation.styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import LinkIcon from '@mui/icons-material/Link';
import ScienceIcon from '@mui/icons-material/Science';
import PublishIcon from '@mui/icons-material/Publish';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { ComparisonLabel as Chip } from '../acgih-bei-comparison/components/ComparisonLabel';
import { FC, useMemo, useState } from 'react';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  Alert,
  Box,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/router';
import { useFetchAcgihRiskCorrelation } from '@v2/services/medicine/acgih-risk-correlation/hooks/useFetchAcgihRiskCorrelation';
import { useFetchAcgihExamPreview } from '@v2/services/medicine/acgih-risk-correlation/hooks/useFetchAcgihExamPreview';
import {
  AcgihRiskCorrelationCardinality,
  AcgihRiskCorrelationDecisionSource,
  AcgihRiskCorrelationFinalStatus,
  IAcgihRiskCorrelationItem,
} from '@v2/services/medicine/acgih-risk-correlation/service/acgih-risk-correlation.types';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoutesEnum } from 'core/enums/routes.enums';
import { RoleEnum } from 'project/enum/roles.enums';

import { AcgihRiskCorrelationApplyDialog } from './components/AcgihRiskCorrelationApplyDialog';
import { AcgihRiskCorrelationConsolidateDialog } from './components/AcgihRiskCorrelationConsolidateDialog';
import { AcgihExamResolveDialog } from './components/AcgihExamResolveDialog';
import { AcgihExamConfirmSafeDialog } from './components/AcgihExamConfirmSafeDialog';
import { AcgihExamResolveAmbiguousDialog } from './components/AcgihExamResolveAmbiguousDialog';
import { AcgihRiskCorrelationDetailDialog } from './components/AcgihRiskCorrelationDetailDialog';
import {
  AcgihRiskCorrelationTable,
  AcgihCorrelationTableRow,
} from './components/AcgihRiskCorrelationTable';
import {
  cardinalityLabels,
  decisionSourceLabels,
  finalStatusLabels,
} from './acgih-risk-correlation-labels';

const summaryCards: Array<{
  key:
    | 'total'
    | 'promotedCount'
    | 'notPromotedCount'
    | 'alreadyLinkedCount'
    | 'blockersCount';
  label: string;
}> = [
  { key: 'total', label: 'Total' },
  { key: 'promotedCount', label: 'Promovidos' },
  { key: 'notPromotedCount', label: 'Não promovidos' },
  { key: 'alreadyLinkedCount', label: 'Já vinculados' },
  { key: 'blockersCount', label: 'Bloqueios' },
];

const finalStatusOptions = Object.keys(
  finalStatusLabels,
) as AcgihRiskCorrelationFinalStatus[];
const decisionSourceOptions = Object.keys(
  decisionSourceLabels,
) as AcgihRiskCorrelationDecisionSource[];
const cardinalityOptions = Object.keys(
  cardinalityLabels,
) as AcgihRiskCorrelationCardinality[];

type ErrorWithStatus = { response?: { status?: number } };

export const AcgihRiskCorrelationPage: FC = () => {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [finalStatus, setFinalStatus] = useState<
    '' | AcgihRiskCorrelationFinalStatus
  >('');
  const [decisionSource, setDecisionSource] = useState<
    '' | AcgihRiskCorrelationDecisionSource
  >('');
  const [cardinality, setCardinality] = useState<
    '' | AcgihRiskCorrelationCardinality
  >('');
  const [onlyBlockers, setOnlyBlockers] = useState(false);
  const [onlyMultiples, setOnlyMultiples] = useState(false);

  const { data, isLoading, isError, error } = useFetchAcgihRiskCorrelation({
    search: search.trim() || undefined,
  });
  const { data: examPreview, isLoading: examPreviewLoading } =
    useFetchAcgihExamPreview();

  const status = (error as ErrorWithStatus | undefined)?.response?.status;
  const isAuthError = status === 401 || status === 403;

  const [detailTarget, setDetailTarget] =
    useState<IAcgihRiskCorrelationItem | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [consolidateOpen, setConsolidateOpen] = useState(false);
  const [examResolveOpen, setExamResolveOpen] = useState(false);
  const [examConfirmSafeOpen, setExamConfirmSafeOpen] = useState(false);
  const [ambiguousTarget, setAmbiguousTarget] =
    useState<AcgihCorrelationTableRow | null>(null);

  const examByAcgihId = useMemo(() => {
    const map = new Map(
      (examPreview?.items ?? []).map((item) => [
        item.acgihBeiIndicatorId,
        item,
      ]),
    );
    return map;
  }, [examPreview?.items]);

  const filteredItems = useMemo(() => {
    const items = data?.items ?? [];
    return items.filter((item) => {
      if (finalStatus && item.finalStatus !== finalStatus) return false;
      if (decisionSource && item.decisionSource !== decisionSource)
        return false;
      if (cardinality && item.cardinality !== cardinality) return false;
      if (onlyBlockers && item.blockers.length === 0) return false;
      if (onlyMultiples && item.cardinality !== 'MULTIPLE') return false;
      return true;
    });
  }, [
    data?.items,
    finalStatus,
    decisionSource,
    cardinality,
    onlyBlockers,
    onlyMultiples,
  ]);

  const tableRows = useMemo(
    () =>
      filteredItems.map((item) => {
        const examItem = examByAcgihId.get(item.acgihBeiIndicatorId);
        return {
          ...item,
          officialIndicatorId: examItem?.officialIndicatorId ?? null,
          examLink: examItem?.examLink,
        };
      }),
    [filteredItems, examByAcgihId],
  );

  const summary = data?.summary;

  // Vínculos esperados = soma dos vínculos de todos os itens sem bloqueio (TDI
  // contribui com 2). Reflete o que o apply A.3 criaria (66 no cenário-alvo).
  const expectedLinks = useMemo(
    () =>
      (data?.items ?? []).reduce(
        (acc, item) =>
          acc + (item.blockers.length === 0 ? item.links.length : 0),
        0,
      ),
    [data?.items],
  );

  const hasData = !!summary && summary.total > 0;
  const allPromoted = hasData && summary.notPromotedCount === 0;
  const noBlockers = !!summary && summary.blockersCount === 0;
  const canConsolidate = !isLoading && !isError && allPromoted && noBlockers;
  // Mostra a ação de promoção completa (os 65) enquanto houver faltantes.
  const canPromoteMissing =
    !isLoading && !isError && hasData && summary.notPromotedCount > 0;
  const pendingExamConfirmations =
    examPreview?.totals.linkedPendingConfirmation ?? 0;
  const canConfirmSafePending = pendingExamConfirmations > 0;

  const renderCountChips = (counts?: Record<string, number>, kind?: string) => {
    if (!counts) return null;
    const entries = Object.entries(counts);
    if (!entries.length) return null;
    return (
      <Box display="flex" gap={6} flexWrap="wrap">
        {entries.map(([key, value]) => {
          const label =
            kind === 'finalStatus'
              ? (finalStatusLabels[key as AcgihRiskCorrelationFinalStatus] ??
                key)
              : kind === 'decisionSource'
                ? (decisionSourceLabels[
                    key as AcgihRiskCorrelationDecisionSource
                  ] ?? key)
                : kind === 'cardinality'
                  ? (cardinalityLabels[
                      key as AcgihRiskCorrelationCardinality
                    ] ?? key)
                  : key;
          return (
            <Chip
              key={key}
              size="small"
              variant="outlined"
              label={`${label}: ${value}`}
              sx={{ cursor: 'default' }}
            />
          );
        })}
      </Box>
    );
  };

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <Box
        display="flex"
        flexDirection="column"
        gap={6}
        sx={correlationSurfaceSx}
      >
        <Box
          display="flex"
          justifyContent="flex-end"
          alignItems="flex-start"
          gap={2}
          flexWrap="wrap"
        >
          <Box sx={{ width: '100%', textAlign: 'right' }}>
            <Typography variant="body2" color="text.secondary">
              Central de consolidação ACGIH/BEI: promoção, vínculo com Fatores
              de Risco e vínculo com exames do sistema. Combina match automático
              com overrides manuais. Use &quot;Resolver exames ACGIH/BEI&quot;
              para vincular ou criar exames sistêmicos antes de sincronizar a
              Biblioteca Risco × Exame.
            </Typography>
            <Box
              display="flex"
              gap={2}
              flexWrap="wrap"
              mt={4}
              justifyContent="flex-end"
            >
              <SActionButton
                appearance="command"
                size="small"
                startIcon={<ArrowBackIcon />}
                onClick={() =>
                  router.push(RoutesEnum.DATABASE_ACGIH_BEI_PROMOTION_PREVIEW)
                }
                sx={{ px: 0 }}
              >
                Ir para Promoção ACGIH/BEI (preview)
              </SActionButton>
            </Box>
          </Box>
          <Box display="flex" gap={1.5} flexWrap="wrap">
            {canPromoteMissing && (
              <SActionButton
                appearance="command"
                startIcon={<PublishIcon />}
                onClick={() => setConsolidateOpen(true)}
              >
                Promover ACGIH/BEI faltantes ({summary?.notPromotedCount})
              </SActionButton>
            )}
            <SActionButton
              appearance="command"
              disabled={!canConsolidate}
              startIcon={<LinkIcon />}
              onClick={() => setApplyOpen(true)}
            >
              Consolidar vínculos com Fatores de Risco
            </SActionButton>
            <SActionButton
              appearance="command"
              disabled={!canConsolidate}
              startIcon={<ScienceIcon />}
              onClick={() => setExamResolveOpen(true)}
            >
              Resolver exames ACGIH/BEI
            </SActionButton>
            {canConfirmSafePending && (
              <SActionButton
                appearance="command"
                startIcon={<CheckCircleOutlineIcon />}
                onClick={() => setExamConfirmSafeOpen(true)}
              >
                Confirmar pendentes seguros ({pendingExamConfirmations})
              </SActionButton>
            )}
          </Box>
        </Box>

        {hasData && !allPromoted && (
          <Alert
            severity="warning"
            action={
              <SActionButton
                appearance="command"
                size="small"
                startIcon={<PublishIcon />}
                onClick={() => setConsolidateOpen(true)}
              >
                Promover faltantes
              </SActionButton>
            }
          >
            Ainda existem <strong>{summary?.notPromotedCount}</strong> ACGIH/BEI
            não promovidos. Clique em{' '}
            <strong>Promover ACGIH/BEI faltantes</strong> para promover toda a
            base ({summary?.total}) como indicador oficial — inclusive itens com
            cobertura NR-7 — antes de consolidar vínculos.
          </Alert>
        )}

        {canConsolidate && (
          <Alert
            severity="success"
            variant="outlined"
            sx={{ bgcolor: 'transparent' }}
          >
            Todos os <strong>{summary?.total}</strong> indicadores estão
            promovidos e não há bloqueios. Você pode consolidar os vínculos com
            os Fatores de Risco ({expectedLinks} vínculos esperados).
          </Alert>
        )}

        {isAuthError && (
          <Alert severity="warning">
            Você não tem permissão para visualizar este preview (
            {status === 403 ? '403 — acesso negado' : '401 — não autenticado'}).
            Confirme que está autenticado como MASTER.
          </Alert>
        )}

        {isError && !isAuthError && (
          <Alert severity="error">
            Não foi possível carregar a correlação ACGIH/BEI × Fatores de Risco.
            Tente novamente em instantes.
          </Alert>
        )}

        <Box display="flex" gap={1.5} flexWrap="wrap">
          {summaryCards.map((card) => (
            <Paper
              key={card.key}
              elevation={0}
              variant="outlined"
              sx={{
                px: 6,
                py: 4,
                minWidth: 130,
                flex: '1 1 130px',
                textAlign: 'center',
                bgcolor: 'transparent',
                boxShadow: 'none',
              }}
            >
              <Typography variant="h6">{summary?.[card.key] ?? 0}</Typography>
              <Typography variant="caption" color="text.secondary">
                {card.label}
              </Typography>
            </Paper>
          ))}
          {examPreview?.totals && (
            <>
              <Paper
                elevation={0}
                variant="outlined"
                sx={{
                  px: 6,
                  py: 4,
                  minWidth: 130,
                  flex: '1 1 130px',
                  textAlign: 'center',
                  bgcolor: 'transparent',
                  boxShadow: 'none',
                }}
              >
                <Typography variant="h6" color="success.main">
                  {examPreview.totals.linked}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Exames confirmados
                </Typography>
              </Paper>
              <Paper
                elevation={0}
                variant="outlined"
                sx={{
                  px: 6,
                  py: 4,
                  minWidth: 130,
                  flex: '1 1 130px',
                  textAlign: 'center',
                  bgcolor: 'transparent',
                  boxShadow: 'none',
                }}
              >
                <Typography variant="h6" color="warning.main">
                  {examPreview.totals.linkedPendingConfirmation ?? 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Exames pendentes confirmação
                </Typography>
              </Paper>
              <Paper
                elevation={0}
                variant="outlined"
                sx={{
                  px: 6,
                  py: 4,
                  minWidth: 130,
                  flex: '1 1 130px',
                  textAlign: 'center',
                  bgcolor: 'transparent',
                  boxShadow: 'none',
                }}
              >
                <Typography variant="h6" color="error.main">
                  {examPreview.totals.notLinked +
                    examPreview.totals.readyToCreate}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Exames pendentes
                </Typography>
              </Paper>
              <Paper
                elevation={0}
                variant="outlined"
                sx={{
                  px: 6,
                  py: 4,
                  minWidth: 130,
                  flex: '1 1 130px',
                  textAlign: 'center',
                  bgcolor: 'transparent',
                  boxShadow: 'none',
                }}
              >
                <Typography variant="h6" color="warning.main">
                  {examPreview.totals.ambiguous}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Exames ambíguos
                </Typography>
              </Paper>
            </>
          )}
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 0,
            bgcolor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
          }}
        >
          <Box display="flex" flexDirection="column" gap={1.5}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Por status final
              </Typography>
              {renderCountChips(summary?.countsByFinalStatus, 'finalStatus')}
            </Box>
            <Box display="flex" gap={3} flexWrap="wrap">
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Por fonte da decisão
                </Typography>
                {renderCountChips(
                  summary?.countsByDecisionSource,
                  'decisionSource',
                )}
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Por cardinalidade
                </Typography>
                {renderCountChips(summary?.countsByCardinality, 'cardinality')}
              </Box>
            </Box>
          </Box>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 0,
            bgcolor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
          }}
        >
          <Box
            display="flex"
            gap={6}
            flexWrap="wrap"
            mb={6}
            alignItems="center"
          >
            <TextField
              label="Buscar (substância, CAS ou determinante)"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ minWidth: { xs: '100%', sm: 300 }, flex: '1 1 300px' }}
            />
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Status final</InputLabel>
              <Select
                label="Status final"
                value={finalStatus}
                onChange={(event) =>
                  setFinalStatus(
                    event.target.value as '' | AcgihRiskCorrelationFinalStatus,
                  )
                }
              >
                <MenuItem value="">Todos</MenuItem>
                {finalStatusOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {finalStatusLabels[opt]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Fonte da decisão</InputLabel>
              <Select
                label="Fonte da decisão"
                value={decisionSource}
                onChange={(event) =>
                  setDecisionSource(
                    event.target.value as
                      | ''
                      | AcgihRiskCorrelationDecisionSource,
                  )
                }
              >
                <MenuItem value="">Todas</MenuItem>
                {decisionSourceOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {decisionSourceLabels[opt]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Cardinalidade</InputLabel>
              <Select
                label="Cardinalidade"
                value={cardinality}
                onChange={(event) =>
                  setCardinality(
                    event.target.value as '' | AcgihRiskCorrelationCardinality,
                  )
                }
              >
                <MenuItem value="">Todas</MenuItem>
                {cardinalityOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {cardinalityLabels[opt]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={onlyBlockers}
                  onChange={(event) => setOnlyBlockers(event.target.checked)}
                />
              }
              label="Somente bloqueios"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={onlyMultiples}
                  onChange={(event) => setOnlyMultiples(event.target.checked)}
                />
              }
              label="Somente múltiplos"
            />
          </Box>

          <Typography variant="caption" color="text.secondary">
            Exibindo {filteredItems.length} de {data?.items?.length ?? 0} itens.
          </Typography>

          <AcgihRiskCorrelationTable
            data={tableRows}
            isLoading={isLoading || examPreviewLoading}
            onOpenDetail={setDetailTarget}
            onResolveAmbiguous={setAmbiguousTarget}
          />
        </Paper>
      </Box>

      <AcgihRiskCorrelationDetailDialog
        item={detailTarget}
        onClose={() => setDetailTarget(null)}
      />

      <AcgihRiskCorrelationApplyDialog
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        promotedCount={summary?.promotedCount ?? 0}
        expectedLinks={expectedLinks}
      />

      <AcgihRiskCorrelationConsolidateDialog
        open={consolidateOpen}
        onClose={() => setConsolidateOpen(false)}
        totalCount={summary?.total ?? 0}
        promotedCount={summary?.promotedCount ?? 0}
        notPromotedCount={summary?.notPromotedCount ?? 0}
      />

      <AcgihExamResolveDialog
        open={examResolveOpen}
        onClose={() => setExamResolveOpen(false)}
      />

      <AcgihExamConfirmSafeDialog
        open={examConfirmSafeOpen}
        onClose={() => setExamConfirmSafeOpen(false)}
      />

      <AcgihExamResolveAmbiguousDialog
        open={!!ambiguousTarget}
        onClose={() => setAmbiguousTarget(null)}
        row={
          ambiguousTarget
            ? {
                officialIndicatorId: ambiguousTarget.officialIndicatorId,
                substanceName: ambiguousTarget.substanceName,
                determinant: ambiguousTarget.determinant ?? '',
                matrix: ambiguousTarget.matrix ?? '',
                links: ambiguousTarget.links,
                examLink: ambiguousTarget.examLink,
              }
            : null
        }
      />
    </SAuthShow>
  );
};
