import { useRouter } from 'next/router';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import LowPriorityRounded from '@mui/icons-material/LowPriorityRounded';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';
import { parseCharacterizationActiveTab } from 'core/constants/characterization-navigation.constants';
import { GridNavigationSelector } from './GridNavigationSelector';

const icons = [
  DashboardOutlined,
  AccountTreeOutlined,
  LowPriorityRounded,
  FactCheckOutlined,
  FileUploadOutlined,
];

export function RiskAreaSelector({ companyId }: { companyId: string }) {
  const router = useRouter();
  const active = parseCharacterizationActiveTab(router.query.active);
  const items = RISK_AREA_NAV_ITEMS.map((item, index) => {
    const query = new URLSearchParams();
    // Retain the current workspace and any page filters when switching risk pages.
    Object.entries(router.query).forEach(([key, value]) => {
      if (key === 'companyId' || key === 'stage' || value == null) return;
      (Array.isArray(value) ? value : [value]).forEach((part) =>
        query.append(key, part),
      );
    });
    query.set('active', String(item.value));
    return {
      id: String(item.value),
      label: item.label,
      href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
      icon: icons[index],
      shallow: true,
    };
  });
  return (
    <GridNavigationSelector
      id="risk-area"
      title="Páginas de Riscos"
      activeId={String(active)}
      items={items}
    />
  );
}
