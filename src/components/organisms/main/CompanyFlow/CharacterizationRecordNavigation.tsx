import { useHoverNavigationWheel } from './useHoverNavigationWheel';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import { useCallback, useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { Box, TextField } from '@mui/material';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import DomainOutlined from '@mui/icons-material/DomainOutlined';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { browseCharacterization } from '@v2/services/security/characterization/characterization/browse-characterization/service/browse-characterization.service';
import { queryRisks } from 'core/services/hooks/queries/useQueryGhos/useQueryGhos';
import { CompactNavigationBranch } from './CompactNavigationBranch';
import { useCharacterizationRecord } from './CharacterizationRecordContext';
import { CharacterizationRecordPortal } from './CharacterizationRecordContext';

type RecordOption = { id: string; name: string };
export function CharacterizationRecordNavigation({
  kind,
  companyId,
  workspaceId,
  value,
  disabled,
  onSelect,
  onBack,
}: {
  kind: 'gse' | 'element';
  companyId: string;
  workspaceId: string;
  value: RecordOption;
  disabled?: boolean;
  onSelect: (id: string) => void;
  onBack: () => void;
}) {
  const compactPreview = useCharacterizationRecord()?.compactPreview;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState('');
  const [pendingSelection, setPendingSelection] = useState<
    { type: 'select'; id: string } | { type: 'back' } | null
  >(null);
  const closeWheel = useCallback(() => setAnchor(null), []);
  const hoverWheel = useHoverNavigationWheel({
    enabled: Boolean(compactPreview),
    anchor,
    setAnchor,
    onClose: closeWheel,
    disabled: disabled || !!pendingSelection,
  });
  useEffect(() => {
    if (!pendingSelection) return;
    // Let the selector's 250ms exit transition finish before replacing its editor/portal.
    const timeout = setTimeout(() => {
      setPendingSelection(null);
      if (pendingSelection.type === 'back') onBack();
      else onSelect(pendingSelection.id);
    }, 280);
    return () => clearTimeout(timeout);
  }, [pendingSelection, onSelect, onBack]);
  const [debouncedSearch] = useDebounce(search, 250);
  const records = useInfiniteQuery({
    queryKey: [
      'characterization-record-navigation',
      kind,
      companyId,
      workspaceId,
      debouncedSearch,
    ],
    enabled: Boolean(companyId && (kind === 'gse' || workspaceId)),
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const limit = 30;
      if (kind === 'gse') {
        const page = await queryRisks(
          { skip: (pageParam - 1) * limit, take: limit },
          { companyId, workspaceId, search: debouncedSearch || undefined },
        );
        return {
          results: page.data as RecordOption[],
          total: page.count,
          next: pageParam * limit < page.count ? pageParam + 1 : undefined,
        };
      }
      const page = await browseCharacterization(
        {
          companyId,
          workspaceId,
          pagination: { page: pageParam, limit },
          filters: { search: debouncedSearch || undefined },
        },
        { signal },
      );
      return {
        results: page.results as RecordOption[],
        total: page.pagination.total,
        next: page.pagination.nextPage ?? undefined,
      };
    },
    getNextPageParam: (page) => page.next,
    staleTime: 30_000,
  });
  const Icon = kind === 'gse' ? GroupsOutlined : DomainOutlined;
  const label = kind === 'gse' ? 'GSE' : 'Elemento caracterizado';
  const single =
    !search &&
    !debouncedSearch &&
    records.data?.pages[0]?.total === 1 &&
    records.data.pages[0].results[0]?.id === value.id;
  return (
    <CharacterizationRecordPortal
      kind={kind}
      recordKey={`${kind}:${companyId}:${workspaceId}:${value.id}`}
      onBack={onBack}
    >
      <Box
        data-navigation-redundant-title="true"
        sx={{
          color: 'text.secondary',
          fontSize: 11,
          mb: kind === 'gse' ? 1 : 3,
        }}
      >
        {label}
      </Box>
      {compactPreview ? (
        <>
          <SActionButton
            {...hoverWheel.triggerProps}
            style={{ visibility: anchor ? 'hidden' : undefined }}
            data-compact-navigation-node="true"
            data-navigation-circuit-group="current-record"
            data-nav-active="true"
            appearance="brand-light"
            disabled={disabled || !!pendingSelection}
            startIcon={<Icon />}
            endIcon={<KeyboardArrowDownRounded />}
            aria-label={`Trocar ${label}: ${value.name}`}
            aria-expanded={Boolean(anchor)}
            onClick={hoverWheel.openByClick}
          >
            {value.name || `Carregando ${label}…`}
          </SActionButton>
          <CompactNavigationBranch
            id={`record-${kind}`}
            title={`Selecionar ${label}`}
            activeId={value.id}
            anchor={anchor}
            onClose={hoverWheel.close}
            hover={hoverWheel}
            header={
              <Box
                sx={{
                  bgcolor: 'background.default',
                  p: '8px',
                  maxWidth: '340px',
                }}
              >
                <TextField
                  size="small"
                  fullWidth
                  label={`Buscar ${label}`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </Box>
            }
            items={(
              records.data?.pages.flatMap((page) => page.results) ?? []
            ).map((item) => ({
              id: item.id,
              label: item.name,
              href: '#',
              icon: Icon,
              onClick: () => {
                if (item.id !== value.id)
                  setPendingSelection({ type: 'select', id: item.id });
              },
            }))}
            onScrollEnd={() => {
              if (records.hasNextPage && !records.isFetching)
                void records.fetchNextPage();
            }}
            footer={
              <Box sx={{ bgcolor: 'background.default', p: '8px' }}>
                {records.isFetching && <Box role="status">Carregando…</Box>}
                {!records.isFetching && records.data?.pages[0]?.total === 0 && (
                  <Box role="status">Nenhum registro encontrado.</Box>
                )}
                {records.hasNextPage && (
                  <SActionButton
                    disabled={records.isFetching}
                    onClick={() => void records.fetchNextPage()}
                  >
                    Carregar mais
                  </SActionButton>
                )}
                <SActionButton
                  appearance="brand-light"
                  startIcon={<ArrowBackRounded />}
                  disabled={disabled || !!pendingSelection}
                  onClick={() => {
                    setAnchor(null);
                    setPendingSelection({ type: 'back' });
                  }}
                >
                  Voltar para a lista
                </SActionButton>
              </Box>
            }
          />
        </>
      ) : single ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            overflowWrap: 'anywhere',
          }}
        >
          <Icon />
          {value.name}
        </Box>
      ) : (
        <SSearchSelect<RecordOption>
          options={records.data?.pages.flatMap((page) => page.results) ?? []}
          value={value}
          disabled={disabled || !!pendingSelection}
          loading={records.isFetching}
          onSearch={setSearch}
          popperFooterStart={(close) => (
            <SActionButton
              size="small"
              appearance="brand-light"
              startIcon={<ArrowBackRounded />}
              disabled={disabled || !!pendingSelection}
              title={
                kind === 'gse'
                  ? 'Voltar para a lista de GSEs'
                  : 'Voltar para a lista de elementos caracterizados'
              }
              onClick={() => {
                close();
                setPendingSelection({ type: 'back' });
              }}
            >
              Voltar para a lista
            </SActionButton>
          )}
          getOptionValue={(item) => item.id}
          getOptionLabel={(item) => item.name}
          onScrollEnd={() => {
            if (records.hasNextPage && !records.isFetching)
              void records.fetchNextPage();
          }}
          component={() => (
            <SActionButton
              appearance="brand-light"
              disabled={disabled || !!pendingSelection}
              startIcon={<Icon />}
              endIcon={<KeyboardArrowDownRounded />}
              title={value.name}
              aria-label={`Trocar ${label}: ${value.name}`}
              sx={{
                maxWidth: '100%',
                minHeight: 34,
                borderRadius: '999px',
                textAlign: 'left',
              }}
            >
              <Box
                component="span"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {value.name || `Carregando ${label}…`}
              </Box>
            </SActionButton>
          )}
          onChange={(item) => {
            if (item && item.id !== value.id)
              setPendingSelection({ type: 'select', id: item.id });
          }}
        />
      )}
      {records.isError && (
        <Box role="alert" sx={{ color: 'error.main', mt: 3 }}>
          Não foi possível carregar outros registros.{' '}
          <SActionButton onClick={() => void records.refetch()}>
            Tentar novamente
          </SActionButton>
        </Box>
      )}
    </CharacterizationRecordPortal>
  );
}
