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
  parentTrail,
}: {
  companyId: string;
  label: string;
  presentation: 'wheel' | 'line';
  parentTrail?: string[];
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
  const parentSection = parentTrail?.length
    ? sections.find((section) => section.data.text === parentTrail[0])
    : undefined;
  let children = parentSection?.items ?? [];
  for (const part of parentTrail?.slice(1) ?? []) {
    children = children.find((node) => node.text === part)?.items ?? [];
  }
  const items: BreadcrumbOption[] = parentTrail?.length
    ? flatten(children, 0)
    : sections.flatMap((section) => [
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
      id={`breadcrumb-area-${parentTrail?.join('-') ?? 'root'}-${presentation}`}
      label={label}
      items={items}
      trigger={presentation === 'wheel' ? 'label' : 'line'}
    />
  );
}
