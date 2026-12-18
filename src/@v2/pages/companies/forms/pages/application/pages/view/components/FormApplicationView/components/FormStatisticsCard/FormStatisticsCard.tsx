import React from 'react';
import PrivacyTipOutlinedIcon from '@mui/icons-material/PrivacyTipOutlined';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';

import GroupIcon from '@mui/icons-material/Group';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';

import { Box, CircularProgress, Tooltip } from '@mui/material';

interface StatisticsCardProps {
  companyId?: string;
  showRiskMinimum?: boolean;
  totalAnswers: number;
  respondedParticipantsCount?: number;
  totalParticipants: number;
  estimatedParticipants?: number | null;
  averageTimeSpent: number | null;
  participationGoal?: number;
  isShareableLink: boolean;
}

export const FormStatisticsCard: React.FC<StatisticsCardProps> = ({
  companyId,
  showRiskMinimum = false,
  totalAnswers,
  respondedParticipantsCount,
  totalParticipants,
  estimatedParticipants,
  averageTimeSpent,
  participationGoal,
  isShareableLink,
}) => {
  const privacy = useQuery(
    ['frps-external-authorizations', companyId],
    async () =>
      (await api.get(`v2/companies/${companyId}/frps-privacy/authorizations`))
        .data,
    {
      enabled: Boolean(companyId && showRiskMinimum),
      retry: false,
      refetchOnWindowFocus: true,
    },
  );
  const riskMinimum = privacy.isError
    ? undefined
    : privacy.data?.currentMinimum;
  const campaignRespondedCount = isShareableLink
    ? totalAnswers
    : (respondedParticipantsCount ?? totalAnswers);
  const countLabel = isShareableLink ? 'Respostas' : 'Responderam';
  const goalCountLabel = isShareableLink
    ? 'respostas da meta'
    : 'respondentes da meta';

  const formatTime = (seconds: number | null): string => {
    if (seconds === null || seconds === 0) return '-';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  };

  const participants = isShareableLink
    ? (estimatedParticipants ?? 0)
    : totalParticipants;

  const calculateGoalParticipants = () => {
    if (!participationGoal || participants === 0) return 0;
    return Math.ceil((participants * participationGoal) / 100);
  };

  const calculateProgressPercentage = () => {
    if (!participationGoal || goalParticipants === 0) return 0;
    return Math.min((campaignRespondedCount / goalParticipants) * 100, 100);
  };

  const goalParticipants = calculateGoalParticipants();
  const progressPercentage = calculateProgressPercentage();
  const remainingForGoal = Math.max(
    0,
    goalParticipants - campaignRespondedCount,
  );

  const itemSx = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontSize: 18,
    fontWeight: 500,
    lineHeight: 1.6,
    color: 'text.primary',
    minWidth: 0,
  };
  const iconSx = { fontSize: 24, color: 'text.secondary' };
  return (
    <Box
      component="span"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'minmax(0, 1.6fr) minmax(0, 1.6fr) minmax(0, 1fr)' },
        alignItems: 'center',
        px: '16px',
        columnGap: 4,
        rowGap: 6,
      }}
    >
      <Box component="span" sx={itemSx}>
        <GroupIcon sx={iconSx} />
        {isShareableLink && !estimatedParticipants ? '—' : participants.toLocaleString('pt-BR')}{' '}
        {isShareableLink ? 'participantes previstos' : 'participantes'}
      </Box>
      <Box component="span" sx={itemSx}>
        <InsertChartIcon sx={iconSx} />
        {campaignRespondedCount.toLocaleString('pt-BR')} {countLabel.toLowerCase()}
      </Box>
      {!!participationGoal && (!isShareableLink || !!estimatedParticipants) && (
        <Tooltip
          arrow
          describeChild
          title={`${campaignRespondedCount}/${goalParticipants} ${goalCountLabel}. Faltam ${remainingForGoal} para atingir ${participationGoal}%`}
        >
          <Box component="span" tabIndex={0} sx={itemSx}>
            <CircularProgress
              variant="determinate"
              value={progressPercentage}
              size={24}
              sx={{ color: 'success.main' }}
            />
            {Math.round(progressPercentage)}% da meta
          </Box>
        </Tooltip>
      )}
      <Box component="span" sx={{ ...itemSx, gridColumn: { md: 1 }, gridRow: { md: 2 } }}>
        <AccessTimeIcon sx={iconSx} />
        {formatTime(averageTimeSpent)} · tempo médio
      </Box>
      <Box component="span" sx={{ ...itemSx, gridColumn: { md: 2 }, gridRow: { md: 2 } }}>
        <LinkOutlinedIcon sx={iconSx} />
        Acesso: {isShareableLink ? 'Público por link' : 'Identificação exigida'}
      </Box>
      {showRiskMinimum && (
        <Tooltip
          arrow
          describeChild
          title={
            riskMinimum
              ? 'Mínimo de respondentes válidos configurado para fatores de risco da empresa. Com identidade protegida, aplicam-se as regras específicas da política de privacidade. Solicitações pendentes não alteram este valor.'
              : 'O mínimo vigente ainda não está disponível. Nenhum valor padrão foi presumido.'
          }
        >
          <Box component="span" tabIndex={0} sx={{ ...itemSx, gridColumn: { md: 3 }, gridRow: { md: 2 } }}>
            <PrivacyTipOutlinedIcon sx={iconSx} />
            {riskMinimum
              ? `FRPS: mín. ${riskMinimum} ${riskMinimum === 1 ? 'respondente' : 'respondentes'}`
              : privacy.isError
                ? 'FRPS: mínimo indisponível'
                : 'FRPS: consultando mínimo…'}
          </Box>
        </Tooltip>
      )}
    </Box>
  );
};
