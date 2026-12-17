import { navigationLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import { FormsNavigationBranch } from './FormsNavigationBranch';
import { Box } from '@mui/material';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import QuizOutlined from '@mui/icons-material/QuizOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import {
  getFormsSubareaNavItems,
  getFormsTabListPath,
} from 'core/constants/company-breadcrumb.constants';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';

import { ReactNode } from 'react';
import { useRouter } from 'next/router';

export function FormsNavigation({
  companyId,
  activeTab = FORM_TAB_ENUM.APPLIED,
  children,
}: {
  companyId: string;
  activeTab?: string;
  children?: ReactNode;
}) {
  const router = useRouter();
  const activeIndex = Math.max(
    0,
    getFormsSubareaNavItems().findIndex((item) => item.formTab === activeTab),
  );
  const icons = [
    AssignmentOutlined,
    DescriptionOutlined,
    QuizOutlined,
    AccountTreeOutlined,
  ];
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        mb: 12,
      }}
    >
      <CompanyWorkspaceContextualNav companyId={companyId}>
        <Box
          data-navigation-legacy-continuation="true"
          sx={{
            flex: { xs: '1 1 100%', md: '1 1 0' },
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            '&::before': {
              content: '\"\"',
              ...navigationLineSx,
            },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Box
              data-navigation-redundant-title="true"
              sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}
            >
              Páginas de Formulários
            </Box>
            <GridNavigationSelector
              presentation="cards"
              id="forms-section"
              title="Páginas de Formulários"
              activeId={activeTab}
              items={getFormsSubareaNavItems().map((item, index) => ({
                id: item.formTab,
                label: item.label,
                href:
                  getFormsTabListPath(companyId, item.formTab) +
                  (typeof router.query.tabWorkspaceId === 'string'
                    ? `?tabWorkspaceId=${encodeURIComponent(router.query.tabWorkspaceId)}`
                    : ''),
                icon: icons[index],
                shallow: true,
              }))}
            />
            {children && (
              <FormsNavigationBranch activeIndex={activeIndex}>
                {children}
              </FormsNavigationBranch>
            )}
          </Box>
        </Box>
      </CompanyWorkspaceContextualNav>
    </Box>
  );
}
