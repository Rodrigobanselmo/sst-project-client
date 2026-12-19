import { Box } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

import { getPageCanvasBackground } from 'configs/theme/semantic-surfaces';

interface STGridBoxProps {
  ai_chat_width?: number;
}

export const STGridBox = styled(Box)<STGridBoxProps>`
  display: grid;
  grid-template-rows: 1fr;
  grid-template-columns: fit-content(0px) 1fr ${(props) =>
      props.ai_chat_width ? `${props.ai_chat_width}px` : '0px'};
  height: 100vh;
  column-gap: 0;
  row-gap: 0;
  background-color: ${(props) =>
    getPageCanvasBackground(
      props.theme.palette.mode,
      props.theme.palette.background.default,
    )};
  transition: grid-template-columns 0.3s ease;
`;

export const STBoxSidebar = styled(Box)`
  grid-row: 1 / 3;
  grid-column: 1;
  background-color: ${(props) => props.theme.palette.sidebar.background};
  border-right: 1px solid
    ${({ theme }) =>
      theme.palette.mode === 'light'
        ? alpha(theme.palette.text.primary, 0.08)
        : alpha(theme.palette.common.white, 0.08)};
  box-shadow: ${({ theme }) =>
    theme.palette.mode === 'light' ? '2px 0 4px rgba(20,25,32,0.025)' : 'none'};
  position: relative;
  z-index: 1;
`;

export const STBoxContent = styled(Box)`
  flex-flow: column;
  display: flex;
  overflow: hidden;
  background-color: ${(props) =>
    getPageCanvasBackground(
      props.theme.palette.mode,
      props.theme.palette.background.default,
    )};
  border: none;
  border-radius: 0;
  box-shadow: none;
  outline: none;
`;

export const STBoxAIChat = styled(Box)`
  grid-row: 1 / 3;
  grid-column: 3;
  background-color: ${(props) => props.theme.palette.background.dark};
  overflow: hidden;
  padding-left: 5px;
`;
