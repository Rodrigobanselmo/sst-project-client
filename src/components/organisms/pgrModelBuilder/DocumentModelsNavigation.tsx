import type { ReactNode } from 'react';
import {
  resolveModelScope,
  withModelScope,
} from 'core/constants/company-models-navigation.constants';
import {
  DOCUMENT_MODEL_TYPES,
  resolveDocumentModelType,
  getCompanyModelsTypePath,
} from 'core/constants/company-models-navigation.constants';
import { useAccess } from 'core/hooks/useAccess';
import { PermissionEnum } from 'project/enum/permission.enum';
import { Box } from '@mui/material';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import { RecordNavigationBranch } from 'components/organisms/main/CompanyFlow/RecordNavigationBranch';
import { useRouter } from 'next/router';
import { useCompanyDocumentModels } from 'core/hooks/useCompanyDocumentModels';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import {
  getCompanyModelPath,
  getCompanyModelsPath,
  isCompanyModelsPathname,
} from 'core/constants/company-models-navigation.constants';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import {
  getDocumentsStagePath,
  getDocumentsSubareaNavItems,
} from 'core/constants/company-breadcrumb.constants';
import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';
import { NavigationGroupTitle } from 'components/organisms/main/CompanyFlow/NavigationGroupTitle';
export function DocumentModelsNavigation({ companyId }: { companyId: string }) {
  const router = useRouter();
  const { isValidPermissions, isMaster } = useAccess();
  const scope = resolveModelScope(router.query.modelScope);
  const scoped = (path: string) => withModelScope(path, scope);
  const canReadModels = isValidPermissions([PermissionEnum.DOCUMENT_MODEL]);
  const modelsPage = isCompanyModelsPathname(router.pathname);
  const archivePage =
    router.pathname.includes('/documentos') &&
    !router.pathname.includes('/novo/');
  const activeBranch = archivePage
    ? 'archive'
    : modelsPage
      ? 'models'
      : 'documents';
  const href = useNavigationHref(companyId);
  const models = useCompanyDocumentModels(
    companyId,
    modelsPage && canReadModels && (scope !== 'system' || isMaster),
    scope,
  );
  const modelId =
    typeof router.query.modelId === 'string' ? router.query.modelId : '';
  const creating = router.pathname.endsWith('/pgr/criar');
  const selected = models.data?.find((item) => String(item.id) === modelId);
  const modelType = resolveDocumentModelType(
    router.pathname.endsWith('/os')
      ? 'OS'
      : selected?.type || router.query.modelType,
  );
  const documentTypes = modelsPage
    ? DOCUMENT_MODEL_TYPES.map((item) => ({
        id: item.id,
        label: item.label,
        href: href(scoped(getCompanyModelsTypePath(companyId, item.id))),
        icon: DescriptionOutlined,
      }))
    : getDocumentsSubareaNavItems().map((item) => ({
        id: String(item.active),
        label: item.label,
        href: href(getDocumentsStagePath(companyId, item.active)),
        icon: DescriptionOutlined,
      }));
  const activeType = modelsPage
    ? modelType.id
    : String(router.query.active || 0);
  const branches = [
    {
      id: 'models',
      label: 'Gestão de modelos',
      href: href(scoped(getCompanyModelsPath(companyId))),
      icon: FolderOutlined,
    },
    {
      id: 'documents',
      label: 'Criação de documentos',
      href: href(getDocumentsStagePath(companyId, 0)),
      icon: DescriptionOutlined,
    },
    {
      id: 'archive',
      label: 'Acervo Técnico',
      href: href(`/dashboard/empresas/${companyId}/documentos`),
      icon: FolderOutlined,
    },
  ].filter((item) => item.id !== 'models' || canReadModels);
  return (
    <>
      <Box
        component="svg"
        aria-hidden
        viewBox="0 0 26 19"
        sx={{
          width: 26,
          height: 19,
          flexShrink: 0,
          mt: '31px',
          color: getCompanyNavigationColor,
          overflow: 'visible',
        }}
      >
        <path d="M0 19 H13 V0 H26" fill="none" stroke="currentColor" />
      </Box>
      <Box
        sx={{
          flex: { xs: '1 1 100%', md: '1 1 0' },
          minWidth: 0,
          maxWidth: '100%',
          mt: { xs: 0, md: '-7.6px' },
        }}
      >
        <NavigationGroupTitle mb={1}>
          Páginas de Programas e Laudos
        </NavigationGroupTitle>
        <GridNavigationSelector
          id="programs-branch"
          title="Páginas de Programas e Laudos"
          presentation="cards"
          activeId={activeBranch}
          items={branches}
        />
        {!archivePage && (
          <RecordNavigationBranch
            compact
            activeIndex={branches.findIndex((item) => item.id === activeBranch)}
            columns={branches.length}
          >
            {modelsPage && (
              <>
                <NavigationGroupTitle mb={1}>
                  Origem dos modelos
                </NavigationGroupTitle>
                <Box
                  sx={{
                    '& nav > div': {
                      gridTemplateColumns: {
                        xs: 'repeat(2, minmax(0, 1fr))',
                        md: `repeat(${isMaster ? 2 : 1}, 220px)`,
                      },
                      minWidth: '0 !important',
                      gap: '6px',
                    },
                  }}
                >
                  <GridNavigationSelector
                    id="model-scope"
                    title="Origem dos modelos"
                    presentation="cards"
                    activeId={scope}
                    items={[
                      {
                        id: 'company',
                        label: 'Modelos da empresa',
                        href: href(
                          getCompanyModelsTypePath(companyId, modelType.id),
                        ),
                        icon: FolderOutlined,
                      },
                      ...(isMaster
                        ? [
                            {
                              id: 'system',
                              label: 'Modelos do sistema',
                              href: href(
                                withModelScope(
                                  getCompanyModelsTypePath(
                                    companyId,
                                    modelType.id,
                                  ),
                                  'system',
                                ),
                              ),
                              icon: FolderOutlined,
                            },
                          ]
                        : []),
                    ]}
                  />
                </Box>
              </>
            )}
            <ModelScopeBranch
              enabled={modelsPage}
              index={scope === 'system' && isMaster ? 1 : 0}
              columns={isMaster ? 2 : 1}
            >
              <NavigationGroupTitle mb={1}>
                Tipos de documento
              </NavigationGroupTitle>
              <Box
                sx={{
                  '& nav > div': {
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    '& > div': { flex: '1 1 auto' },
                    '& a': { whiteSpace: 'nowrap' },
                    minWidth: '0 !important',
                  },
                }}
              >
                <GridNavigationSelector
                  id="document-type"
                  title="Tipos de documento"
                  presentation="cards"
                  activeId={activeType}
                  items={documentTypes}
                />
              </Box>
              {(modelId || creating) && modelsPage && (
                <RecordNavigationBranch
                  compact
                  activeIndex={Math.max(
                    0,
                    documentTypes.findIndex((item) => item.id === activeType),
                  )}
                  columns={documentTypes.length}
                >
                  <NavigationGroupTitle mb={1}>
                    Modelo de documento
                  </NavigationGroupTitle>
                  <Box sx={{ '& > nav': { py: 0 } }}>
                    <GridNavigationSelector
                      id="document-model-record"
                      compactList
                      title="Modelos de documentos"
                      presentation="node"
                      triggerLabel={
                        creating
                          ? 'Criar modelo'
                          : selected?.name || 'Carregando modelo…'
                      }
                      activeId={modelId || 'new'}
                      items={(models.data || [])
                        .filter(
                          (item) =>
                            item.type === modelType.id &&
                            item.status === 'ACTIVE' &&
                            !item.disabledReason,
                        )
                        .map((item) => ({
                          id: String(item.id),
                          label: item.name,
                          href: item.workspaceId
                            ? scoped(
                                `${getCompanyModelPath(companyId, item.id)}?tabWorkspaceId=${encodeURIComponent(item.workspaceId)}`,
                              )
                            : href(
                                scoped(getCompanyModelPath(companyId, item.id)),
                              ),
                        }))}
                    />
                  </Box>
                </RecordNavigationBranch>
              )}
            </ModelScopeBranch>
          </RecordNavigationBranch>
        )}
      </Box>
    </>
  );
}

function ModelScopeBranch({
  enabled,
  index,
  columns,
  children,
}: {
  enabled: boolean;
  index: number;
  columns: number;
  children: ReactNode;
}) {
  return enabled ? (
    <RecordNavigationBranch
      compact
      activeIndex={index}
      columns={columns}
      horizontalOffset={index * 226}
    >
      {children}
    </RecordNavigationBranch>
  ) : (
    <>{children}</>
  );
}
