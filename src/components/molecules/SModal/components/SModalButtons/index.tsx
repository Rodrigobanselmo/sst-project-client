import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { modalActionAppearance } from './appearance';
import { FC } from 'react';

import { Box } from '@mui/material';

import SArrowNextIcon from 'assets/icons/SArrowNextIcon';

import { IdsEnum } from 'core/enums/ids.enums';
import { useModal } from 'core/hooks/useModal';

import { SButton } from '../../../../atoms/SButton';
import { IModalButton, SModalHeaderProps } from './types';

export const SModalButtons: FC<{ children?: any } & SModalHeaderProps> = ({
  buttons = [{} as IModalButton, {} as IModalButton],
  modalName,
  onClose: close,
  loading,
  children,
  ...props
}) => {
  const { onCloseModal } = useModal();

  const onClose = () => {
    if (modalName) onCloseModal(modalName);
    if (close) close();
  };

  return (
    <Box
      mt={8}
      display="flex"
      width="100%"
      justifyContent="flex-end"
      gap={5}
      flexWrap="wrap"
      {...props}
    >
      {children}
      {buttons.map(
        (
          {
            text,
            appearance,
            variant,
            arrowBack,
            arrowNext,
            shadow,
            xsmall,
            color,
            ...buttonProps
          },
          index,
        ) => {
          const isFirst = index === 0;
          const isLast = index === buttons.length - 1;
          const label = text || (isFirst ? 'Cancelar' : 'Confirmar');
          // Keep explicit semantic/destructive colors; company branding uses the standard weights.
          const semantic = color && color !== 'primary' && color !== 'inherit';
          const ButtonComponent = semantic ? SButton : SActionButton;
          return (
            <ButtonComponent
              loading={loading && isLast}
              key={`${index}-button`}
              {...(semantic
                ? {
                    color,
                    variant:
                      variant ||
                      (isFirst
                        ? ('outlined' as const)
                        : ('contained' as const)),
                    shadow,
                    xsmall,
                  }
                : {
                    appearance: modalActionAppearance({
                      text: label,
                      arrowBack,
                      primary:
                        isLast &&
                        (!isFirst ||
                          buttonProps.type === 'submit' ||
                          arrowNext === true),
                      appearance,
                    }),
                  })}
              style={{ minWidth: 100 }}
              {...(isFirst && { id: IdsEnum.CANCEL_BUTTON })}
              {...buttonProps}
              onClick={
                buttonProps.type === 'submit'
                  ? buttonProps.onClick
                  : (buttonProps.onClick ?? onClose)
              }
            >
              {arrowBack && (
                <SArrowNextIcon
                  sx={{
                    fontSize: 13,
                    mr: 2,
                    ml: -4,
                    transform: 'rotate(180deg)',
                  }}
                />
              )}
              {label}
              {arrowNext && (
                <SArrowNextIcon sx={{ fontSize: 13, ml: 1, mr: -2 }} />
              )}
            </ButtonComponent>
          );
        },
      )}
    </Box>
  );
};
