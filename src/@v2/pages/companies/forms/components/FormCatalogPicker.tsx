import { Box, Alert } from '@mui/material';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { NavigationGroupTitle } from 'components/organisms/main/CompanyFlow/NavigationGroupTitle';
import { browseForm } from '@v2/services/forms/form/browse-form-model/service/browse-form-model.service';
import { browseFormPreliminaryLibraryQuestions } from '@v2/services/forms/form-preliminary-library/browse-form-preliminary-library-questions/service/browse-form-preliminary-library-questions.service';
import { browseFormPreliminaryLibraryBlocks } from '@v2/services/forms/form-preliminary-library/browse-form-preliminary-library-blocks/service/browse-form-preliminary-library-blocks.service';

type Item = { id: string; name: string };
export function FormCatalogPicker({
  companyId,
  kind,
  current,
  label,
  onChange,
  items,
}: {
  companyId: string;
  kind: 'model' | 'question' | 'block' | 'structure';
  current: Item;
  label: string;
  onChange: (id: string) => void;
  items?: Item[];
}) {
  const [search, setSearch] = useState('');
  const [debounced] = useDebounce(search, 250);
  const query = useInfiniteQuery({
    queryKey: ['form-catalog-navigation', companyId, kind, debounced],
    enabled: kind !== 'structure' && !!companyId,
    initialPageParam: 1,
    queryFn: async ({
      pageParam,
    }): Promise<{ items: Item[]; next: number | null | undefined }> => {
      if (kind === 'model') {
        const result = await browseForm({
          companyId,
          pagination: { page: pageParam, limit: 30 },
          filters: { search: debounced || undefined },
        });
        return { items: result.results, next: result.pagination.nextPage };
      }
      const browse =
        kind === 'question'
          ? browseFormPreliminaryLibraryQuestions
          : browseFormPreliminaryLibraryBlocks;
      const result = await browse({
        companyId,
        page: pageParam,
        limit: 30,
        search: debounced || undefined,
      });
      return {
        items: result.data,
        next: pageParam * 30 < result.count ? pageParam + 1 : undefined,
      };
    },
    getNextPageParam: (page) => page.next ?? undefined,
    staleTime: 30_000,
  });
  const options: Item[] = items
    ? items.filter((item) =>
        item.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
      )
    : (query.data?.pages.flatMap((page) => page.items) ?? []);
  const single =
    !search &&
    (items
      ? items.length === 1
      : query.data?.pages[0]?.items.length === 1 && !query.data.pages[0].next);
  return (
    <>
      <SHeaderTag title={current.name} />
      <NavigationGroupTitle>{label}</NavigationGroupTitle>
      {single ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            color: 'text.primary',
          }}
        >
          <DescriptionOutlined />
          {current.name}
        </Box>
      ) : (
        <SSearchSelect<Item>
          options={options}
          value={current}
          loading={query.isFetching}
          onSearch={setSearch}
          onScrollEnd={() => {
            if (query.hasNextPage && !query.isFetching)
              void query.fetchNextPage();
          }}
          getOptionValue={(item) => item.id}
          getOptionLabel={(item) => item.name}
          onChange={(item) => {
            if (item && item.id !== current.id) onChange(item.id);
          }}
          component={() => (
            <SActionButton
              appearance="brand-light"
              startIcon={<DescriptionOutlined />}
              endIcon={<KeyboardArrowDownRounded />}
              aria-label={`Trocar ${label.toLocaleLowerCase()}: ${current.name}`}
              title={current.name}
              sx={{
                maxWidth: '100%',
                minHeight: { xs: 44, md: 34 },
                p: '6px 10px',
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
                {current.name}
              </Box>
            </SActionButton>
          )}
        />
      )}
      {query.isError && (
        <Alert severity="error">
          Não foi possível carregar os itens para troca.
        </Alert>
      )}
    </>
  );
}
