import {
  getAssistenteGseHref,
  getCharacterizationSstPath,
} from './characterization-navigation.constants';

export function getGseAreaNavItems(params: {
  companyId: string;
  tabWorkspaceId?: string;
}) {
  const query = new URLSearchParams({
    active: '2',
    ...(params.tabWorkspaceId ? { tabWorkspaceId: params.tabWorkspaceId } : {}),
  });
  return [
    {
      id: 'management',
      label: 'Gestão de GSEs',
      href: `${getCharacterizationSstPath(params.companyId)}?${query}`,
    },
    {
      id: 'assistant',
      label: 'Assistente de GSE',
      href: getAssistenteGseHref(params),
    },
  ];
}
