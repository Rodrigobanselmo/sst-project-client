import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import React, { FC, useLayoutEffect, useRef, useState } from 'react';

import { Box, Icon } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { STagButton } from 'components/atoms/STagButton';
import SText from 'components/atoms/SText';
import { AutocompleteForm } from 'components/molecules/form/autocomplete';
import { initialBlankState } from 'components/organisms/modals/ModalBlank/ModalBlank';
import { useDebouncedCallback } from 'use-debounce';

import { SAlertIcon } from 'assets/icons/SAlertIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useInfiniteCids } from 'core/services/hooks/queries/useQueryCids/useInfiniteCids';
import { cidWheelDestination } from 'core/services/hooks/queries/useQueryCids/cid-pagination';

import { AddButton } from '../components/AddButton';
import { ICidSelectProps } from './types';

export const CidInputSelect: FC<{ children?: any } & ICidSelectProps> = ({
  onChange,
  inputProps,
  ...props
}) => {
  const [search, setSearch] = useState('');
  const { onStackOpenModal } = useModal();

  const handleSearchChange = useDebouncedCallback((value: string) => {
    setSearch(value);
  }, 300);

  const {
    cids,
    count,
    isLoading: loadCids,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    refetch,
  } = useInfiniteCids(search);
  const listRef = useRef<HTMLUListElement | null>(null);
  const scrollTop = useRef(0);
  const previousSearch = useRef(search);
  useLayoutEffect(() => {
    if (previousSearch.current !== search) {
      scrollTop.current = 0;
      previousSearch.current = search;
    }
    if (listRef.current) listRef.current.scrollTop = scrollTop.current;
  }, [search, cids.length]);

  const onAddCid = () => {
    // onStackOpenModal(ModalEnum.CIDS_ADD, {} as typeof initialCidState);
    onStackOpenModal(ModalEnum.MODAL_BLANK, {
      title: 'Atenção',
      submitButtonText: 'OK',
      content: () => (
        <SFlex>
          <Icon component={SAlertIcon} sx={{ fontSize: 22 }} />
          <SText>Solicitar suporte para adicionar novo CID</SText>
        </SFlex>
      ),
    } as Partial<typeof initialBlankState>);
  };

  return (
    <Box>
      <AutocompleteForm
        getOptionLabel={(option) =>
          (typeof option != 'string' && option.description) || ''
        }
        options={cids}
        loading={loadCids}
        onInputChange={(_event, value, reason) => {
          if (reason === 'input' || reason === 'clear')
            handleSearchChange(value);
        }}
        filterOptions={(e) => e}
        inputProps={{
          ...inputProps,
        }}
        onChange={(value) => {
          onChange?.(value);
          handleSearchChange.cancel();
        }}
        {...props}
        disableListWrap={Boolean(hasNextPage)}
        ListboxProps={{
          ref: listRef,
          sx: {
            maxHeight: '320px',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
          },
          onScroll: (event) => {
            const list = event.currentTarget;
            scrollTop.current = list.scrollTop;
            if (
              list.scrollTop + list.clientHeight >= list.scrollHeight - 80 &&
              hasNextPage &&
              !isFetchingNextPage
            ) {
              void fetchNextPage({ cancelRefetch: false });
            }
          },
          onWheel: (event) => {
            const list = event.currentTarget;
            const destination = cidWheelDestination(
              event.deltaY,
              list.scrollTop,
              list.scrollHeight,
              list.clientHeight,
              !hasNextPage && !loadCids && !isError,
            );
            if (destination !== undefined) {
              list.scrollTop = destination;
              scrollTop.current = destination;
            }
          },
        }}
        noOptionsText={
          <SFlex gap={8}>
            <STagButton
              text="Adicionar"
              active
              bg="success.main"
              onClick={onAddCid}
            />
            Nenhuma opção
          </SFlex>
        }
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            {((cids[0] && option.cid == cids[0].cid) || !cids[0]) && (
              <AddButton onAdd={onAddCid} />
            )}
            {`${option.cid} - ${option.description}` || ''}
          </Box>
        )}
      />
      <Box
        role="status"
        aria-live="polite"
        sx={{ color: 'text.secondary', fontSize: 12, mt: 2 }}
      >
        {isError
          ? 'Não foi possível carregar os CIDs.'
          : loadCids
            ? 'Carregando CIDs…'
            : `${cids.length.toLocaleString('pt-BR')}${count != null ? ` de ${count.toLocaleString('pt-BR')}` : ''} CIDs carregados${search ? ' nesta busca' : ''}.`}
        {!isError &&
          (isFetchingNextPage
            ? ' Carregando mais…'
            : hasNextPage
              ? ' Role a lista para ver mais.'
              : cids.length > 0
                ? ' Lista circular: ao passar do fim, volta ao início.'
                : '')}
        {isError && (
          <SActionButton onClick={() => void refetch()} sx={{ ml: 2 }}>
            Tentar novamente
          </SActionButton>
        )}
      </Box>
    </Box>
  );
};

{
  /* <CidSelect
          color="success"
          sx={{ maxWidth: 0, opacity: 0, transform: 'translate(-40px, 10px)' }}
          id={IdsEnum.CIDS_SELECT}
          onlyCid
          asyncLoad
          text={'adicionar'}
          tooltipTitle=""
          multiple={false}
          handleSelect={(options: ICid) => {
            if (options?.id) console.error(options);
          }}
        /> */
}
