import React from 'react';

import GroupIcon from '@mui/icons-material/Group';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';

import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { Box, CircularProgress, Tooltip } from '@mui/material';

interface StatisticsCardProps {
  totalAnswers: number;
  respondedParticipantsCount?: number;
  totalParticipants: number;
  estimatedParticipants?: number | null;
  averageTimeSpent: number | null;
  participationGoal?: number;
  isShareableLink: boolean;
}

export const FormStatisticsCard: React.FC<StatisticsCardProps> = ({
  totalAnswers,
  respondedParticipantsCount,
  totalParticipants,
  estimatedParticipants,
  averageTimeSpent,
  participationGoal,
  isShareableLink,
}) => {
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

  const cardSx = {
    px: 6,
    py: 3,
    minHeight: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  };

  return (
    <SFlex direction="column" gap={4}>
      <SFlex gap={3} flexWrap="wrap" align="center">
        <SPaper className="polished-form-panel" sx={cardSx}>
          <SFlex direction="row" gap={4} px={2} align="center">
            <InsertChartIcon sx={{ fontSize: 26, color: 'primary.main' }} />
            <SFlex direction="row" gap={2} align="center">
              <SText
                sx={{ fontSize: 18, fontWeight: 500, color: 'text.primary' }}
              >
                {campaignRespondedCount}
              </SText>
              <SText sx={{ fontSize: 14, color: 'text.primary' }}>
                {countLabel}
              </SText>
            </SFlex>
          </SFlex>
        </SPaper>

        <SPaper className="polished-form-panel" sx={cardSx}>
          <SFlex direction="row" gap={4} px={2} align="center">
            <GroupIcon sx={{ fontSize: 26, color: '#1976d2' }} />
            <SFlex direction="row" gap={2} align="center">
              <SText
                sx={{ fontSize: 18, fontWeight: 500, color: 'text.primary' }}
              >
                {isShareableLink && !estimatedParticipants ? '—' : participants}
              </SText>
              <SText sx={{ fontSize: 14, color: 'text.primary' }}>
                {isShareableLink ? 'Participantes previstos' : 'Participantes'}
              </SText>
            </SFlex>
          </SFlex>
        </SPaper>

        {!!participationGoal &&
          (!isShareableLink || !!estimatedParticipants) && (
            <Tooltip
              arrow
              describeChild
              title={
                <Box>
                  <Box>
                    {campaignRespondedCount}/{goalParticipants} {goalCountLabel}
                  </Box>
                  <Box>
                    Faltam {remainingForGoal} para atingir {participationGoal}%
                  </Box>
                </Box>
              }
            >
              <SPaper className="polished-form-panel" sx={cardSx} tabIndex={0}>
                <SFlex
                  direction="row"
                  gap={3}
                  px={1}
                  align="center"
                  justify="center"
                >
                  <Box
                    sx={{
                      position: 'relative',
                      display: 'inline-flex',
                      flexShrink: 0,
                    }}
                  >
                    <CircularProgress
                      variant="determinate"
                      value={100}
                      size={22}
                      thickness={8}
                      sx={{
                        color: 'action.selected',
                        position: 'absolute',
                      }}
                    />
                    <CircularProgress
                      variant="determinate"
                      value={progressPercentage}
                      size={22}
                      thickness={8}
                      sx={{
                        color: '#4caf50',
                      }}
                    />
                  </Box>
                  <SText
                    sx={{
                      fontSize: 18,
                      fontWeight: 500,
                      color: 'text.primary',
                      textAlign: 'left',
                    }}
                  >
                    {Math.round(progressPercentage)}% da meta
                  </SText>
                </SFlex>
              </SPaper>
            </Tooltip>
          )}

        <SPaper className="polished-form-panel" sx={cardSx}>
          <SFlex direction="row" gap={4} px={2} align="center">
            <AccessTimeIcon sx={{ fontSize: 26, color: 'tag.edit' }} />
            <SFlex direction="row" gap={2} align="center">
              <SText
                sx={{ fontSize: 18, fontWeight: 500, color: 'text.primary' }}
              >
                {formatTime(averageTimeSpent)}
              </SText>
              <SText sx={{ fontSize: 14, color: 'text.primary' }}>
                Tempo Médio
              </SText>
            </SFlex>
          </SFlex>
        </SPaper>
        <SPaper className="polished-form-panel" sx={cardSx}>
          <SFlex direction="row" gap={4} px={2} align="center">
            <LinkOutlinedIcon sx={{ fontSize: 26, color: 'text.secondary' }} />
            <SText sx={{ fontSize: 14, color: 'text.primary' }}>
              Acesso:{' '}
              {isShareableLink ? 'Público por link' : 'Identificação exigida'}
            </SText>
          </SFlex>
        </SPaper>
      </SFlex>
    </SFlex>
  );
};
