import { ReactNode } from 'react';
import { useParticipationReportsPlacement } from './ParticipationReportsPlacement';
import { useAppRouter } from '@v2/hooks/useAppRouter';
import { useCampaignCycles } from '@v2/pages/companies/forms/pages/application/components/CampaignCycles/campaign-cycles.api';
import { CampaignCyclesPanel } from '@v2/pages/companies/forms/pages/application/components/CampaignCycles/CampaignCyclesPanel';
import { Box, Chip } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { formAccordionNavigationSx } from './form-accordion-navigation.styles';
import { SIconEdit } from '@v2/assets/icons/SIconEdit/SIconEdit';
import { SIconButton } from '@v2/components/atoms/SIconButton/SIconButton';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { InfoCardSection } from '@v2/components/organisms/SInfoCard/components/InfoCardSection/InfoCardSection';
import { InfoCardExpandableText } from '@v2/components/organisms/SInfoCard/components/InfoCardText/InfoCardExpandableText';
import { InfoCardText } from '@v2/components/organisms/SInfoCard/components/InfoCardText/InfoCardText';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';
import { SAccordionBody } from '@v2/components/organisms/SAccordion/components/SAccordionBody/SAccordionBody';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import SIconDocument from 'assets/icons/SDocumentIcon';
import { FormApplicationScopeTypeEnum } from '@v2/models/form/enums/form-application-scope-type.enum';

