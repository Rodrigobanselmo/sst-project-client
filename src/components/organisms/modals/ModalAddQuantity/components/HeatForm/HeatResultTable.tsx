import { heatTechnicalColor } from './heat-technical-color';
import React from 'react';
import { Box, Typography } from '@mui/material';
export const fmt = (n: number) =>
  n.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
export const unit = (n: number | null, u: string) =>
  n == null ? 'Pendente' : fmt(n) + ' ' + u;

export function HeatResultTable({ rows }: { rows: string[][] }) {
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        overflowWrap: 'anywhere',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {rows.map(([label, text]) => {
        const highlight =
          [
            'IBUTG considerado',
            'Limite de exposição',
            'Nível de ação',
          ].includes(label) && text !== 'Pendente';
        return (
          <Box
            key={label}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 2,
              py: 1,
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Typography component="dt">{label}</Typography>
            <Typography
              component="dd"
              sx={{ m: 0, ml: 'auto', textAlign: 'right', minWidth: 0 }}
            >
              {highlight ? (
                <Box
                  component="strong"
                  sx={{ color: heatTechnicalColor, fontWeight: 700 }}
                >
                  {text}
                </Box>
              ) : (
                text
              )}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
