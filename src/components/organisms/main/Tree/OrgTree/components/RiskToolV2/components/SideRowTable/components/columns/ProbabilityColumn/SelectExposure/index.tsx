import { neutralRiskTagSx } from '../../../../../risk-tool-neutral-tag.styles';
import { FC, useRef } from 'react';

import SText from 'components/atoms/SText';

import { STagButton } from 'components/atoms/STagButton';
import { SPopperArrow } from 'components/molecules/SPopperArrow';
import {
  ElectricalExposureDefinition,
  ExposureTypeArray,
  ExposureTypeMap,
} from 'core/enums/exposure.enum';
import { useDisclosure } from 'core/hooks/useDisclosure';
import { StackStyled } from './styles';
import { ISelectExposureProps } from './types';

export const SelectExposure: FC<ISelectExposureProps> = ({
  exposure,
  onSelect,
  electrical,
  explosives,
}) => {
  const anchorEl = useRef<null | HTMLDivElement>(null);
  const { isOpen, toggle, close } = useDisclosure();

  return (
    <>
      <STagButton
        ref={anchorEl}
        onClick={toggle}
        text={exposure ? ExposureTypeMap[exposure].name : 'Tipo de exposição'}
        mt={4}
        textProps={{ sx: { color: 'text.main' } }}
        sx={{ ...neutralRiskTagSx, width: '100%', minWidth: 0, boxSizing: 'border-box', justifyContent: 'center' }}
      />
      <SPopperArrow
        anchorEl={anchorEl}
        isOpen={isOpen}
        close={close}
        color="paper"
        sx={{
          transform: 'translateY(15px)',
          width: '15rem',
          px: 0,
          py: 2,
          color: 'text.main',
        }}
      >
        {ExposureTypeArray.map(({ label, value }) => {
          return (
            <StackStyled
              key={label}
              px={5}
              py={2}
              direction="column"
              spacing={3}
              onClick={() => {
                onSelect(value);
                close();
              }}
            >
              <SText fontSize={14}>
                {(electrical || explosives) && value === 'O' ? 'Ocasional / Eventual' : label}
              </SText>
              {(electrical || explosives) && (
                <SText fontSize={11} color="text.secondary">
                  {explosives && value === 'O' ? 'Eventual/fortuita ou fora da rotina de trabalho. Não se confunde com exposição habitual por poucos minutos (Súmula 364, I, TST).' : ElectricalExposureDefinition[value]}
                </SText>
              )}
            </StackStyled>
          );
        })}
      </SPopperArrow>
    </>
  );
};
