import HomeOutlined from '@mui/icons-material/HomeOutlined';
import BusinessRounded from '@mui/icons-material/BusinessRounded';
import PeopleOutlineRounded from '@mui/icons-material/PeopleOutlineRounded';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined';
import EventBusyOutlined from '@mui/icons-material/EventBusyOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import type { CompanyWorkspaceContextualNavId } from 'core/constants/company-primary-navigation.constants';

export const companyModuleIcons: Record<
  CompanyWorkspaceContextualNavId,
  typeof HomeOutlined
> = {
  'company-home': HomeOutlined,
  'company-data': BusinessRounded,
  employees: PeopleOutlineRounded,
  characterization: LayersOutlined,
  programs: DescriptionOutlined,
  'ho-monitoring': MonitorHeartOutlined,
  'document-archive': FolderOutlined,
  'action-plan': AssignmentTurnedInOutlined,
  absenteeism: EventBusyOutlined,
  forms: AssignmentOutlined,
  'communication-channels': ForumOutlined,
  cat: AssignmentOutlined,
  esocial: FactCheckOutlined,
};

export const companyModuleImages = {
  cat: '/images/cat-colored.png',
  esocial: '/images/esocial-full-logo.png',
} as const;
