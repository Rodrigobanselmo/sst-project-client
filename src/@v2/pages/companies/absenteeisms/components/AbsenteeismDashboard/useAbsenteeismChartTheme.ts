import { getContrastRatio, useTheme } from '@mui/material/styles';
export function useAbsenteeismChartTheme() {
  const theme = useTheme();
  return {
    text: { fill: theme.palette.text.primary, fontSize: 12 },
    axis: {
      ticks: {
        text: { fill: theme.palette.text.secondary, fontSize: 11 },
        line: { stroke: theme.palette.divider },
      },
      legend: { text: { fill: theme.palette.text.primary, fontSize: 13 } },
      domain: { line: { stroke: theme.palette.divider } },
    },
    grid: { line: { stroke: theme.palette.divider } },
    legends: { text: { fill: theme.palette.text.primary, fontSize: 11 } },
    tooltip: {
      container: {
        background: theme.palette.background.paper,
        color: theme.palette.text.primary,
        borderRadius: 12,
        border: `1px solid ${theme.palette.divider}`,
      },
    },
  };
}

// Labels inside a colored mark must contrast with the mark rather than the page.
export function absenteeismMarkTextColor({ color }: { color: string }) {
  return getContrastRatio(color, '#111111') >=
    getContrastRatio(color, '#ffffff')
    ? '#111111'
    : '#ffffff';
}
