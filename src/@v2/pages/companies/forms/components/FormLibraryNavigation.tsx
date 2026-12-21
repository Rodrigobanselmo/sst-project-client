import QuizOutlined from '@mui/icons-material/QuizOutlined';
import ViewWeekOutlined from '@mui/icons-material/ViewWeekOutlined';
import { ReactNode } from 'react';
import { useRouter } from 'next/router';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import { getFormsTabListPath } from 'core/constants/company-breadcrumb.constants';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';
import { FormsNavigation } from './FormsNavigation';
import { FormsNavigationBranch } from './FormsNavigationBranch';
import { NavigationGroupTitle } from 'components/organisms/main/CompanyFlow/NavigationGroupTitle';

export function FormLibraryNavigation({
  companyId,
  children,
}: {
  companyId: string;
  children?: ReactNode;
}) {
  const router = useRouter();
  const view =
    router.query.blockId ||
    (!router.query.questionId && router.query.libraryView === 'blocks')
      ? 'blocks'
      : 'questions';
  return (
    <FormsNavigation
      companyId={companyId}
      activeTab={FORM_TAB_ENUM.PRELIMINARY_LIBRARY}
    >
      <NavigationGroupTitle>Páginas da Biblioteca</NavigationGroupTitle>
      <GridNavigationSelector
        presentation="cards"
        id="form-library-pages"
        title="Páginas da Biblioteca"
        activeId={view}
        items={[
          { id: 'questions', label: 'Perguntas', icon: QuizOutlined },
          { id: 'blocks', label: 'Blocos', icon: ViewWeekOutlined },
        ].map((item) => ({
          ...item,
          href:
            getFormsTabListPath(companyId, FORM_TAB_ENUM.PRELIMINARY_LIBRARY) +
            `?libraryView=${item.id}` +
            (typeof router.query.tabWorkspaceId === 'string'
              ? `&tabWorkspaceId=${encodeURIComponent(router.query.tabWorkspaceId)}`
              : ''),
          shallow: true,
        }))}
      />
      {children && (
        <FormsNavigationBranch
          columns={2}
          activeIndex={view === 'blocks' ? 1 : 0}
        >
          {children}
        </FormsNavigationBranch>
      )}
    </FormsNavigation>
  );
}
