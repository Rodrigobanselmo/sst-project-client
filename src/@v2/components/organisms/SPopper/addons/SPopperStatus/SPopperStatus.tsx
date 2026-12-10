import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Box, Input } from '@mui/material';
import { SDivider } from '@v2/components/atoms/SDivider/SDivider';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import STooltip from '@v2/components/atoms/STooltip/STooltip';
import { SPopperArrow } from '@v2/components/organisms/SPopper/SPopper';
import { useDisclosure } from '@v2/hooks/useDisclosure';
import { useSearch } from '@v2/hooks/useSearch';
import { contrastColor } from 'contrast-color';
import { Fragment, useRef } from 'react';
import {
  PopperStatusCreator,
  PopperStatusCreatorProps,
} from './components/PopperStatusCreator/PopperStatusCreator';

export interface IPopperStatusValue {
  color?: string | null;
  name: string;
  id: number | null;
}

export interface SPopperStatusProps
  extends Pick<
    PopperStatusCreatorProps,
    'onDelete' | 'onEdit' | 'onAdd' | 'options' | 'isLoading'
  > {
  children: React.ReactNode;
  onSelect: (id: number | null, item: IPopperStatusValue) => void;
  /** Rótulo da opção que limpa a etapa. O padrão permanece "Sem etapa". */
  emptyOptionLabel?: string;
  /** Ações extras do seletor de etapa da caracterização. Ausentes nos demais poppers. */
  auxiliaryActions?: Array<{ key: string; label: string; onClick: () => void }>;
}

export function SPopperStatus({
  options,
  onAdd,
  onDelete,
  onEdit,
  onSelect,
  children,
  isLoading,
  emptyOptionLabel = 'Sem etapa',
  auxiliaryActions,
}: SPopperStatusProps) {
  const selectSate = useDisclosure();
  const editState = useDisclosure();

  const { results, onSearch } = useSearch({
    data: options,
    keys: ['name'],
    threshold: 0,
  });

  const anchorEl = useRef<null | HTMLDivElement>(null);

  const handleSelect = (item: IPopperStatusValue) => {
    onSelect(item.id || null, item);
    selectSate.close();
  };

  return (
    <Box onClick={(e) => e.stopPropagation()}>
      <Box
        ref={anchorEl}
        onClick={(e) => {
          e.stopPropagation();
          selectSate.toggle();
        }}
      >
        {children}
      </Box>
      {!editState.isOpen && (
        <SPopperArrow
          disabledArrow
          placement="bottom-start"
          anchorEl={anchorEl}
          isOpen={selectSate.isOpen}
          close={selectSate.close}
          color="paper"
          sx={{
            borderRadius: '20px',
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.primary',
            maxWidth: 'calc(100vw - 24px)',
          }}
        >
          <SFlex direction="column" width={240} gap={4} p={6}>
            <SText
              sx={{
                alignItems: 'center',
                color: 'text.secondary',
                display: 'flex',
                fontSize: '11px',
                height: '26px',
                fontWeight: 500,
                lineHeight: '11px',
                padding: '0px 12px',
                textTransform: 'uppercase',
                marginBottom: '4px',
              }}
            >
              SELECIONE UMA OPÇÃO
            </SText>
            <Input
              autoFocus
              disableUnderline
              fullWidth
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Pesquisar etapas"
              inputProps={{ 'aria-label': 'Pesquisar etapas' }}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                color: 'text.primary',
                outline: 'none',
                display: 'inline-block',
                fontSize: '11px',
                lineHeight: '11px',
                padding: '0px 22px 0px 12px',
                marginBottom: '4px',
              }}
            />
            <SDivider />
            <SFlex
              mt={4}
              px={4}
              direction="column"
              maxHeight={210}
              overflow="auto"
            >
              {[{ name: '-', id: null, color: undefined }, ...results].map(
                (item) => {
                  const isEmpty = item.id === null;
                  return (
                    <Fragment key={item.id ?? 'empty'}>
                    <STooltip
                      title={isEmpty ? '' : item.name}
                      placement="left-start"
                    >
                      <Box
                        component="button"
                        type="button"
                        onClick={() => handleSelect(item)}
                        sx={{
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: 'divider',
                          borderRadius: '999px',
                          minHeight: 32,
                          color: item.color
                            ? contrastColor({ bgColor: item.color })
                            : 'text.primary',
                          backgroundColor: item.color || 'background.paper',
                          padding: '4px 8px',
                          fontSize: '13px',
                          fontWeight: 700,
                          width: '100%',
                          position: 'relative',
                          cursor: 'pointer',
                          '&:hover': {
                            filter: 'brightness(0.95)',
                          },
                          '&:active': {
                            filter: 'brightness(0.9)',
                          },
                        }}
                      >
                        <SText
                          lineNumber={1}
                          textAlign={'center'}
                          sx={{
                            color: 'inherit',
                            fontSize: '13px',
                            fontWeight: 400,
                          }}
                        >
                          {isEmpty ? emptyOptionLabel : item.name}
                        </SText>
                      </Box>
                    </STooltip>
                    {isEmpty
                      ? auxiliaryActions?.map((action) => (
                          <SActionButton
                            key={action.key}
                            appearance="glass"
                            size="small"
                            onClick={() => {
                              selectSate.close();
                              action.onClick();
                            }}
                            sx={{ width: '100%' }}
                          >
                            {action.label}
                          </SActionButton>
                        ))
                      : null}
                    </Fragment>
                  );
                },
              )}
            </SFlex>
            <SActionButton size="small" onClick={editState.toggle}>
              Adicionar/editar
            </SActionButton>
          </SFlex>
        </SPopperArrow>
      )}
      {editState.isOpen && (
        <PopperStatusCreator
          anchorEl={anchorEl}
          isLoading={isLoading}
          isOpen={editState.isOpen}
          close={editState.close}
          onAdd={onAdd}
          onDelete={onDelete}
          onEdit={onEdit}
          options={options}
        />
      )}
    </Box>
  );
}
