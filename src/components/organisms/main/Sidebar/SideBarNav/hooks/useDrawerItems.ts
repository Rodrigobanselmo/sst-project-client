import {
  COMPANY_MODELS_LABEL,
  getCompanyModelsPath,
} from 'core/constants/company-models-navigation.constants';
import { GiSkullCrossedBones } from 'react-icons/gi';
import HistoryIcon from '@mui/icons-material/History';
import { COMPANIES_PAGE_NAV_ITEMS } from 'core/constants/companies-navigation.constants';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import {
  companyModuleIcons,
  companyModuleImages,
} from 'components/organisms/main/CompanyFlow/company-module-icons';
import {
  getEsocialPortfolioPath,
  ESOCIAL_LABEL,
  ESOCIAL_COMPANY_PAGE_LABEL,
  ESOCIAL_PORTFOLIO_PAGE_LABEL,
} from 'core/constants/esocial-navigation.constants';
import { MdDashboard } from 'react-icons/md';

import GridOnOutlinedIcon from '@mui/icons-material/GridOnOutlined';
import LibraryAddCheckIcon from '@mui/icons-material/LibraryAddCheck';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import { PermissionEnum } from 'project/enum/permission.enum';
import { RoleEnum } from 'project/enum/roles.enums';
import { useRouter } from 'next/router';

import SAccessGroupIcon from 'assets/icons/SAccessGroupIcon';
import { SCalendarIcon } from 'assets/icons/SCalendarIcon';
import SClinicIcon from 'assets/icons/SClinicIcon';
import SCompanyGroupIcon from 'assets/icons/SCompanyGroupIcon';
import SCompanyIcon from 'assets/icons/SCompanyIcon';
import SDatabaseIcon from 'assets/icons/SDatabaseIcon';
import { SEmployeeIcon } from 'assets/icons/SEmployeeIcon';
import SExamIcon from 'assets/icons/SExamIcon';
import { SEpiIcon } from 'assets/icons/SEpiIcon';
import SProfessionalIcon from 'assets/icons/SProfessionalIcon';
import SProfileIcon from 'assets/icons/SProfileIcon';
import SReportIcon from 'assets/icons/SReportIcon';
import { SRiskFactorIcon } from 'assets/icons/SRiskFactorIcon';
import SScheduleBlockIcon from 'assets/icons/SScheduleBlockIcon/SScheduleBlockIcon';
import STeamIcon from 'assets/icons/STeamIcon';

import { featureFlags } from '@v2/constants/feature-flags';
import { ModalEnum } from 'core/enums/modal.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useAccess } from 'core/hooks/useAccess';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useModal } from 'core/hooks/useModal';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import {
  COMPANY_MANAGEMENT_PAGE_LABEL,
  COMPANY_ACTIONS_ESTABLISHMENTS_LABEL,
  COMPANY_MANAGEMENT_SIDEBAR_SECTION_LABEL,
} from 'core/constants/company-primary-navigation.constants';

import { DrawerItemsEnum } from './drawer.enum';
import { PermissionCompanyEnum } from 'project/enum/permissionsCompany';
import SDocumentIcon from 'assets/icons/SDocumentIcon';
import { SIconForm } from '@v2/assets/icons/modules/SIconForm/SIconForm';
import { usePermissionsAccess } from '@v2/hooks/usePermissionsAccess';
import { FORM_TAB_ENUM, PageRoutes } from '@v2/constants/pages/routes';
import type { SidebarSectionId } from 'core/hooks/useSidebarSectionExpansion.util';
import { usePlatformCertificateAccess } from '@v2/features/esocial-certificates/usePlatformCertificateAccess';

export interface IDrawerBase {
  text: string;
  search?: string;
  roles?: RoleEnum[];
  permissions?: PermissionEnum[];
  removeWithRoles?: RoleEnum[];
  showIf?: {
    isClinic?: boolean;
    isConsulting?: boolean;
    isCompany?: boolean;
    isDocuments?: boolean;
    isSchedule?: boolean;
    isAbs?: boolean;
    isEsocial?: boolean;
    isCat?: boolean;
    isForms?: boolean;
  };
  hideIf?: {
    isClinic?: boolean;
    isConsulting?: boolean;
    isCompany?: boolean;
    isDocuments?: boolean;
    isSchedule?: boolean;
    isAbs?: boolean;
    isEsocial?: boolean;
    isCat?: boolean;
    isForms?: boolean;
  };
}

export interface IDrawerItems extends IDrawerBase {
  /** Chave estável do item no catálogo (não usar `text` para autorização). */
  navId?: DrawerItemsEnum;
  description: string;
  Icon?: any;
  image?: string;
  imageType?: 'cat' | 'esocial';
  href?: string;
  /** Prefixo para considerar ativo (independente do href final). */
  activePrefix?: string;
  shouldMatchExactHref?: boolean;
  onClick?: () => void;
  items?: IDrawerItems[];
  /** Quando true, subitens ficam visíveis junto com o pai (sem toggle próprio). */
  alwaysShowSubItems?: boolean;
}

