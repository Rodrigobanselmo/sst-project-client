import { examRiskViewCopy } from './exam-risk-view-copy';
import { FC } from 'react';

import { Box, ButtonBase, Paper, Tooltip, Typography } from '@mui/material';
import type {
  ExamRiskCoverageDecisionCounts,
  ExamRiskCoverageFilter,
} from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-decision.util';

type Props = {
  activeFilter: ExamRiskCoverageFilter;
  onFilterChange: (filter: ExamRiskCoverageFilter) => void;
  counts: ExamRiskCoverageDecisionCounts | undefined;
  isLoading?: boolean;
  establishmentScoped?: boolean;
};

const SummaryCard: FC<{
  active: boolean;
  onClick: () => void;
  title: string;
  value: number | string;
  tooltip?: string;
  accent?: string;
}> = ({ title, value, tooltip, accent, active, onClick }) => {
  const card = (
    <Paper
      component={ButtonBase}
      onClick={onClick}
      aria-pressed={active}
      variant="outlined"
      sx={{
        px: 6,
        py: 4,
        minHeight: 36,
        display: 'inline-flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        textAlign: 'left',
        alignSelf: 'stretch',
        bgcolor: 'transparent',
        borderColor: active ? 'primary.main' : 'divider',
        boxShadow: 0,
        '&:hover': { bgcolor: 'transparent', borderColor: 'primary.main' },
        '&.Mui-focusVisible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
        },
        flex: '0 1 auto',
        minWidth: 0,
        borderTopWidth: 3,
        borderTopStyle: 'solid',
        borderTopColor: accent ?? 'divider',
      }}
    >
      <Typography component="span" variant="body2" color="text.primary">
        {title}: <Box component="span" sx={{ fontWeight: 600 }}>{value}</Box>
      </Typography>
    </Paper>
  );

  return tooltip ? <Tooltip describeChild title={tooltip}>{card}</Tooltip> : card;
};

export const ExamRiskCoverageSummaryCards: FC<Props> = ({
  activeFilter,
  onFilterChange,
  counts,
  isLoading,
  establishmentScoped = true,
}) => {

  return (
    <Box display="flex" flexDirection="column" gap={0.75} mt={1} mb={1}>
      <Tooltip title={establishmentScoped
        ? 'Os indicadores seguem o estabelecimento selecionado no topo da página.'
        : 'Os indicadores consideram todos os estabelecimentos no filtro atual de caracterização.'}>
        <Typography variant="caption" color="text.secondary" tabIndex={0} sx={{ alignSelf: 'flex-start' }}>
          Indicadores de cobertura
        </Typography>
      </Tooltip>
      <Box display="flex" gap={1.5} flexWrap="wrap">
        <SummaryCard
          title="Riscos analisados"
          active={activeFilter === 'analyzed'}
          onClick={() => onFilterChange('analyzed')}
          tooltip={examRiskViewCopy.analyzed.description}
          value={isLoading ? '…' : (counts?.analyzed ?? 0)}
          accent="#1976d2"
        />
        <SummaryCard
          title="Cobertura completa"
          active={activeFilter === 'complete'}
          onClick={() => onFilterChange('complete')}
          tooltip={examRiskViewCopy.complete.description}
          value={isLoading ? '…' : (counts?.complete ?? 0)}
          accent="#2e7d32"
        />
        <SummaryCard
          title="Recomendações disponíveis"
          active={activeFilter === 'recommendationAvailable'}
          onClick={() => onFilterChange('recommendationAvailable')}
          value={isLoading ? '…' : (counts?.recommendationAvailable ?? 0)}
          tooltip="Riscos com recomendação da Biblioteca SimpleSST ainda não adotada pela empresa."
          accent="#d32f2f"
        />
        <SummaryCard
          title="Cobertura incompleta"
          active={activeFilter === 'partiallyAdopted'}
          onClick={() => onFilterChange('partiallyAdopted')}
          tooltip={examRiskViewCopy.partiallyAdopted.description}
          value={isLoading ? '…' : (counts?.partiallyAdopted ?? 0)}
          accent="#ed6c02"
        />
        <SummaryCard
          title="Sem recomendação"
          active={activeFilter === 'noLibraryRecommendation'}
          onClick={() => onFilterChange('noLibraryRecommendation')}
          tooltip={examRiskViewCopy.noLibraryRecommendation.description}
          value={isLoading ? '…' : (counts?.noLibraryRecommendation ?? 0)}
          accent="#9e9e9e"
        />
        <SummaryCard
          title="Exclusivamente locais"
          active={activeFilter === 'localOnly'}
          onClick={() => onFilterChange('localOnly')}
          tooltip={examRiskViewCopy.localOnly.description}
          value={isLoading ? '…' : (counts?.localOnly ?? 0)}
          accent="#f57c00"
        />
        <SummaryCard
          title="Sem nenhum exame adotado"
          active={activeFilter === 'recommendedWithoutAdoptedExam'}
          onClick={() => onFilterChange('recommendedWithoutAdoptedExam')}
          value={isLoading ? '…' : (counts?.recommendedWithoutAdoptedExam ?? 0)}
          tooltip="Pode coincidir com “Recomendações disponíveis” quando existem recomendações e nenhum exame adotado."
          accent="#c62828"
        />
      </Box>
    </Box>
  );
};
