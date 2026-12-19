import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const STBoxChildren = styled(Box)`
  flex: 1;
  position: relative;
  overflow: auto;

  /* The navigation frame owns its offset from the header. Page containers
     must not add a second, route-dependent top inset above that frame. */
  & :has([data-company-navigation-frame]) {
    padding-top: 0 !important;
    margin-top: 0 !important;
  }

  &::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  &::-webkit-scrollbar-track {
    width: 10px;
    height: 10px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.palette.grey[500]};
    border-radius: 24px;
  }
`;
