import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { IconButton, Tooltip } from '@mui/material';
import {
  Box,
  Typography,
} from '@mui/material';

import { SPaper } from '@v2/components/atoms/SPaper/SPaper';

import type { ExecutiveIndicatorsDistribution } from '../../helpers/buildExecutiveIndicatorsDistribution.util';
import type { FormChartType } from '../../helpers/form-chart-type.types';
import { FormChartDistributionView } from '../FormChartDistributionView/FormChartDistributionView';

type ExecutiveIndicatorsDistributionProps = {
  level?: 'scales' | 'dimensions' | 'questions';
  onLevelChange?: (level: 'scales' | 'dimensions' | 'questions') => void;
  distribution: ExecutiveIndicatorsDistribution;
  chartType: FormChartType;
  onChartTypeChange: (chartType: FormChartType) => void;
};

export const ExecutiveIndicatorsDistributionSection = ({
  distribution,
  chartType,
}: ExecutiveIndicatorsDistributionProps) => {
  const chartRows = distribution.rows.map((row) => ({
    id: row.bandId,
    label: row.name,
    count: row.count,
    percentage: row.percentage,
    color: row.color,
  }));

  const totalIndicators = distribution.totalIndicators;

  return (
    <SPaper
      shadow={false}
      sx={{
        p: { xs: 6, sm: 8 },
        borderRadius: 2,
        border: 0,
        boxShadow: 'none',
        backgroundColor: 'transparent',
      }}
    >

      {totalIndicators === 0 ? (
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Nenhum indicador disponível para o recorte atual.
        </Typography>
      ) : (
        <>
          <FormChartDistributionView
            rows={chartRows}
            totalAnswers={totalIndicators}
            countLabel="indicadores"
            chartType={chartType}
            height={300}
            showLegend={false}
            largeTypography
            barLabelFontSize={22}
          />
          <Box sx={{ mt: 3 }}>
            {distribution.rows.map((row) => (
              <Typography
                key={row.bandId}
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2, fontSize: 18, lineHeight: 1.6, display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <Box component="span" aria-hidden sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: row.color, flexShrink: 0 }} />
                {row.name} — {row.percentage}% ({row.count}{' '}
                {row.count === 1 ? 'indicador' : 'indicadores'})
              </Typography>
            ))}
            <Typography color="text.primary" sx={{ fontSize: 18, fontWeight: 600, mt: 3 }}>
              Total: {totalIndicators} {totalIndicators === 1 ? 'indicador' : 'indicadores'}
            </Typography>
            <Tooltip title="Distribuição dos indicadores calculados no recorte atual, classificados conforme as faixas de qualidade. Não representa média geral nem nota única da empresa." arrow>
              <IconButton size="small" aria-label="Sobre a distribuição dos indicadores" sx={{ color: 'text.secondary', mt: 2 }}>
                <InfoOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </>
      )}
    </SPaper>
  );
};
