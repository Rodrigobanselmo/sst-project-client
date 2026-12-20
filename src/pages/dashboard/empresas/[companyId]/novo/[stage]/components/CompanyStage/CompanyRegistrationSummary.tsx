import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { useQueryContacts } from 'core/services/hooks/queries/useQueryContacts/useQueryContacts';
import { useState, useId } from 'react';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SummaryDisclosure } from './SummaryDisclosure';
import { PsychosocialApplicationsSummary } from './PsychosocialApplicationsSummary';
import { useQueryProfessionalResponsible } from 'core/services/hooks/queries/useQueryProfessionalResponsible/ProfessionalResponsible';
import { profRespMap } from 'project/enum/professional-responsible-type.enum';
import { Box, Typography, Tooltip, Collapse } from '@mui/material';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import HealthAndSafetyOutlined from '@mui/icons-material/HealthAndSafetyOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import { ICompany } from 'core/interfaces/api/ICompany';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useQueryFrpsPrivacySettings } from 'core/services/hooks/queries/useQueryFrpsPrivacySettings/useQueryFrpsPrivacySettings';
import { resolveBrandInteractionColor } from 'configs/theme/generatePaletteFromColor';

export function CompanyRegistrationSummary({ company }: { company: ICompany }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({
    'Identificação da empresa': true,
    Endereço: true,
    'Responsável legal': true,
    'Contato da empresa': true,
    'Política de Saúde, Segurança e Meio Ambiente': true,
    'Psicossociais e privacidade': true,
    'Saúde e segurança do trabalho': true,
  });
  const sectionId = useId();
  const { onStackOpenModal } = useModal();
  const monitoring = useQueryProfessionalResponsible(1, {}, 20, company.id);
  const contacts = useQueryContacts(1, {}, 100, company.id);
  const contactPhones = Array.from(
    new Set(
      [company.phone, ...contacts.data.map((contact) => contact.phone)].filter(
        (value) => value?.trim(),
      ),
    ),
  ).join('\n');
  const contactEmails = Array.from(
    new Set(
      contacts.data
        .map((contact) => contact.email)
        .filter((value) => value?.trim()),
    ),
  ).join('\n');
  const privacy = useQueryFrpsPrivacySettings(company.id);
  const edit = (tab: number, section?: string) =>
    onStackOpenModal(ModalEnum.COMPANY_EDIT, {
      ...company,
      initialNavigation: { tab, section },
    });
  const address = company.address;
  const addressText = [
    address?.street,
    address?.number,
    address?.complement,
    address?.neighborhood,
    address?.city,
    address?.state,
    address?.cep,
  ]
    .filter(Boolean)
    .join(', ');
  const degree =
    company.riskDegree ?? company.primary_activity?.[0]?.riskDegree;
  const cards = [
    {
      title: 'Identificação da empresa',
      Icon: BusinessOutlined,
      rows: [
        { label: 'Razão social', value: company.name },
        { label: 'Nome fantasia', value: company.fantasy },
        { label: 'CNPJ', value: company.cnpj },
      ],
      tab: 0,
      section: 'Identificação da empresa',
    },
    {
      title: 'Endereço',
      Icon: BusinessOutlined,
      rows: [{ label: 'Endereço cadastrado', value: addressText }],
      tab: 1,
    },
    {
      title: 'Saúde e segurança do trabalho',
      Icon: HealthAndSafetyOutlined,
      rows: [
        {
          label: 'CNAE principal',
          value: company.primary_activity
            ?.map((activity) =>
              [activity.code, activity.name].filter(Boolean).join(' — '),
            )
            .join('\n'),
        },
        {
          label: 'Grau de risco da empresa',
          value: degree != null ? String(degree) : undefined,
        },
        { label: 'Médico responsável', value: company.doctorResponsible?.name },
        {
          label: 'Responsáveis pelo monitoramento de SST',
          value: monitoring.isLoading
            ? 'Carregando…'
            : monitoring.isError
              ? 'Não foi possível consultar'
              : monitoring.data
                  .map(
                    (entry) =>
                      `${entry.professional?.name || 'Profissional não informado'} — ${profRespMap[entry.type]?.content || entry.type}${entry.startDate ? ` (a partir de ${String(entry.startDate).slice(0, 10).split('-').reverse().join('/')})` : ''}`,
                  )
                  .join('\n'),
        },
      ],
      tab: 2,
      section: 'Segurança e higiene ocupacional',
    },
    {
      title: 'Contato da empresa',
      Icon: BusinessOutlined,
      rows: [
        { label: 'Telefone', value: contactPhones },
        {
          label: 'E-mail',
          value: contactEmails,
        },
      ],
      tab: 4,
    },
    {
      title: 'Política de Saúde, Segurança e Meio Ambiente',
      Icon: HealthAndSafetyOutlined,
      rows: [
        {
          label: 'Política de Saúde, Segurança e Meio Ambiente',
          value: company.healthSafetyEnvironmentPolicy,
        },
      ],
      tab: 2,
      section: 'Política de Saúde, Segurança e Meio Ambiente',
    },
    {
      title: 'Psicossociais e privacidade',
      Icon: ShieldOutlined,
      rows: [
        {
          label: 'Restrição da identificação dos participantes',
          value: privacy.isLoading
            ? 'Carregando…'
            : privacy.isError
              ? 'Não foi possível consultar'
              : privacy.data.restrictParticipantIdentity === true
                ? 'Habilitada — nomes visíveis somente a usuários autorizados'
                : 'Desabilitada — identificação disponível conforme as permissões de acesso',
        },
        {
          label: 'Mínimo de participantes nos indicadores',
          value: privacy.isLoading
            ? 'Carregando…'
            : privacy.isError
              ? 'Não foi possível consultar'
              : String(privacy.data.indicatorsMinParticipants),
        },
        {
          label: 'Mínimo de participantes na análise de riscos com IA',
          value: privacy.isLoading
            ? 'Carregando…'
            : privacy.isError
              ? 'Não foi possível consultar'
              : String(privacy.data.riskAnalysisAiMinParticipants),
        },
        {
          label: 'Resultados parciais',
          value: privacy.isLoading
            ? 'Carregando…'
            : privacy.isError
              ? 'Não foi possível consultar'
              : privacy.data.allowPartialResults
                ? 'Habilitados'
                : 'Desabilitados',
        },
      ],
      tab: 2,
      section: 'Privacidade psicossocial',
    },
  ];
  const editText = (label: string, tab: number, section?: string) => (
    <Tooltip title="Clique para editar" describeChild>
      <Box
        component="button"
        type="button"
        aria-label={`Editar ${label}`}
        onClick={() => edit(tab, section)}
        sx={{
          appearance: 'none',
          background: 'none',
          border: 0,
          p: 0,
          m: 0,
          color: 'inherit',
          font: 'inherit',
          textAlign: 'left',
          cursor: 'pointer',
          borderRadius: '4px',
          maxWidth: '100%',
          overflowWrap: 'anywhere',
          transition: 'color 150ms ease',
          '&:hover, &:focus-visible': { color: 'primary.main' },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '3px',
          },
        }}
      >
        {label}
      </Box>
    </Tooltip>
  );
  const rowEdits: Record<string, { tab: number; section: string }> = {
    'CNAE principal': { tab: 0, section: 'Atividade econômica' },
    'Grau de risco da empresa': { tab: 0, section: 'Atividade econômica' },
    'Médico responsável': { tab: 2, section: 'Medicina do Trabalho' },
    'Responsáveis pelo monitoramento de SST': {
      tab: 2,
      section: 'Segurança e higiene ocupacional',
    },
  };
  const renderSummary = ({
    title,
    Icon,
    rows,
    tab,
    section,
  }: (typeof cards)[number]) => (
    <Box
      component="section"
      key={title}
      sx={{
        border: 0,
        borderRadius: 0,
        p: 8,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          mb: 4,
          width: '100%',
        }}
      >
        <SActionButton
          appearance="command"
          aria-label={`${collapsed[title] ? 'Expandir' : 'Recolher'} ${title}`}
          aria-expanded={!collapsed[title]}
          aria-controls={`${sectionId}-${tab}-${encodeURIComponent(title)}`}
          onClick={() =>
            setCollapsed((current) => ({
              ...current,
              [title]: !current[title],
            }))
          }
          sx={{ minWidth: 32, p: 2 }}
        >
          <ChevronRightIcon
            sx={{
              transform: collapsed[title] ? 'none' : 'rotate(90deg)',
              transition: 'transform 150ms ease',
            }}
          />
        </SActionButton>
        <Icon
          data-company-registration-section-icon="true"
          sx={{
            color: (theme) =>
              resolveBrandInteractionColor(
                theme.palette.primary.main,
                [
                  theme.palette.background.default,
                  theme.palette.background.paper,
                ],
                theme.palette.primary.border,
              ),
          }}
        />
        <Typography
          color="text.primary"
          component="h2"
          sx={{ fontSize: 17, fontWeight: 600, flex: 1, minWidth: 0 }}
        >
          {editText(title, tab, section)}
        </Typography>
      </Box>
      {title === 'Identificação da empresa' &&
        collapsed[title] &&
        company.name?.trim() && (
          <Typography
            color="text.primary"
            sx={{ overflowWrap: 'anywhere', mb: 6 }}
          >
            {company.name}
          </Typography>
        )}
      {title === 'Responsável legal' &&
        collapsed[title] &&
        company.responsibleName?.trim() && (
          <Typography
            color="text.primary"
            sx={{ overflowWrap: 'anywhere', mb: 6 }}
          >
            {company.responsibleName}
          </Typography>
        )}
      {title === 'Contato da empresa' && collapsed[title] && (
        <Box sx={{ minWidth: 0 }}>
          {rows
            .filter(({ value }) => value?.trim())
            .map(({ label, value }) => (
              <Typography
                key={label}
                color="text.primary"
                sx={{ mb: 2, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
              >
                {value}
              </Typography>
            ))}
        </Box>
      )}
      {title === 'Saúde e segurança do trabalho' && collapsed[title] && (
        <Box sx={{ pl: 0, minWidth: 0 }}>
          {company.doctorResponsible?.name?.trim() && (
            <Box sx={{ mb: 6 }}>
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                {editText('Médico responsável', 2, 'Medicina do Trabalho')}
              </Typography>
              <Typography
                color="text.primary"
                sx={{ mt: 1, overflowWrap: 'anywhere' }}
              >
                {company.doctorResponsible.name}
              </Typography>
            </Box>
          )}
          {!!monitoring.data?.some((entry) =>
            entry.professional?.name?.trim(),
          ) && (
            <Box sx={{ mb: 6 }}>
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                {editText(
                  'Responsáveis pelo monitoramento de SST',
                  2,
                  'Segurança e higiene ocupacional',
                )}
              </Typography>
              <Typography
                color="text.primary"
                sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
              >
                {monitoring.data
                  .filter((entry) => entry.professional?.name?.trim())
                  .map((entry) => entry.professional?.name)
                  .join('\n')}
              </Typography>
            </Box>
          )}
        </Box>
      )}
      <Collapse
        in={!collapsed[title]}
        id={`${sectionId}-${tab}-${encodeURIComponent(title)}`}
      >
        {title === 'Psicossociais e privacidade' && (
          <PsychosocialApplicationsSummary companyId={company.id} />
        )}
        {title === 'Psicossociais e privacidade' ? (
          <SummaryDisclosure title="Configurações atuais da empresa para os resultados psicossociais">
            <Box component="dl" sx={{ m: 0 }}>
              {rows.map(({ label, value }) => {
                const [status, explanation] = (
                  value?.trim() || 'Não informado'
                ).split(' — ');
                return (
                  <Box
                    key={label}
                    sx={{
                      mb: 5,
                      fontSize: 13,
                      lineHeight: 1.6,
                      color: 'text.primary',
                    }}
                  >
                    <Box
                      component="dt"
                      sx={{ display: 'inline', fontWeight: 600 }}
                    >
                      {label}:
                    </Box>{' '}
                    <Box
                      component="dd"
                      sx={{
                        display: 'inline',
                        m: 0,
                        fontSize: 'inherit',
                        fontWeight: 400,
                      }}
                    >
                      {status}
                    </Box>
                    {explanation && (
                      <Typography
                        sx={{ mt: 1, fontSize: 12, fontWeight: 400 }}
                        color="text.secondary"
                      >
                        {explanation}
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Box>
          </SummaryDisclosure>
        ) : (
          <Box component="dl" sx={{ m: 0, width: '100%' }}>
            {rows.map(({ label, value }) => (
              <Box
                key={label}
                sx={{
                  mb: 6,
                }}
              >
                <Box
                  component="dt"
                  hidden={
                    title === 'Política de Saúde, Segurança e Meio Ambiente'
                  }
                  sx={{
                    display:
                      title === 'Política de Saúde, Segurança e Meio Ambiente'
                        ? 'none'
                        : title === 'Psicossociais e privacidade' ||
                            label === 'Grau de risco da empresa'
                          ? 'inline'
                          : 'flex',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <Typography
                    component="span"
                    color="text.secondary"
                    sx={{ fontSize: 13, flex: 1 }}
                  >
                    {title === 'Saúde e segurança do trabalho' &&
                    rowEdits[label]
                      ? editText(
                          label,
                          rowEdits[label].tab,
                          rowEdits[label].section,
                        )
                      : title === 'Psicossociais e privacidade' ||
                          label === 'Grau de risco da empresa'
                        ? `${label}:`
                        : label}
                    {label === 'Grau de risco da empresa' && ':'}
                  </Typography>
                </Box>
                <Typography
                  color="text.primary"
                  component="dd"
                  sx={{
                    m: 0,
                    mt:
                      title === 'Psicossociais e privacidade' ||
                      label === 'Grau de risco da empresa'
                        ? 0
                        : 1,
                    overflowWrap: 'anywhere',
                    whiteSpace: 'pre-line',
                    display:
                      title === 'Psicossociais e privacidade' ||
                      label === 'Grau de risco da empresa'
                        ? 'inline'
                        : '-webkit-box',
                    ml:
                      title === 'Psicossociais e privacidade' ||
                      label === 'Grau de risco da empresa'
                        ? 2
                        : 0,
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {value?.trim() || 'Não informado'}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
        {title === 'Identificação da empresa' && (
          <Box component="section" sx={{ mt: 4 }}>
            <Typography
              component="h3"
              color="text.primary"
              sx={{ fontSize: 15, fontWeight: 600, mb: 2 }}
            >
              {editText('Endereço', 1)}
            </Typography>
            <Typography color="text.primary" sx={{ overflowWrap: 'anywhere' }}>
              {addressText || 'Não informado'}
            </Typography>
          </Box>
        )}
      </Collapse>
    </Box>
  );
  return (
    <Box sx={{ mt: 12, mb: 12 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: 'repeat(3, minmax(0, 1fr))',
          },
          alignItems: 'stretch',
          gap: 8,
          mb: 8,
        }}
      >
        {renderSummary(cards[0])}
        <Box sx={{ minWidth: 0 }}>
          {renderSummary({
            title: 'Responsável legal',
            Icon: PersonOutlineIcon,
            rows: [{ label: 'Nome', value: company.responsibleName }],
            tab: 0,
            section: 'Responsável legal',
          })}
        </Box>
        {renderSummary(cards[3])}
      </Box>
      <Box
        component="section"
        aria-label="Saúde, segurança e privacidade"
        sx={{
          border: 0,
          borderRadius: 0,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: 'repeat(3, minmax(0, 1fr))',
          },
        }}
      >
        {[cards[2], cards[4], cards[5]].map((card) => renderSummary(card))}
      </Box>
    </Box>
  );
}
