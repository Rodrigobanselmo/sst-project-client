import { css } from '@emotion/react';
import { Box, styled } from '@mui/material';

export const STRelativeBox = styled(Box)<{ nav?: number }>`
  position: relative;
  border: 1px solid;
  border-color: ${(props) => props.theme.palette.divider};
  background-color: ${(props) => props.theme.palette.background.default};
  border-radius: 20px;
  max-height: 100%;
  overflow-y: auto;
  width: 100%;
  min-width: 0;
  min-height: 0;
  flex: 1;

  ${(props) =>
    props.nav &&
    css`
      flex: 0 0 auto;
      min-width: ${props.theme.spacing(150)};
      max-width: ${props.theme.spacing(150)};
      @media (max-width: 899px) {
        min-width: 100%;
        max-width: 100%;
        height: 210px;
        flex-shrink: 0;
      }
      background-color: ${props.theme.palette.background.paper};
    `};
`;
