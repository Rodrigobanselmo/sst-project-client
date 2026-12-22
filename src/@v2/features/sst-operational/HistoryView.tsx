import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import axios from 'axios';
import { useQuery } from 'react-query';
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Stack,
} from '@mui/material';
import { useState } from 'react';
import { sstGet } from './api';
import { civilDateDisplay } from './civil-date';
import { useSstAccess } from './access';
import { useStructuralAvailability } from './useStructuralAvailability';
import { StructuralRevisionDialog } from './StructuralRevisionDialog';
import type { StructuralTable } from './structural-review-model';
export function HistoryView({
  companyId,
  table,
  id,
  slot = 'default',
  assessmentConsultationOnly = false,
  consultationOnly = false,
  onClose,
}: {
  companyId: string;
  table: string;
  id: string;
  slot?: string;
  assessmentConsultationOnly?: boolean;
  consultationOnly?: boolean;
  onClose: () => void;
}) {
  const [revision, setRevision] = useState('');
  const [correctionFrom, setCorrectionFrom] = useState<string>();
  const access = useSstAccess();
  const structural = [
    'Hierarchy',
    'HomogeneousGroup',
    'CompanyCharacterization',
    'Workspace',
  ].includes(table);
  const availability = useStructuralAvailability(
    companyId,
    structural ? { table: table as StructuralTable, id } : undefined,
    !consultationOnly && !assessmentConsultationOnly,
  );
  const readOnlyHistory = consultationOnly || assessmentConsultationOnly;
  const canReview =
    !readOnlyHistory &&
    access.canConfigure &&
    availability.data?.canConfigure === true &&
    [
      'Hierarchy',
      'HomogeneousGroup',
      'CompanyCharacterization',
      'Workspace',
    ].includes(table);
  const history = useQuery(
    ['sst-source-history', companyId, table, id, slot, revision],
    () =>
      sstGet(
        companyId,
        `/sst-operational/history?table=${table}&id=${encodeURIComponent(id)}&slot=${encodeURIComponent(slot)}&effectiveOn=${new Date().toISOString().slice(0, 10)}${revision ? '&revisionId=' + revision : ''}`,
      ),
    { retry: false },
  );
  const isAssessment = table === 'RiskFactorData';
  const response =
    history.isError && history.error && axios.isAxiosError(history.error)
      ? history.error.response
      : undefined;
  const hasHistoryData =
    Array.isArray(history.data?.periods) &&
    Array.isArray(history.data?.revisions);
  const hasNoHistory =
    (hasHistoryData && history.data.periods.length === 0) ||
    (response?.status === 404 &&
      response.data?.message ===
        'O cadastro ainda não possui uma condição com vigência registrada.');
  const accessDenied = response?.status === 403;
  const requiresDirectContract =
    accessDenied &&
    response.data?.message ===
      'Sem contrato direto ativo com a empresa solicitada.';
  const accessMessage = requiresDirectContract
    ? 'A consulta do histórico exige um contrato direto ativo entre a organização da sua sessão e esta empresa.'
    : 'Você não tem acesso ao histórico deste cadastro.';
  const closeButton = (
    <SModalButtons
      mt={0}
      buttons={[
        {
          text: 'Fechar',
          appearance: 'glass',
          type: 'button',
          onClick: onClose,
        },
      ]}
    />
  );

  return (
    <Dialog
      open
      onClose={onClose}
      onClick={(event) => event.stopPropagation()}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          maxHeight: 'calc(100% - 32px)',
          color: 'text.primary',
          '& .MuiTypography-root': { color: 'text.primary' },
          '& .MuiAlert-root .MuiTypography-root': { color: 'inherit' },
        },
      }}
    >
      <DialogTitle
        sx={{
          px: { xs: 8, sm: 12 },
          pt: 12,
          pb: 6,
          color: 'text.primary',
          fontWeight: 400,
        }}
      >
        {isAssessment
          ? readOnlyHistory
            ? 'Histórico da avaliação — consulta'
            : 'Histórico de vigência da avaliação'
          : readOnlyHistory
            ? 'Histórico do cadastro — consulta'
            : 'Histórico do cadastro'}
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 8, sm: 12 }, pb: 12 }}>
        {history.isLoading ? (
          <Box role="status">Consultando histórico…</Box>
        ) : hasNoHistory ? (
          <Stack spacing={4} alignItems="flex-start">
            <Alert severity="info">
              {isAssessment
                ? assessmentConsultationOnly
                  ? 'Ainda não há histórico registrado para esta avaliação.'
                  : 'Ainda não há períodos registrados para esta avaliação. O histórico começa quando uma condição de exposição é registrada com data de início.'
                : 'Ainda não há períodos de vigência registrados para este cadastro.'}
            </Alert>
            {closeButton}
          </Stack>
        ) : history.isError || !hasHistoryData ? (
          <Stack spacing={4} alignItems="flex-start">
            <Alert severity="error">
              {accessDenied
                ? accessMessage
                : 'Não foi possível consultar o histórico agora. Tente novamente.'}
            </Alert>
            <Stack direction="row" spacing={2}>
              {!accessDenied && (
                <SActionButton
                  type="button"
                  disabled={history.isFetching}
                  onClick={() => void history.refetch()}
                >
                  Tentar novamente
                </SActionButton>
              )}
              {closeButton}
            </Stack>
          </Stack>
        ) : (
          <Stack spacing={8} useFlexGap>
            <Alert severity="info">
              {readOnlyHistory
                ? isAssessment
                  ? 'Consulta das revisões preservadas desta avaliação. A empresa ou o fator não está habilitado para edição de vigência do eSocial neste contexto. Consultar não altera o cadastro nem transmite eventos.'
                  : 'Consulta das revisões e períodos preservados deste cadastro. O serviço de eSocial está desabilitado nesta empresa. Nenhuma alteração será realizada por esta consulta.'
                : 'Na data de fim de um período, passa a valer a condição seguinte. Revisões anteriores podem ser consultadas sem alterar o cadastro.'}
            </Alert>
            <TextField
              select
              label="Revisão consultada"
              value={revision}
              onChange={(e) => setRevision(e.target.value)}
            >
              <MenuItem value="">Atual</MenuItem>
              {history.data?.revisions.map((r: any) => (
                <MenuItem key={r.id} value={r.id}>
                  Revisão {r.number} — {r.reason}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Início</TableCell>
                    <TableCell>Fim</TableCell>
                    <TableCell>Condição registrada</TableCell>
                    {canReview && <TableCell>Revisão</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.data?.periods.map((p: any) => {
                    const a = p.assessmentSnapshot;
                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          {civilDateDisplay(
                            p.effectiveFrom?.slice(0, 10) || '',
                          )}
                        </TableCell>
                        <TableCell>
                          {p.effectiveTo
                            ? civilDateDisplay(p.effectiveTo.slice(0, 10))
                            : 'Em aberto'}
                        </TableCell>
                        <TableCell>
                          {p.referenceSnapshot?.name ||
                            a?.details?.source?.riskFactor?.name ||
                            a?.riskSnapshot?.name ||
                            (p.employmentSnapshot
                              ? 'Vínculo do empregado'
                              : 'Lotação')}
                          {a?.measurementRevision &&
                            ` — ${a.measurementRevision.value} ${a.measurementRevision.unit}`}
                        </TableCell>
                        {canReview && (
                          <TableCell>
                            <SActionButton
                              onClick={() =>
                                setCorrectionFrom(p.effectiveFrom?.slice(0, 10))
                              }
                            >
                              Corrigir este período
                            </SActionButton>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
            {closeButton}
          </Stack>
        )}
      </DialogContent>
      {canReview && correctionFrom && (
        <StructuralRevisionDialog
          companyId={companyId}
          target={{ table: table as StructuralTable, id }}
          action="METADATA"
          effectiveFrom={correctionFrom}
          onClose={() => setCorrectionFrom(undefined)}
          onApplied={() => {
            setCorrectionFrom(undefined);
            void history.refetch();
          }}
        />
      )}
    </Dialog>
  );
}
