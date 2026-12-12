import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { Link, LinkProps } from '@mui/material';

interface LinkStyleProps extends LinkProps {
  is_active?: boolean;
}

export const StyledNavImage = styled('img')<{
  open: number;
  type?: 'cat' | 'esocial';
}>`
  height: 25px;
  width: 24px;
  object-position: 4px;
  object-fit: cover;
  transition: width 0.6s ease;

  ${(props) =>
    props.open &&
    css`
      object-position: 0px;
      width: 100%;
    `};

  ${(props) =>
    props.type == 'cat' &&
    css`
      object-position: 4px;
      margin-left: -1px;
      margin-right: -5px;
      height: 14px;
      width: 25px;
      object-fit: contain;
    `};

  ${(props) =>
    props.type == 'cat' &&
    props.open &&
    css`
      margin-right: -2px;
      margin-left: -4px;
    `};

  ${(props) =>
    props.type == 'esocial' &&
    css`
      object-position: 5px;
      margin-left: -1px;
      margin-right: -7px;
      height: 25px;
      width: 25px;
      object-fit: fill;
      object-fit: cover;
    `};

  ${(props) =>
    props.type == 'esocial' &&
    props.open &&
    css`
      margin-right: -2px;
      margin-left: -4px;
    `};
`;

export const LinkStyle = styled(Link)<LinkStyleProps>`
  width: ${({ theme }) => theme.mixins.openSideBarWidth};
  box-sizing: border-box;
  flex-shrink: 0;
  border-left: 3px solid transparent;
  align-items: center;
  transition: background-color 0.3s ease;
  display: flex;
  text-decoration: none;

  &:hover {
    background-color: ${({ theme }) => theme.palette.action.hover};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.primary.main};
    outline-offset: -2px;
  }

  p {
    color: ${({ theme }) => theme.palette.text.medium};
  }
  svg {
    color: ${({ theme }) =>
      theme.palette.mode === 'dark'
        ? theme.palette.text.secondary
        : theme.palette.text.medium};
  }
  ${(props) =>
    props.is_active &&
    props.theme.palette.mode === 'dark' &&
    css`
      box-sizing: border-box;
      border-left: 3px solid ${props.theme.palette.primary.main};
      background-color: ${props.theme.palette.mainBlur[5]};
      background-image: none;
      p {
        color: ${props.theme.palette.primary.main};
      }
      svg {
        color: ${props.theme.palette.primary.main};
      }

      &:hover {
        background-color: ${props.theme.palette.action.hover};
        filter: none;
      }
    `}
  ${(props) =>
    props.is_active &&
    props.theme.palette.mode === 'light' &&
    css`
      box-sizing: border-box;
      border-left: 3px solid ${props.theme.palette.primary.main};
      background-color: ${props.theme.palette.primary.identityBackground};
      background-image: none;
      p {
        color: ${props.theme.palette.primary.identityOn};
      }
      svg {
        color: ${props.theme.palette.primary.identityOn};
      }

      &:hover {
        background-color: ${props.theme.palette.primary
          .identityBackgroundHover};
        filter: none;
      }
    `}
`;
