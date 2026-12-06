import { useRouter } from 'next/router';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';
import { GridNavigationSelector } from './GridNavigationSelector';

export function GseAreaSelector({ companyId }: { companyId: string }) {
  const router = useRouter();
  const assistant = router.pathname.includes('/assistente-gse');
  const items = getGseAreaNavItems({
    companyId,
    tabWorkspaceId:
      typeof router.query.tabWorkspaceId === 'string'
        ? router.query.tabWorkspaceId
        : undefined,
  });
  return (
    <GridNavigationSelector
      id="gse-area"
      title="Páginas de GSE"
      presentation="cards"
      activeId={assistant ? 'assistant' : 'management'}
      items={items.map((item, index) => ({
        ...item,
        icon: index === 0 ? GroupsOutlined : AutoAwesomeOutlined,
        shallow: !assistant && index === 0,
      }))}
    />
  );
}
