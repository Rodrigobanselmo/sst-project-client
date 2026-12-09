import { useCharacterizationRecord } from './CharacterizationRecordContext';
import { useRouter } from 'next/router';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';
import { GridNavigationSelector } from './GridNavigationSelector';

export function GseAreaSelector({
  companyId,
  favoriteUserId,
}: {
  companyId: string;
  favoriteUserId?: number;
}) {
  const router = useRouter();
  const record = useCharacterizationRecord();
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
      favoriteUserId={favoriteUserId}
      id="gse-area"
      title="Páginas de GSE"
      presentation="cards"
      activeId={assistant ? 'assistant' : 'management'}
      items={items.map((item, index) => ({
        ...item,
        ...(index === 0 && record?.kind === 'gse'
          ? { onClick: () => record.goBack() }
          : {}),
        icon: index === 0 ? GroupsOutlined : AutoAwesomeOutlined,
        shallow: !assistant && index === 0,
      }))}
    />
  );
}
