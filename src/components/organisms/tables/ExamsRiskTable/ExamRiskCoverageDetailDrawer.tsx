import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { recommendationInformationTooltip } from './exam-risk-overview.util';
import { isNotAdoptedByDecision } from '@v2/services/medicine/company-exam-risk-recommendation-decision/company-exam-risk-recommendation-decision.util';
import { FC, ReactNode } from 'react';

import CloseIcon from '@mui/icons-material/Close';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Typography,
  Tooltip,
} from '@mui/material';
import {
  resolveCoverageStatusLabel,
  coverageStatusTooltips,
  formatExamAge,
  formatExamEvents,
  formatExamPeriodicity,
  formatExamSex,
} from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-display.util';
import { useFetchCompanyExamRiskCoverageDetail } from '@v2/services/medicine/company-exam-risk-coverage/hooks/useFetchCompanyExamRiskCoverageDetail';
import type { ICompanyExamRiskCoverageExamSummary } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';

type Props = {
  open: boolean;
  onClose: () => void;
  companyId: string;
  riskId: string | null;
  workspaceId?: string;
};

export const ExamBlock: FC<{
  exam: ICompanyExamRiskCoverageExamSummary;
  badge: string;
  badgeColor?: 'success' | 'warning' | 'default' | 'info';
  notesInTooltip?: boolean;
  selection?: ReactNode;
}> = ({ exam, badge, badgeColor = 'default', notesInTooltip = false, selection }) => (
  <Box
    sx={{
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: '24px',
      p: 8,
      mb: 6,
      bgcolor: 'transparent',
      color: 'text.primary',
      overflowWrap: 'anywhere',
    }}
  >
    <Box display="flex" alignItems="center" gap={4} mb={6} flexWrap="wrap">
      {selection}
      <Typography color="text.primary" fontWeight={700} fontSize={14}>
        {exam.examName}
      </Typography>
      {notesInTooltip && (
        <Tooltip title={recommendationInformationTooltip(exam.notes)}>
          <Box component="span" tabIndex={0} role="img" aria-label={recommendationInformationTooltip(exam.notes)} sx={{ display: 'inline-flex', color: 'text.secondary' }}>
            <InfoOutlinedIcon fontSize="small" />
          </Box>
        </Tooltip>
      )}
      <Chip size="small" label={badge} color={badgeColor} variant="outlined" />
    </Box>
    <Box component="dl" sx={{
      m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
      gap: 6,
      '& dt': { color: 'text.secondary', fontSize: 12, mb: 1 },
      '& dd': { color: 'text.primary', fontSize: 13, m: 0, lineHeight: 1.6 },
    }}>
      <Box sx={{ gridColumn: '1 / -1' }}>
        <Box component="dt">Eventos</Box>
        <Box component="dd">{formatExamEvents(exam.config)}</Box>
      </Box>
      {[
        ['Periodicidade', formatExamPeriodicity(exam.config)],
        ['Sexo', formatExamSex(exam.config)],
        ['Faixa etária', formatExamAge(exam.config)],
        ['Intervalo em dias', exam.config?.considerBetweenDays ?? '—'],
        ['Grau mínimo qualitativo', exam.config?.minRiskDegree ?? '—'],
        ['Grau mínimo quantitativo', exam.config?.minRiskDegreeQuantity ?? '—'],
      ].map(([label, value]) => (
        <Box key={String(label)}>
          <Box component="dt">{label}</Box>
          <Box component="dd">{value}</Box>
        </Box>
      ))}
    </Box>
    {isNotAdoptedByDecision(exam) && (
      <Typography variant="caption" color="text.secondary" display="block">
        Motivo: {exam.nonAdoptionDecision?.reason || 'não informado'}
      </Typography>
    )}
    {!notesInTooltip && exam.notes?.length ? (
      <Typography variant="caption" color="text.secondary" display="block" mt={6}>
        Observações: {exam.notes.join(' · ')}
      </Typography>
    ) : null}
  </Box>
);

