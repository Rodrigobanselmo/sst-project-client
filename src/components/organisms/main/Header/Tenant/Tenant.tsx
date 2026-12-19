import { styled } from '@mui/material';
import Box, { BoxProps } from '@mui/material/Box';

/** Chip shell compartilhado (empresa / estabelecimento no header). */
export const STBox = styled((props: BoxProps) => (
  <Box data-header-chip-shell="true" {...props} />
))`
  align-items: center;
  padding: 3px 7px;
  padding-right: 10px;
  -webkit-box-shadow: ${(props) =>
    props.theme.palette.mode === 'dark'
      ? 'none'
      : '1px 1px 2px 1px rgba(0, 0, 0, 0.05)'};
  box-shadow: ${(props) =>
    props.theme.palette.mode === 'dark'
      ? 'none'
      : '1px 1px 2px 1px rgba(0, 0, 0, 0.05)'};
  background-color: ${(props) =>
    props.theme.palette.mode === 'dark'
      ? props.theme.palette.background.box
      : props.theme.palette.background.paper};
  cursor: pointer;

  border-radius: 8px;
  border: 1px solid;
  border-color: ${(props) =>
    props.theme.palette.mode === 'dark'
      ? props.theme.palette.divider
      : props.theme.palette.grey[300]};

  &:hover,
  &:focus-within {
    border-color: ${(props) => props.theme.palette.primary.main};
  }

  .MuiOutlinedInput-root,
  .MuiInputBase-root {
    background-color: transparent !important;
    box-shadow: none !important;
    outline: none;
  }

  .MuiOutlinedInput-notchedOutline,
  fieldset,
  .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline,
  .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline,
  .MuiOutlinedInput-root.Mui-focused:hover .MuiOutlinedInput-notchedOutline {
    border: none !important;
    border-width: 0 !important;
    border-color: transparent !important;
  }

  .MuiInputBase-input:focus,
  .MuiInputBase-input:focus-visible {
    outline: none;
  }
`;
