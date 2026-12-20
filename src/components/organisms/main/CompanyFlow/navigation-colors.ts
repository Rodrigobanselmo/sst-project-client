import { Theme } from '@mui/material/styles';
import chroma from 'chroma-js';

/** Mantém a cor da empresa legível sobre as superfícies claras da navegação. */
export function getCompanyNavigationColor(theme: Theme): string {
  const brand = theme.palette.primary.main;
  if (theme.palette.mode === 'dark') return brand;
  const paper = theme.palette.background.paper;
  const surfaces = [
    paper,
    theme.palette.background.default,
    chroma.mix(paper, brand, 0.12, 'rgb').hex(),
    chroma.mix(paper, brand, 0.24, 'rgb').hex(),
    theme.palette.primary.softBackground,
    theme.palette.primary.softBackgroundHover,
  ];
  let color = chroma(brand);
  for (let step = 0; step < 30; step++) {
    if (surfaces.every((surface) => chroma.contrast(color, surface) >= 4.5))
      return color.hex();
    color = color.darken(0.2);
  }
  return color.hex();
}

/** Stronger current destination, while ancestors retain their translucent trail. */
export const currentNavigationItemSx = {
  '&&&&[data-nav-current="true"]': {
    color: getCompanyNavigationColor,
    borderColor: getCompanyNavigationColor,
    backgroundColor: (theme: Theme) =>
      theme.palette.mode === 'dark'
        ? theme.palette.common.black
        : theme.palette.primary.softBackground,
    backgroundImage: 'none',
    backdropFilter: 'none',
    '&:hover': {
      backgroundColor: (theme: Theme) =>
        theme.palette.mode === 'dark'
          ? theme.palette.common.black
          : theme.palette.primary.softBackgroundHover,
    },
  },
} as const;