export const ExamRiskCoverageDetailDrawer: FC<Props> = ({
  open,
  onClose,
  companyId,
  riskId,
  workspaceId,
}) => {
  const { data, isLoading, isError } = useFetchCompanyExamRiskCoverageDetail(
    {
      companyId,
      riskId: riskId || '',
      workspaceId,
      onlyPcmso: true,
    },
    open && Boolean(companyId) && Boolean(riskId),
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: {
        width: { xs: '100%', sm: 600 }, maxWidth: '100vw',
        p: { xs: 8, sm: 12 }, boxSizing: 'border-box',
        color: 'text.primary', backgroundImage: 'none',
        borderRadius: { xs: 0, sm: '24px 0 0 24px' },
        '& .MuiChip-root': { borderRadius: '999px', height: 'auto', minHeight: 24, '& .MuiChip-label': { whiteSpace: 'normal', py: 1 } },
        '& .MuiAlert-root': { borderRadius: '24px', p: 8 },
      } }}
    >
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={6} mb={10}>
        <Box pr={1}>
          <Typography color="text.primary" variant="h6" fontSize={18} fontWeight={700}>
            Cobertura de exames
            {data?.riskName ? ` — ${data.riskName}` : ''}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Comparação read-only: Biblioteca recomenda; a empresa decide.
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Fechar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {isLoading && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress size={28} />
        </Box>
      )}

      {isError && (
        <Alert severity="error">Não foi possível carregar o detalhe da cobertura.</Alert>
      )}

      {!isLoading && data && (
        <Box>
          <Box mb={10}>
            <Typography color="text.primary" variant="body2">
              Grupo: {data.riskGroup.name}
              {data.riskSubgroup ? ` · Subgrupo: ${data.riskSubgroup.name}` : ''}
            </Typography>
            <Typography color="text.primary" variant="body2" fontWeight={600} mt={6}>
              Situação: {resolveCoverageStatusLabel(data)}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              {coverageStatusTooltips[data.coverageStatus]}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, mt: 6 }}>
              {[
                ['Adotados', data.adoptedCount],
                ['Recomendados', data.recommendedCount],
                ['Não adotados por decisão', data.notAdoptedCount ?? 0],
                ['Pendentes', data.missingCount],
                ['Locais', data.localOnlyCount],
              ].map(([label, count]) => (
                <Chip key={String(label)} variant="outlined" label={`${label}: ${count}`} />
              ))}
            </Box>
          </Box>

          <Divider sx={{ mb: 8 }} />

          <Typography color="text.primary" variant="subtitle2" fontWeight={700} mb={6}>
            Exames adotados pela empresa
          </Typography>
          {data.adoptedExams.length === 0 ? (
            <Typography variant="body2" color="text.secondary" mb={2}>
              Nenhum exame vinculado atualmente.
            </Typography>
          ) : (
            data.adoptedExams.map((exam) => (
              <ExamBlock
                key={`adopted-${exam.examId}-${exam.linkId ?? 0}`}
                exam={exam}
                badge={
                  exam.isRecommendedByLibrary
                    ? 'Recomendado pela Biblioteca'
                    : 'Exclusivamente local'
                }
                badgeColor={exam.isRecommendedByLibrary ? 'success' : 'warning'}
              />
            ))
          )}

          <Divider sx={{ my: 10 }} />

          <Typography color="text.primary" variant="subtitle2" fontWeight={700} mb={6}>
            Recomendações da Biblioteca
          </Typography>
          {data.recommendedExams.length === 0 ? (
            <Typography variant="body2" color="text.secondary" mb={2}>
              Não há regra ACTIVE aplicável a este risco.
            </Typography>
          ) : (
            data.recommendedExams.map((exam) => (
              <ExamBlock
                key={`rec-${exam.examId}`}
                exam={exam}
                badge={exam.isAdopted ? 'Já incorporado' : isNotAdoptedByDecision(exam) ? 'Não adotado por decisão da empresa' : 'Pendente'}
                badgeColor={exam.isAdopted ? 'success' : isNotAdoptedByDecision(exam) ? 'info' : 'warning'}
              />
            ))
          )}

          <Alert severity="info" sx={{ mt: 10 }}>
            Biblioteca SimpleSST recomenda; a empresa decide. Use “Adotar exames recomendados”
            na expansão do fator de risco para criar vínculos com
            pré-visualização e confirmação. A IA permanece opcional e não cria
            vínculos automaticamente.
          </Alert>
        </Box>
      )}
    </Drawer>
  );
};