export const FormApplicationInfo = ({
  mb,
  formApplication,
  onEdit,
  metadata,
}: {
  mb: number[];
  formApplication: FormApplicationReadModel | null | undefined;
  onEdit: () => void;
  metadata?: ReactNode;
}) => {
  const placement = useParticipationReportsPlacement();
  const router = useAppRouter();
  const companyId = router.params.companyId || formApplication?.companyId || '';
  const cycles = useCampaignCycles(companyId, formApplication?.id);
  if (!formApplication) {
    return <SSkeleton height={200} sx={{ mb: 10 }} />;
  }

  const hasParticipantScope =
    formApplication.participants.hierarchies.length > 0 ||
    formApplication.participants.workspaces.length > 0 ||
    formApplication.participants.companies.length > 0;

  return (
    <SPaper
      shadow={false}
      mb={mb}
      sx={{
        borderRadius: 0,
        overflow: 'hidden',
        p: 0,
        border: 0,
        backgroundColor: 'transparent',
      }}
    >
      <SAccordion
        expandIcon={<ChevronRightIcon fontSize="small" />}
        defaultExpanded={false}
        icon={<SIconDocument sx={{ fontSize: 22 }} />}
        title={formApplication.name}
        subtitle={`Formulário: ${formApplication.form.name}`}
        fontWeight="600"
        accordionProps={{
          className: 'form-summary-section',
          sx: (theme) => ({
            ...formAccordionNavigationSx,
            '& > .MuiAccordionSummary-root .MuiTypography-h5': { fontSize: 22, fontWeight: 600 },
            '&&&&&& > .MuiAccordionSummary-root.Mui-expanded': { borderTop: '2px solid', borderTopColor: 'text.secondary', borderRadius: 0 },
            boxShadow: 'none',
            border: 0,
            p: 0,
            backgroundColor: 'transparent',
            '&.Mui-expanded': { m: 0 },
            '&& .MuiAccordionSummary-root': {
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? 'rgba(255, 255, 255, 0.045)'
                  : 'rgba(255, 255, 255, 0.45)',
              backdropFilter: 'blur(16px) saturate(140%)',
              WebkitBackdropFilter: 'blur(16px) saturate(140%)',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 0,
              minHeight: 76,
              px: 6,
              gap: 4,
              '&.Mui-expanded': {
                minHeight: 76,
                backgroundColor: 'transparent',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
                borderColor: 'transparent',
              },
              '&:hover': { backgroundColor: 'action.hover' },
            },
            '& .MuiAccordionSummary-content, & .MuiAccordionSummary-content.Mui-expanded':
              { my: 4, alignItems: 'center', gap: 4, minWidth: 0 },
            '& .MuiAccordionSummary-content > div:first-of-type': {
              width: 24,
              height: 24,
              flexShrink: 0,
              mr: 0,
            },
            '& .MuiAccordionSummary-content > div:nth-of-type(2)': {
              flex: '1 1 220px',
              minWidth: 0,
            },
            '& .MuiAccordionDetails-root': {
              px: 6,
              pb: 4,
              pt: 0,
              borderTop: 0,
              borderColor: 'divider',
            },
            '& .MuiAccordionDetails-root .MuiDivider-root': { display: 'none' },
            '&::before': { display: 'none' },
            ...(theme.palette.mode === 'dark' && {
              '& .MuiAccordionSummary-root .MuiTypography-h5': {
                color: theme.palette.common.white,
              },
            }),
          }),
        }}
        endComponent={
          <Box
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            sx={{
              ml: 'auto',
              minWidth: 0,
              maxWidth: '100%',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 3,
            }}
          >
            {cycles.data && <Chip size="small" label={`Ciclo ${cycles.data.current.number} · ${cycles.data.current.referencePeriod}`} />}
            <SIconButton
              tooltip="Editar metadados da campanha"
              iconButtonProps={{ 'aria-label': 'Editar metadados da campanha' }}
              onClick={(event) => {
                event.stopPropagation();
                onEdit();
              }}
            >
              <SIconEdit fontSize={22} color="grey.600" />
            </SIconButton>
          </Box>
        }
      >
        <SAccordionBody>
          <InfoCardSection
            gridColumns={[
              'minmax(0, 1fr)',
              'repeat(2, minmax(0, 1fr))',
              'minmax(0, 1.6fr) minmax(0, 1.6fr) minmax(0, 1fr)',
            ]}
          >
            <InfoCardText
              label="Data de criação"
              text={formApplication.formatCreatedAt}
            />
            <InfoCardText
              label="Data de início"
              text={formApplication.formatStartedAt || 'Não iniciada'}
            />
            {formApplication.formatEndedAt && (
              <InfoCardText
                label="Data de término"
                text={formApplication.formatEndedAt}
              />
            )}
            {formApplication.scopeType ===
              FormApplicationScopeTypeEnum.COMPANY_WORKSPACES &&
              formApplication.participants.workspaces.length > 0 && (
                <InfoCardExpandableText
                  label="Estabelecimento"
                  text={formApplication.participants.workspaces
                    .map((w) => w.name)
                    .join(', ')}
                />
              )}
          </InfoCardSection>
          {metadata && <Box sx={{ py: 8 }}>{metadata}</Box>}
          {hasParticipantScope &&
            (formApplication.participants.hierarchies.length > 0 ||
              formApplication.participants.companies.length > 0) && (
              <>
                <InfoCardSection>
                  {formApplication.participants.hierarchies.length > 0 && (
                    <InfoCardText
                      label="Hierarquias Participantes"
                      text={formApplication.participants.hierarchies
                        .map((h) => h.name)
                        .join(', ')}
                    />
                  )}
                  {formApplication.scopeType ===
                    FormApplicationScopeTypeEnum.BUSINESS_GROUP_COMPANIES &&
                    formApplication.participants.companies.length > 0 && (
                      <InfoCardText
                        label="Empresas participantes"
                        text={formApplication.participants.companies
                          .map((company) => company.name)
                          .join(', ')}
                      />
                    )}
                  {formApplication.scopeType ===
                    FormApplicationScopeTypeEnum.COMPANY_WORKSPACES &&
                    formApplication.participants.companies.length > 0 && (
                      <InfoCardText
                        label="Empresas participantes (convertidas)"
                        text={formApplication.participants.companies
                          .map((company) => company.name)
                          .join(', ')}
                      />
                    )}
                </InfoCardSection>
              </>
            )}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 4,
              px: '16px',
              borderTop: 0,
              borderColor: 'divider',
              pt: 6,
              mt: 4,
            }}
          >
            {formApplication.description && (
              <Box sx={{ gridColumn: '1 / -1', minWidth: 0 }}>
                <InfoCardText
                  label="Descrição"
                  text={formApplication.description}
                />
              </Box>
            )}
            {cycles.data && (cycles.data.cycles.length > 1 || cycles.data.current.plannedStart || cycles.data.current.plannedEnd || cycles.data.current.canEditSchedule) && <Box sx={{ gridColumn: '1 / -1', minWidth: 0 }}>
              <CampaignCyclesPanel
                hideCreate
                compact
                companyId={companyId}
                applicationId={formApplication.id}
                data={cycles.data}
              />
            </Box>}
          </Box>
          <Box ref={placement?.setContainer} />
        </SAccordionBody>
      </SAccordion>
    </SPaper>
  );
};