export interface IDrawerSection {
  data: IDrawerBase & {
    /**
     * Quando true, a seção é renderizada sem título (ex.: Perfil isolado).
     * Standalone não participa do mecanismo de expansão persistente.
     */
    standalone?: boolean;
    /**
     * Chave estável da seção principal (persistência de expansão).
     * Ausente em itens isolados (ex.: Perfil).
     */
    id?: SidebarSectionId;
  };
  items: IDrawerItems[];
}

type IDrawerItemsMap = Record<DrawerItemsEnum, IDrawerItems>;

export const useDrawerItems = () => {
  const { isMasterAdmin } = usePermissionsAccess();
  const platformCertificateAccess = usePlatformCertificateAccess();
  const { onAccessFilterBase } = useAccess();
  const { userCompanyId } = useGetCompanyId();
  const { data: company } = useQueryCompany(userCompanyId);
  const { onStackOpenModal } = useModal();
  const { query } = useRouter();
  const hasActiveCompanyInRoute = !!query.companyId;

  const items: IDrawerItemsMap = {
    [DrawerItemsEnum.esocialCertificates]: {
      text: 'Certificados eSocial',
      description: 'Certificados da organização e procurações por empregador',
      Icon: SDocumentIcon,
      href: RoutesEnum.ESOCIAL_CERTIFICATES,
      items: [
        {
          text: 'Certificados',
          description: 'Consultar e renovar certificados da organização',
          Icon: SDocumentIcon,
          href: RoutesEnum.ESOCIAL_CERTIFICATES_LIST,
          permissions: [PermissionEnum.ESOCIAL_CERTIFICATE],
          shouldMatchExactHref: true,
        },
        {
          text: 'Empresas e envio',
          description: 'Configurar o certificado autorizado para cada empresa',
          Icon: SDocumentIcon,
          href: RoutesEnum.ESOCIAL_CERTIFICATES_BINDINGS,
          permissions: [PermissionEnum.ESOCIAL_CERTIFICATE],
          shouldMatchExactHref: true,
        },
        {
          text: 'Atividade',
          description: 'Consultar histórico de operações com certificados',
          Icon: SDocumentIcon,
          href: RoutesEnum.ESOCIAL_CERTIFICATES_ACTIVITY,
          permissions: [PermissionEnum.ESOCIAL_CERTIFICATE],
          shouldMatchExactHref: true,
        },
      ],
      permissions: [PermissionEnum.ESOCIAL_CERTIFICATE],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.esocialPlatformCertificate]: {
      text: 'Transmissão eSocial · SimpleSST',
      description: 'Configuração interna do certificado de transmissão',
      Icon: SDocumentIcon,
      href: RoutesEnum.ESOCIAL_PLATFORM_CERTIFICATE,
      roles: [RoleEnum.MASTER],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.aiConsumption]: {
      text: 'Consumo de IA',
      description: 'Custos, limites diários e tarifas de IA da plataforma',
      Icon: MdDashboard,
      href: RoutesEnum.AI_CONSUMPTION,
      roles: [RoleEnum.MASTER],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.dashboard]: {
      text: 'Empresas',
      description: 'Listagem/seleção de empresas',
      Icon: MdDashboard,
      href: COMPANIES_PAGE_NAV_ITEMS[0].href,
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.documents]: {
      text: 'Acervo Técnico',
      Icon: companyModuleIcons['document-archive'],
      description:
        'Documentos arquivados, versionados e controle de vencimento',
      href: RoutesEnum.DOCUMENTS,
      shouldMatchExactHref: false,
      roles: [RoleEnum.DOCUMENTS],
      showIf: { isDocuments: true },
    },
    [DrawerItemsEnum.profile]: {
      text: 'Perfil',
      description: 'Perfil de usuário',
      Icon: SProfileIcon,
      href: RoutesEnum.PROFILE,
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.team]: {
      text: 'Gerenciamento de usuários',
      description: 'Gerenciar usuários e suas permissões de acesso',
      Icon: STeamIcon,
      href: RoutesEnum.TEAM,
      shouldMatchExactHref: true,
      roles: [RoleEnum.USER],
      items: [
        {
          text: 'Usuários',
          Icon: STeamIcon,
          href: RoutesEnum.TEAM_USERS,
          roles: [RoleEnum.USER],
          shouldMatchExactHref: true,
          description: 'Gerenciar usuários da empresa',
        },
        {
          text: 'Grupo de permissões',
          Icon: SAccessGroupIcon,
          href: RoutesEnum.TEAM_GROUPS,
          roles: [RoleEnum.USER],
          shouldMatchExactHref: true,
          description: 'Gerenciar grupos e permissões de acesso',
        },
        {
          text: 'Histórico',
          Icon: HistoryIcon,
          href: RoutesEnum.TEAM_HISTORY,
          roles: [RoleEnum.USER],
          shouldMatchExactHref: true,
          description: 'Consultar histórico de login dos usuários',
        },
      ],
    },
    [DrawerItemsEnum.accessGroups]: {
      text: 'Grupo de Permissões',
      description: 'Criar grupo de permirssões de acesso',
      Icon: SAccessGroupIcon,
      href: RoutesEnum.TEAM_GROUPS,
      roles: [RoleEnum.USER],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.companyGroups]: {
      text: 'Grupo Empresarial',
      description: 'Gerenciamento dos grupos empresariais',
      Icon: SCompanyGroupIcon,
      href: RoutesEnum.COMPANY_GROUP,
      roles: [RoleEnum.COMPANY],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.checklist]: {
      text: 'Checklist',
      description:
        'Criação e edição de checklists para captação de dados de campo',
      Icon: LibraryAddCheckIcon,
      href: RoutesEnum.CHECKLIST,
      roles: [RoleEnum.CHECKLIST],
    },
    [DrawerItemsEnum.importExportData]: {
      text: 'Bibliotecas e Curadoria',
      description:
        'Bibliotecas, bases técnicas e curadoria do catálogo SimpleSST (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.catalogEquivalences]: {
      text: 'Equivalências de Catálogo',
      description:
        'Consolidação de fontes geradoras e recomendações duplicadas ou equivalentes',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_CATALOG_EQUIVALENCES,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.systemRiskMatrix]: {
      text: 'Matriz Padrão SimpleSST',
      description:
        'Metodologia nativa 5×5 do SimpleSST (somente leitura, MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_SYSTEM_RISK_MATRIX,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.frpsExplainabilityLibrary]: {
      text: 'Explicabilidade FRPS',
      description:
        'Biblioteca de conhecimento conceitual das fontes e recomendações do catálogo system',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_FRPS_EXPLAINABILITY_LIBRARY,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.biologicalIndicatorsGroup]: {
      text: 'Indicadores Biológicos',
      description: 'Tabelas de indicadores biológicos por fonte normativa',
      Icon: SDatabaseIcon,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.systemStandardsGroup]: {
      text: 'Risco × Exame',
      description:
        'Padrão SimpleSST de indicação de exames a partir dos fatores de risco',
      Icon: SDatabaseIcon,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.curationBasesGroup]: {
      text: 'Bases de curadoria',
      description:
        'Fontes técnicas ou oficiais que servem como matéria-prima para os padrões',
      Icon: SDatabaseIcon,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.eligibilityAnalysisGroup]: {
      text: 'Análises de elegibilidade',
      description:
        'Telas que comparam fontes e ajudam a decidir o que vira padrão SimpleSST',
      Icon: SDatabaseIcon,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.biologicalIndicators]: {
      text: 'NR-7 — Indicadores biológicos',
      description:
        'Base normativa brasileira de indicadores biológicos (fonte de curadoria)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_BIOLOGICAL_INDICATORS,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.esocialTable27]: {
      text: 'Tabela 27 eSocial',
      description:
        'Consulta dos procedimentos diagnósticos da Tabela 27 do eSocial',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_ESOCIAL_TABLE_27,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.examRiskRules]: {
      text: 'Biblioteca do Sistema',
      description:
        'Padrão SimpleSST de indicação de exames a partir dos fatores de risco (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_EXAM_RISK_RULES,
      roles: [RoleEnum.MASTER],
      items: [
        {
          text: 'Regras',
          description: 'Regras de indicação de exames da Biblioteca do Sistema',
          href: `${RoutesEnum.DATABASE_EXAM_RISK_RULES}/regras`,
          Icon: SDatabaseIcon,
          roles: [RoleEnum.MASTER],
        },
        {
          text: 'Cobertura / Gaps',
          description: 'Cobertura dos fatores de risco e lacunas de exames',
          href: `${RoutesEnum.DATABASE_EXAM_RISK_RULES}/cobertura-gaps`,
          Icon: SDatabaseIcon,
          roles: [RoleEnum.MASTER],
        },
      ],
    },
    [DrawerItemsEnum.riskSubTypeCuration]: {
      text: 'Subtipos de risco',
      description:
        'Curadoria de subtipos do catálogo global e aplicação em massa (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_RISK_SUB_TYPE_CURATION,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.esocialProcedures]: {
      text: 'eSocial T-27 — Procedimentos curados',
      description:
        'Curadoria SimpleSST sobre procedimentos da Tabela 27 do eSocial (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_ESOCIAL_PROCEDURES,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.acgihBeiIndicators]: {
      text: 'ACGIH/BEI — Indicadores biológicos',
      description:
        'Base técnica de referência ACGIH/BEI de indicadores biológicos (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_ACGIH_BEI_INDICATORS,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.acgihBeiComparison]: {
      text: 'ACGIH/BEI × NR-7 × Biblioteca',
      description:
        'Análise diagnóstica (read-only) entre ACGIH/BEI, NR-7 e a Biblioteca Risco × Exame (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_ACGIH_BEI_COMPARISON,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.acgihBeiPromotionPreview]: {
      text: 'ACGIH/BEI — Promoção (preview)',
      description:
        'Preview somente leitura dos candidatos ACGIH/BEI que poderiam virar indicador oficial (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_ACGIH_BEI_PROMOTION_PREVIEW,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.acgihBeiRiskCorrelation]: {
      text: 'ACGIH/BEI — Correlação com Fatores de Risco',
      description:
        'Preview somente leitura da correlação entre ACGIH/BEI e os Fatores de Risco do sistema (MASTER)',
      Icon: SDatabaseIcon,
      href: RoutesEnum.DATABASE_ACGIH_BEI_RISK_CORRELATION,
      roles: [RoleEnum.MASTER],
    },
    [DrawerItemsEnum.allCompaniesData]: {
      text: 'Empresas',
      description: 'Visualizar empresas cadastradas',
      Icon: SCompanyIcon,
      href: COMPANIES_PAGE_NAV_ITEMS[0].href,
      roles: [RoleEnum.CONTRACTS],
      shouldMatchExactHref: true,
      showIf: {
        isConsulting: true,
      },
    },
    [DrawerItemsEnum.allClinicsData]: {
      text: 'Clínicas',
      description: 'Visualizar clínicas cadastradas',
      Icon: SClinicIcon,
      href: RoutesEnum.CLINICS,
      roles: [RoleEnum.CLINICS],
      shouldMatchExactHref: true,
      showIf: {
        isConsulting: true,
        isCompany: true,
      },
    },
    [DrawerItemsEnum.oneClinicsData]: {
      text: 'Clínica',
      description: 'Visualizar clínica',
      Icon: SClinicIcon,
      href: RoutesEnum.CLINIC,
      roles: [RoleEnum.CLINICS],
      shouldMatchExactHref: true,
      showIf: {
        isClinic: true,
      },
    },
    [DrawerItemsEnum.companiesData]: {
      text: COMPANY_MANAGEMENT_PAGE_LABEL,
      description: 'Cadastro e configurações da empresa',
      Icon: SCompanyIcon,
      href: RoutesEnum.COMPANY_EDIT,
      roles: [RoleEnum.COMPANY],
      shouldMatchExactHref: false,
      hideIf: {
        isConsulting: true,
      },
    },
    [DrawerItemsEnum.companyHome]: {
      text: 'Início da empresa',
      description: 'Visão geral e atalhos da empresa',
      Icon: companyModuleIcons['company-home'],
      href: RoutesEnum.COMPANY_HOME,
      roles: [],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.companyManagementCompanyData]: {
      text: COMPANY_MANAGEMENT_PAGE_LABEL,
      description: 'Cadastro, estabelecimentos, permissões e configurações',
      Icon: companyModuleIcons['company-data'],
      href: RoutesEnum.COMPANY_EDIT,
      activePrefix: RoutesEnum.COMPANY_EDIT,
      items: [
        {
          text: COMPANY_ACTIONS_ESTABLISHMENTS_LABEL,
          items: [
            {
              text: 'Organograma',
              description: 'Cargos, setores e vínculos do organograma',
              href: RoutesEnum.HIERARCHY,
              Icon: AccountTreeOutlined,
              shouldMatchExactHref: true,
            },
          ],
          description: 'Ações de gestão e gerenciamento dos estabelecimentos',
          href: RoutesEnum.COMPANY_EDIT,
          Icon: companyModuleIcons['company-data'],
          shouldMatchExactHref: true,
        },
        {
          text: 'Alertas',
          description: 'Configuração dos alertas da empresa',
          href: RoutesEnum.ALERTS,
          Icon: SCompanyIcon,
          permissions: [PermissionEnum.ALERT],
        },
      ],
      roles: [],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.companyManagementEmployees]: {
      text: 'Funcionários',
      description: 'Gestão de funcionários da empresa',
      Icon: companyModuleIcons['employees'],
      href: RoutesEnum.COMPANY_EMPLOYEE,
      activePrefix: RoutesEnum.COMPANY_EMPLOYEE,
      roles: [],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.companyManagementCharacterization]: {
      text: 'Caracterização',
      search:
        'gse gho grupos similares exposicao homogeneos exames protocolos riscos ambientes elementos vinculo',
      description:
        'Riscos, elementos caracterizados, exames, protocolos e vínculos',
      Icon: companyModuleIcons['characterization'],
      href: RoutesEnum.COMPANY_SST,
      activePrefix: RoutesEnum.COMPANY_SST,
      roles: [],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.companyManagementDocuments]: {
      text: 'Programas e Laudos',
      search:
        'pgr pcmso periculosidade insalubridade ltcat frps laudos programas',
      description: 'PGR, PCMSO, Periculosidade, Insalubridade, LTCAT e FRPS',
      Icon: companyModuleIcons['programs'],
      href: RoutesEnum.COMPANY_DOCUMENTS,
      activePrefix: RoutesEnum.COMPANY_DOCUMENTS,
      roles: [RoleEnum.DOCUMENTS],
      shouldMatchExactHref: false,
      items: [
        {
          text: 'Criação de documentos',
          description: 'Emitir programas e laudos da empresa',
          href: RoutesEnum.COMPANY_DOCUMENTS,
          Icon: SDocumentIcon,
          shouldMatchExactHref: true,
          items: [
            'PGR',
            'PCMSO',
            'Periculosidade',
            'Insalubridade',
            'LTCAT',
            'FRPS',
            'OS — Ordem de Serviço',
          ].map((text, active) => ({
            text,
            description: `Criar documento ${text}`,
            href: `${RoutesEnum.COMPANY_DOCUMENTS}?active=${active}`,
            Icon: SDocumentIcon,
            shouldMatchExactHref: true,
          })),
        },
        {
          text: COMPANY_MODELS_LABEL,
          description: 'Criação e organização dos modelos da empresa',
          href: getCompanyModelsPath(':companyId'),
          Icon: SDocumentIcon,
          permissions: [PermissionEnum.DOCUMENT_MODEL],
          shouldMatchExactHref: false,
          items: [
            {
              text: 'OS — Ordem de Serviço',
              description:
                'Modelo e orientações da Ordem de Serviço da empresa',
              href: RoutesEnum.OS,
              Icon: SDocumentIcon,
              shouldMatchExactHref: true,
            },
          ],
        },
        {
          text: 'Acervo Técnico',
          description:
            'Documentos arquivados, versionados e controle de vencimento',
          href: RoutesEnum.DOCUMENTS,
          Icon: SDocumentIcon,
          roles: [RoleEnum.DOCUMENTS],
          showIf: { isDocuments: true },
          shouldMatchExactHref: false,
        },
      ],
      showIf: {
        isDocuments: true,
      },
    },
    [DrawerItemsEnum.hoMonitoring]: {
      text: 'Monitoramento de HO',
      description: 'Campanhas de monitoramento de Higiene Ocupacional',
      Icon: companyModuleIcons['ho-monitoring'],
      href: RoutesEnum.HO_MONITORING,
      roles: [],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.actionPlan]: {
      text: 'Plano de Ação',
      description: 'Gerenciamento do Plano de Ação (PGR)',
      Icon: companyModuleIcons['action-plan'],
      href: RoutesEnum.ACTION_PLAN,
      permissions: [PermissionEnum.ACTION_PLAN],
      shouldMatchExactHref: false,
      showIf: {
        isCompany: true,
        isConsulting: true,
      },
    },
    [DrawerItemsEnum.professionals]: {
      text: 'Profissionais',
      description:
        'Visualizar os profissionais (médiocos, engenheiros, etc) de sua empresa',
      Icon: SProfessionalIcon,
      href: RoutesEnum.PROFESSIONALS,
      roles: [RoleEnum.COMPANY, RoleEnum.USER],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.exams]: {
      text: 'Exames',
      description: 'Visualizar os exames médicos cadastrados',
      items: [
        {
          text: 'Exames cadastrados',
          description: 'Catálogo de exames',
          Icon: SExamIcon,
          href: `${RoutesEnum.EXAMS}?active=0`,
          roles: [RoleEnum.EXAM],
          shouldMatchExactHref: true,
        },
        {
          text: 'Riscos e exames',
          description: 'Exames vinculados aos riscos',
          Icon: SExamIcon,
          href: `${RoutesEnum.EXAMS}?active=1`,
          roles: [RoleEnum.EXAM],
          shouldMatchExactHref: true,
        },
      ],
      Icon: SExamIcon,
      href: RoutesEnum.EXAMS,
      roles: [RoleEnum.EXAM],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.episAndCa]: {
      text: 'EPI e CA',
      description:
        'Consulta da base de EPIs e Certificados de Aprovação (CAEPI/MTE)',
      Icon: SEpiIcon,
      href: RoutesEnum.EPIS_AND_CA,
      roles: [RoleEnum.SECURITY, RoleEnum.COMPANY, RoleEnum.EPI],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.risks]: {
      text: 'Fatores de Risco',
      description: 'Visualizar os riscos cadastrados',
      items: [
        {
          text: 'Todos os riscos cadastrados',
          description: 'Catálogo completo de fatores de risco',
          Icon: SRiskFactorIcon,
          href: `${RoutesEnum.RISKS}?active=0`,
          roles: [RoleEnum.SECURITY],
          shouldMatchExactHref: true,
        },
        {
          text: 'Apenas riscos identificados',
          description: 'Fatores identificados na empresa',
          Icon: SRiskFactorIcon,
          href: `${RoutesEnum.RISKS}?active=1`,
          roles: [RoleEnum.SECURITY],
          shouldMatchExactHref: true,
        },
      ],
      Icon: GiSkullCrossedBones,
      href: RoutesEnum.RISKS,
      activePrefix: RoutesEnum.RISKS,
      roles: [RoleEnum.SECURITY],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.riskMatrices]: {
      text: 'Matrizes de Risco',
      description: 'Cadastro técnico de matrizes de risco customizadas.',
      Icon: GridOnOutlinedIcon,
      href: RoutesEnum.RISK_MATRICES,
      activePrefix: RoutesEnum.RISK_MATRICES,
      roles: [RoleEnum.SECURITY],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.hoMethodsGroup]: {
      text: 'Métodos de HO',
      description: 'Cadastro técnico de métodos de Higiene Ocupacional.',
      Icon: ScienceOutlinedIcon,
      roles: [RoleEnum.SECURITY],
    },
    [DrawerItemsEnum.hoMethods]: {
      text: 'Químicos',
      description: 'Métodos de amostragem e análise para agentes químicos.',
      href: RoutesEnum.HO_METHODS,
      roles: [RoleEnum.SECURITY],
      shouldMatchExactHref: true,
      items: [
        {
          text: 'Métodos',
          description: 'Métodos de amostragem e análise para agentes químicos.',
          href: `${RoutesEnum.HO_METHODS}?tab=methods`,
          Icon: ScienceOutlinedIcon,
          roles: [RoleEnum.SECURITY],
          shouldMatchExactHref: true,
        },
        {
          text: 'Laboratórios',
          description: 'Laboratórios de Higiene Ocupacional.',
          href: `${RoutesEnum.HO_METHODS}?tab=laboratories`,
          Icon: ScienceOutlinedIcon,
          roles: [RoleEnum.SECURITY],
          shouldMatchExactHref: true,
        },
      ],
    },
    [DrawerItemsEnum.schedule]: {
      text: 'Agenda',
      description: 'Visualizar agenda',
      Icon: SCalendarIcon,
      href: RoutesEnum.SCHEDULE,
      roles: [RoleEnum.SCHEDULE_EXAM],
      shouldMatchExactHref: true,
      showIf: {
        isSchedule: true,
      },
    },
    [DrawerItemsEnum.esocialPortfolio]: {
      text: ESOCIAL_PORTFOLIO_PAGE_LABEL,
      image: companyModuleImages.esocial,
      imageType: 'esocial',
      description:
        'Pendências e resultados das empresas com contrato direto ativo',
      href: getEsocialPortfolioPath(
        typeof query.companyId === 'string' ? query.companyId : userCompanyId,
      ),
      permissions: [PermissionEnum.ESOCIAL],
      shouldMatchExactHref: true,
      showIf: {
        isEsocial: true,
      },
    },
    [DrawerItemsEnum.esocial]: {
      text: ESOCIAL_COMPANY_PAGE_LABEL,
      image: companyModuleImages.esocial,
      imageType: 'esocial',
      description: 'Revisar condições, vigências e composição local do S-2240',
      href: RoutesEnum.ESOCIAL,
      permissions: [PermissionEnum.SST_HISTORY],
      shouldMatchExactHref: false,
      showIf: {
        isEsocial: true,
      },

      // text: '',
      // image: companyModuleImages.esocial,
    },
    [DrawerItemsEnum.absenteeism]: {
      text: 'Absenteísmo',
      description: 'Gerenciamento de faltas e afastamentos temporarios',
      Icon: companyModuleIcons['absenteeism'],
      href: RoutesEnum.ABSENTEEISM,
      roles: [RoleEnum.ABSENTEEISM],
      shouldMatchExactHref: false,
      showIf: {
        isAbs: true,
      },
    },
    [DrawerItemsEnum.cat]: {
      text: 'CAT',
      imageType: 'cat',
      image: companyModuleImages.cat,
      description: 'Emissão CAT',
      href: RoutesEnum.CAT,
      roles: [RoleEnum.CAT],
      shouldMatchExactHref: false,
      showIf: {
        isCat: true,
      },
    },
    [DrawerItemsEnum.block]: {
      text: 'Bloqueio de Agenda',
      description:
        'Bloquear a agenda de clínicas em caso de feriados ou adversidades',
      Icon: SScheduleBlockIcon,
      href: RoutesEnum.SCHEDULE_BLOCK,
      roles: [RoleEnum.SCHEDULE_EXAM],
      permissions: [PermissionEnum.SCHEDULE_BLOCK],
      shouldMatchExactHref: false,
      showIf: {
        isSchedule: true,
      },
    },
    [DrawerItemsEnum.report]: {
      text: 'Relatórios',
      description: 'Gerar relatórios administrativos',
      Icon: SReportIcon,
      href: RoutesEnum.REPORTS,
      roles: [RoleEnum.COMPANY, RoleEnum.CONTRACTS, RoleEnum.EMPLOYEE],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.employee]: {
      // Legado /empregados — não entra mais na sidebar (canônico: Gestão → Funcionários).
      text: 'Funcionários (legado)',
      description: 'Rota legada /empregados — não renderizada na sidebar',
      Icon: SEmployeeIcon,
      roles: [RoleEnum.COMPANY, RoleEnum.CONTRACTS, RoleEnum.EMPLOYEE],
      permissions: [PermissionEnum.EMPLOYEE],
      shouldMatchExactHref: false,
      hideIf: {
        isConsulting: true,
      },
      href: RoutesEnum.EMPLOYEES,
    },
    [DrawerItemsEnum.registers]: {
      // Grupo antigo sob Atalhos — seção Cadastros Técnicos substitui.
      text: 'Cadastro',
      description: 'Grupo legado (não renderizado como seção)',
      roles: [RoleEnum.COMPANY, RoleEnum.CONTRACTS, RoleEnum.EMPLOYEE],
    },
    [DrawerItemsEnum.actions]: {
      // Grupo antigo sob Atalhos — Administração / Perfil substituem.
      text: 'Ações Rápidas',
      description: 'Grupo legado (não renderizado como seção)',
      roles: [RoleEnum.COMPANY, RoleEnum.CONTRACTS, RoleEnum.EMPLOYEE],
    },

    [DrawerItemsEnum.companyPage]: {
      text: 'Empresa (Antigo)',
      description: 'Tela legada (não é a Home principal)',
      Icon: SCompanyIcon,
      href: RoutesEnum.COMPANY_PAGE,
      roles: [RoleEnum.MASTER],
      shouldMatchExactHref: true,
    },
    [DrawerItemsEnum.communicationChannels]: {
      text: 'Canais de comunicação',
      description: 'Receber e tratar comunicações dos trabalhadores',
      Icon: companyModuleIcons['communication-channels'],
      href: '/dashboard/empresas/:companyId/canais',
      permissions: [PermissionEnum.FORM],
      shouldMatchExactHref: false,
    },
    [DrawerItemsEnum.forms]: {
      text: 'Formulários',
      description: 'Gerenciamento de formulários e questionários',
      Icon: companyModuleIcons['forms'],
      href: PageRoutes.FORMS.FORMS_APPLICATION.LIST.replace(
        '[companyId]',
        ':companyId',
      ).replace('[formTab]', FORM_TAB_ENUM.APPLIED),
      permissions: [PermissionEnum.FORM],
      shouldMatchExactHref: false,
      showIf: {
        isForms: true,
      },
    },
  };

  (Object.keys(items) as DrawerItemsEnum[]).forEach((key) => {
    items[key].navId = key;
  });

  const onFilterBase = (item: IDrawerBase) => onAccessFilterBase(item, company);

  /** Filtra a árvore recursivamente; remove pais sem filhos e sem ação própria. */
  const filterItemsRecursive = (
    drawerItems: IDrawerItems[],
  ): IDrawerItems[] => {
    return drawerItems.reduce<IDrawerItems[]>((acc, item) => {
      if (!onFilterBase(item)) return acc;

      const children = item.items
        ? filterItemsRecursive(item.items)
        : undefined;

      if (item.items) {
        const hasOwnAction = Boolean(item.href || item.onClick);
        if ((!children || children.length === 0) && !hasOwnAction) {
          return acc;
        }
        acc.push({ ...item, items: children });
        return acc;
      }

      acc.push(item);
      return acc;
    }, []);
  };

  const onFilterSections = (sections: IDrawerSection[]) => {
    return sections
      .filter((section) => onFilterBase(section.data))
      .map((section) => ({
        ...section,
        items: filterItemsRecursive(section.items),
      }))
      .filter((section) => section.items.length > 0);
  };

  /** Árvore MASTER de bibliotecas/curadoria (antes sob Geral → Banco de dados). */
  const librariesTree: IDrawerItems[] = [
    items[DrawerItemsEnum.systemRiskMatrix],
    items[DrawerItemsEnum.catalogEquivalences],
    items[DrawerItemsEnum.frpsExplainabilityLibrary],
    ...(featureFlags.examRiskRuleLibrary
      ? [
          {
            ...items[DrawerItemsEnum.systemStandardsGroup],
            items: [
              items[DrawerItemsEnum.examRiskRules],
              ...(featureFlags.riskSubTypeCuration
                ? [items[DrawerItemsEnum.riskSubTypeCuration]]
                : []),
            ],
          },
        ]
      : featureFlags.riskSubTypeCuration
        ? [
            {
              ...items[DrawerItemsEnum.systemStandardsGroup],
              items: [items[DrawerItemsEnum.riskSubTypeCuration]],
            },
          ]
        : []),
    {
      ...items[DrawerItemsEnum.curationBasesGroup],
      items: [
        items[DrawerItemsEnum.biologicalIndicators],
        ...(featureFlags.acgihBeiIndicators
          ? [items[DrawerItemsEnum.acgihBeiIndicators]]
          : []),
        ...(featureFlags.esocialProcedureCuration
          ? [items[DrawerItemsEnum.esocialProcedures]]
          : []),
      ],
    },
    ...(featureFlags.acgihBeiComparison ||
    featureFlags.acgihBeiPromotionPreview ||
    featureFlags.acgihBeiRiskCorrelation
      ? [
          {
            ...items[DrawerItemsEnum.eligibilityAnalysisGroup],
            items: [
              ...(featureFlags.acgihBeiComparison
                ? [items[DrawerItemsEnum.acgihBeiComparison]]
                : []),
              ...(featureFlags.acgihBeiPromotionPreview
                ? [items[DrawerItemsEnum.acgihBeiPromotionPreview]]
                : []),
              ...(featureFlags.acgihBeiRiskCorrelation
                ? [items[DrawerItemsEnum.acgihBeiRiskCorrelation]]
                : []),
            ],
          },
        ]
      : []),
  ];

  const general: IDrawerSection = {
    data: {
      id: 'general',
      search: 'Geral principal dashboard home empresas agenda clinicas',
      text: 'Geral',
      roles: [],
    },
    items: [
      // Empresas permanece em Geral só onde já se aplica (MASTER/consultoria).
      ...(isMasterAdmin || company.isConsulting
        ? [
            items[DrawerItemsEnum.dashboard],
            {
              ...items[DrawerItemsEnum.dashboard],
              navId: DrawerItemsEnum.companyGroups,
              text: COMPANIES_PAGE_NAV_ITEMS[1].label,
              description: 'Gerenciamento dos grupos empresariais',
              href: COMPANIES_PAGE_NAV_ITEMS[1].href,
              Icon: SCompanyGroupIcon,
            },
          ]
        : []),
      items[DrawerItemsEnum.oneClinicsData],
      items[DrawerItemsEnum.allClinicsData],
      items[DrawerItemsEnum.schedule],
    ],
  };

  const companyManagement: IDrawerSection = {
    data: {
      id: 'companyManagement',
      search:
        'Módulos da empresa início dados funcionários caracterização monitoramento programas acervo operações',
      text: COMPANY_MANAGEMENT_SIDEBAR_SECTION_LABEL,
      roles: [],
      showIf: {
        isCompany: true,
        isConsulting: true,
      },
    },
    // MASTER/consultoria sem empresa na rota: não exibe links com companyId ambíguo.
    items:
      (isMasterAdmin || company.isConsulting) && !hasActiveCompanyInRoute
        ? []
        : [
            items[DrawerItemsEnum.companyHome],
            items[DrawerItemsEnum.companyManagementCompanyData],
            items[DrawerItemsEnum.companyManagementEmployees],
            items[DrawerItemsEnum.companyManagementCharacterization],
            items[DrawerItemsEnum.companyManagementDocuments],
            items[DrawerItemsEnum.hoMonitoring],
          ],
  };

  const operations: IDrawerSection = {
    data: {
      id: 'operations',
      search: 'Operações formulários plano ação absenteísmo cat esocial',
      text: 'Operações',
      roles: [],
      showIf: {
        isCompany: true,
        isConsulting: true,
      },
    },
    items: [
      items[DrawerItemsEnum.actionPlan],
      items[DrawerItemsEnum.absenteeism],
      items[DrawerItemsEnum.forms],
      items[DrawerItemsEnum.communicationChannels],
      items[DrawerItemsEnum.cat],
      {
        text: ESOCIAL_LABEL,
        description: 'Acompanhamento eSocial e empresas atendidas',
        image: items[DrawerItemsEnum.esocial].image,
        imageType: 'esocial',
        roles: [],
        items: [
          items[DrawerItemsEnum.esocial],
          items[DrawerItemsEnum.esocialPortfolio],
        ],
      },
    ],
  };

  const technicalRegisters: IDrawerSection = {
    data: {
      id: 'technicalRegistrations',
      search:
        'Cadastros Técnicos fatores risco matrizes risco métodos higiene exames epi profissionais',
      text: 'Cadastros Técnicos',
      roles: [],
    },
    items: [
      items[DrawerItemsEnum.risks],
      items[DrawerItemsEnum.riskMatrices],
      {
        ...items[DrawerItemsEnum.hoMethodsGroup],
        items: [items[DrawerItemsEnum.hoMethods]],
      },
      items[DrawerItemsEnum.exams],
      items[DrawerItemsEnum.episAndCa],
      items[DrawerItemsEnum.professionals],
    ],
  };

  const librariesAndCuration: IDrawerSection = {
    data: {
      id: 'librariesAndCuration',
      search: 'Bibliotecas Curadoria banco dados MASTER',
      text: 'Bibliotecas e Curadoria',
      roles: [RoleEnum.MASTER],
    },
    items: librariesTree,
  };

  const administration: IDrawerSection = {
    data: {
      id: 'administration',
      search: 'Administração usuários permissões bloqueio agenda relatórios',
      text: 'Administração',
      roles: [],
    },
    items: [
      items[DrawerItemsEnum.team],
      items[DrawerItemsEnum.esocialCertificates],
      ...(platformCertificateAccess.allowed
        ? [items[DrawerItemsEnum.esocialPlatformCertificate]]
        : []),
      ...(platformCertificateAccess.allowed
        ? [items[DrawerItemsEnum.aiConsumption]]
        : []),
      items[DrawerItemsEnum.block],
      items[DrawerItemsEnum.report],
    ],
  };

  /** Perfil isolado — sem título de seção expansível. */
  const profile: IDrawerSection = {
    data: {
      search: 'Perfil usuário',
      text: 'Perfil',
      standalone: true,
      roles: [],
    },
    items: [items[DrawerItemsEnum.profile]],
  };

  return {
    sections: onFilterSections([
      general,
      {
        ...companyManagement,
        items: [...companyManagement.items, ...operations.items],
      },
      technicalRegisters,
      librariesAndCuration,
      administration,
      profile,
    ]),
  };
};
