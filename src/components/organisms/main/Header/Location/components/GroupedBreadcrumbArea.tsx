import { useRouter } from 'next/router';
import {
  useDrawerItems,
  IDrawerItems,
} from 'components/organisms/main/Sidebar/SideBarNav/hooks/useDrawerItems';
import {
  BreadcrumbOptionsLine,
  BreadcrumbOption,
} from './BreadcrumbOptionsLine';

/** Mesmos grupos, destinos e filtros de acesso da lateral. */
export function GroupedBreadcrumbArea({
  companyId,
  label,
  presentation,
}: {
  companyId: string;
  label: string;
  presentation: 'wheel' | 'line';
}) {
  const { sections } = useDrawerItems();
  const { query } = useRouter();
  const resolve = (href: string) => {
    const destination = href
      .replace(':companyId', companyId)
      .replace(
        ':stage',
        typeof query.stage === 'string' ? query.stage : 'empresa',
      );
    if (
      typeof query.tabWorkspaceId !== 'string' ||
      !destination.startsWith(`/dashboard/empresas/${companyId}/`)
    ) {
      return destination;
    }
    const [path, search] = destination.split('?');
    const params = new URLSearchParams(search);
    params.set('tabWorkspaceId', query.tabWorkspaceId);
    return `${path}?${params.toString()}`;
  };
  const flatten = (nodes: IDrawerItems[], depth = 1): BreadcrumbOption[] =>
    nodes.flatMap((node) => [
      {
        id: node.navId || node.text,
        label: node.text,
        href: node.href ? resolve(node.href) : undefined,
        onClick: node.onClick,
        heading: !node.href && !node.onClick,
        depth,
      },
      ...flatten(node.items ?? [], depth + 1),
    ]);
  const items: BreadcrumbOption[] = sections.flatMap((section) => [
    ...(!section.data.standalone
      ? [
          {
            id: `group-${section.data.id}`,
            label: section.data.text,
            heading: true,
            depth: 0,
          },
        ]
      : []),
    ...flatten(section.items, section.data.standalone ? 0 : 1),
  ]);
  return (
    <BreadcrumbOptionsLine
      id={`breadcrumb-area-${presentation}`}
      label={label}
      items={items}
      trigger={presentation === 'wheel' ? 'label' : 'line'}
    />
  );
}
