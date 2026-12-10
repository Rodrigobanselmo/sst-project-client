import { AlertsGroupTypeEnum } from './maps/alert.map';

export function resolveAlertsGroup(value: unknown, isClinic = false) {
  return isClinic || value === 'clinic'
    ? AlertsGroupTypeEnum.CLINIC
    : AlertsGroupTypeEnum.COMPANY;
}

export function getAlertsNavItems(
  companyId: string,
  isClinic = false,
  tabWorkspaceId?: string,
) {
  return [
    { id: AlertsGroupTypeEnum.COMPANY, label: 'Empresas', group: 'company' },
    { id: AlertsGroupTypeEnum.CLINIC, label: 'Clínicas', group: 'clinic' },
  ]
    .filter((item) => !isClinic || item.id === AlertsGroupTypeEnum.CLINIC)
    .map((item) => ({
      ...item,
      href: `/dashboard/empresas/${companyId}/alertas?${new URLSearchParams({ alertGroup: item.group, ...(tabWorkspaceId ? { tabWorkspaceId } : {}) })}`,
    }));
}
