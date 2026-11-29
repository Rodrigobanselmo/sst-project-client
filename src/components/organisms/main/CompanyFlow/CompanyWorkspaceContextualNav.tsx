import { GridNavigationSelector } from './GridNavigationSelector';
import { CharacterizationAreaSelector } from './CharacterizationAreaSelector';
import { useRouter } from 'next/router';
import { Box } from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import BusinessRounded from '@mui/icons-material/BusinessRounded';
import PeopleOutlineRounded from '@mui/icons-material/PeopleOutlineRounded';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined';
import EventBusyOutlined from '@mui/icons-material/EventBusyOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import {
  getCompanyWorkspaceContextualNavItems,
  resolveCompanyWorkspaceContextualActiveId,
  type CompanyWorkspaceContextualNavId,
} from 'core/constants/company-primary-navigation.constants';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';

const areaIcons: Record<CompanyWorkspaceContextualNavId, typeof AppsRounded> = {
  'company-data': BusinessRounded,
  employees: PeopleOutlineRounded,
  characterization: LayersOutlined,
  programs: DescriptionOutlined,
  'ho-monitoring': MonitorHeartOutlined,
  'document-archive': FolderOutlined,
  'action-plan': AssignmentTurnedInOutlined,
  absenteeism: EventBusyOutlined,
  forms: AssignmentOutlined,
};
export function CompanyWorkspaceContextualNav({
  companyId,
}: {
  companyId?: string;
}) {
  const router = useRouter();
  const { workspaceId: tabWorkspaceId } = useTabWorkspaceId();
  const effectiveCompanyId =
    companyId || (router.query.companyId as string | undefined) || '';
  if (!effectiveCompanyId) return null;
  const items = getCompanyWorkspaceContextualNavItems({
    companyId: effectiveCompanyId,
    tabWorkspaceId: tabWorkspaceId || undefined,
  });
  const activeId = resolveCompanyWorkspaceContextualActiveId({
    pathname: router.pathname,
    asPath: router.asPath,
    companyId: effectiveCompanyId,
    stage: typeof router.query.stage === 'string' ? router.query.stage : null,
  });
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}
    >
      <GridNavigationSelector
        id="company-area"
        title="Áreas da empresa"
        activeId={activeId}
        items={items.map((item) => ({ ...item, icon: areaIcons[item.id] }))}
      />
      {activeId === 'characterization' && (
        <CharacterizationAreaSelector companyId={effectiveCompanyId} />
      )}
    </Box>
  );
}
