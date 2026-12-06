import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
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

import { useRouter } from 'next/router';
import { FormContent } from './components/FormContent/FormContent';

export const FormsPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  const activeTab =
    typeof router.query.formTab === 'string'
      ? router.query.formTab
      : FORM_TAB_ENUM.APPLIED;
  const icons = [
    AssignmentOutlined,
    DescriptionOutlined,
    QuizOutlined,
    AccountTreeOutlined,
  ];

  return (
    <>
      <SHeaderTag title={'Formulários'} />
      <SContainer>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 6,
            mb: 12,
          }}
        >
          <CompanyWorkspaceContextualNav companyId={companyId} />
          <Box
            sx={{
              flex: { xs: '1 1 100%', md: '1 1 0' },
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              '&::before': {
                content: '\"\"',
                width: 26,
                height: '1px',
                bgcolor: 'primary.main',
                flexShrink: 0,
              },
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}>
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
            </Box>
          </Box>
        </Box>
        <FormContent companyId={companyId} />
      </SContainer>
    </>
  );
};
