import { FormApplicationPagesOutlet } from './FormApplicationPagesNavigation';
import { FormApplicationStatusEnum } from '@v2/models/form/enums/form-status.enum';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useState, useContext } from 'react';
import { CompactNavigationPreviewContext } from 'components/organisms/main/CompanyFlow/CompactNavigationPreviewContext';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import { useDebounce } from 'use-debounce';
import { useRouter } from 'next/router';
import { Box } from '@mui/material';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { useFetchReadFormApplication } from '@v2/services/forms/form-application/read-form-application/hooks/useFetchReadFormApplication';
import { browseFormApplication } from '@v2/services/forms/form-application/browse-form-application/service/browse-form-application.service';
import { FormApplicationStatusMap } from '@v2/components/organisms/STable/implementation/SFormApplicationTable/maps/form-application-status-map';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { NavigationGroupTitle } from 'components/organisms/main/CompanyFlow/NavigationGroupTitle';

export function FormApplicationNavigation({
  companyId,
  applicationId,
}: {
  companyId: string;
  applicationId: string;
}) {
  const compact = useContext(CompactNavigationPreviewContext);
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 250);
  const { formApplication } = useFetchReadFormApplication({
    companyId,
    applicationId,
  });
  const campaigns = useInfiniteQuery({
    queryKey: ['form-navigation-campaigns', companyId, debouncedSearch],
    enabled: Boolean(companyId),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      browseFormApplication({
        companyId,
        pagination: { page: pageParam, limit: 30 },
        filters: { search: debouncedSearch || undefined },
      }),
    getNextPageParam: (page) => page.pagination.nextPage ?? undefined,
    staleTime: 30_000,
  });
  if (!formApplication) return <Box role="status">Carregando campanha…</Box>;
  const name = formApplication.name;
  const trigger = () => (
    <SActionButton
      appearance="brand-light"
      startIcon={<AssignmentOutlined />}
      endIcon={<KeyboardArrowDownRounded />}
      title={name}
      aria-label={`Trocar formulário aplicado: ${name}`}
      sx={{
        maxWidth: '100%',
        minHeight: { xs: 44, md: 34 },
        padding: '6px 10px',
        borderRadius: '999px',
        textAlign: 'left',
        '& .campaign-name': {
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        },
      }}
    >
      <span className="campaign-name">{name}</span>
    </SActionButton>
  );
  const options = campaigns.data?.pages.flatMap((page) => page.results) ?? [];
  const single = !search && campaigns.data?.pages[0]?.pagination.total === 1;
  if (compact) {
    const records = [
      formApplication,
      ...options.filter((item) => item.id !== applicationId),
    ];
    const query =
      typeof router.query.tabWorkspaceId === 'string'
        ? `?tabWorkspaceId=${encodeURIComponent(router.query.tabWorkspaceId)}`
        : '';
    return (
      <>
        <SHeaderTag title={name} />
        <Box data-navigation-horizontal-pass-through="true">
          <GridNavigationSelector
            id="form-application-record"
            title="Formulário aplicado"
            presentation="node"
            activeId={applicationId}
            items={records.map((item) => ({
              id: item.id,
              label: item.name,
              icon: AssignmentOutlined,
              href: `/dashboard/empresas/${companyId}/formularios/aplicados/${item.id}${query}`,
            }))}
          />
        </Box>
        <FormApplicationPagesOutlet />
      </>
    );
  }

  return (
    <>
      <SHeaderTag title={name} />
      <NavigationGroupTitle>Formulário aplicado</NavigationGroupTitle>
      {single ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            color: 'text.primary',
          }}
        >
          <AssignmentOutlined />
          {name}
        </Box>
      ) : (
        <SSearchSelect<{
          id: string;
          name: string;
          status: FormApplicationStatusEnum;
          form: { name: string };
        }>
          options={options}
          value={formApplication}
          component={trigger}
          loading={campaigns.isFetching}
          onSearch={setSearch}
          onScrollEnd={() => {
            if (campaigns.hasNextPage && !campaigns.isFetching)
              void campaigns.fetchNextPage();
          }}
          getOptionValue={(item) => item.id}
          getOptionLabel={(item) => item.name}
          renderItem={({ option }) => (
            <Box>
              <Box>{option.name}</Box>
              <Box sx={{ fontSize: 11, color: 'text.secondary' }}>
                {FormApplicationStatusMap[option.status].label} ·{' '}
                {option.form.name}
              </Box>
            </Box>
          )}
          onChange={(item) => {
            if (!item || item.id === applicationId) return;
            const tab =
              typeof router.query.tabWorkspaceId === 'string'
                ? `?tabWorkspaceId=${encodeURIComponent(router.query.tabWorkspaceId)}`
                : '';
            setSearch('');
            void router.push(
              `/dashboard/empresas/${companyId}/formularios/aplicados/${item.id}${tab}`,
            );
          }}
        />
      )}
      <FormApplicationPagesOutlet />
      {campaigns.isError && (
        <Box role="alert" sx={{ color: 'error.main', mt: 3 }}>
          Não foi possível carregar outras campanhas. Use Formulários aplicados
          para voltar à lista.
        </Box>
      )}
    </>
  );
}
