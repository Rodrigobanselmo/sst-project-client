import { ReactNode } from 'react';
import { useParticipationReportsPlacement } from './ParticipationReportsPlacement';
import { useAppRouter } from '@v2/hooks/useAppRouter';
import { useCampaignCycles } from '@v2/pages/companies/forms/pages/application/components/CampaignCycles/campaign-cycles.api';
import { CampaignCyclesPanel } from '@v2/pages/companies/forms/pages/application/components/CampaignCycles/CampaignCyclesPanel';
import { Box, Chip, Typography } from '@mui/material';
import { SIconEdit } from '@v2/assets/icons/SIconEdit/SIconEdit';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { InfoCardSection } from '@v2/components/organisms/SInfoCard/components/InfoCardSection/InfoCardSection';
import { InfoCardExpandableText } from '@v2/components/organisms/SInfoCard/components/InfoCardText/InfoCardExpandableText';
import { InfoCardText } from '@v2/components/organisms/SInfoCard/components/InfoCardText/InfoCardText';
import { SToolbarAccordion } from '@v2/components/organisms/SToolbarAccordion/SToolbarAccordion';
import { SAccordionBody } from '@v2/components/organisms/SAccordion/components/SAccordionBody/SAccordionBody';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import SIconDocument from 'assets/icons/SDocumentIcon';
import { FormApplicationScopeTypeEnum } from '@v2/models/form/enums/form-application-scope-type.enum';

export const FormApplicationInfo = ({
  mb,
  formApplication,
  onEdit,
  metadata,
  commands,
}: {
  mb: number[];
  formApplication: FormApplicationReadModel | null | undefined;
  onEdit: () => void;
  metadata?: ReactNode;
  commands?: ReactNode;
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
      <SToolbarAccordion
        defaultExpanded={false}
        icon={<SIconDocument sx={{ fontSize: 24 }} />}
        title="Dados da campanha"
        commands={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, flexShrink: 0 }}>
            {commands}
            {commands && <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: 1, borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />}
            <SActionButton appearance="command" size="small" startIcon={<SIconEdit fontSize={18} />} onClick={onEdit} aria-label="Editar metadados da campanha">
              Editar
            </SActionButton>
          </Box>
        }
      >
        <Box sx={{ px: 6, pt: 6, pb: 4 }}>
          <Typography variant="h6" color="text.primary" sx={{ fontSize: 20, fontWeight: 500, mb: 4, overflowWrap: 'anywhere' }}>
            {formApplication.name}
          </Typography>
          {cycles.data && <Chip size="small" sx={{ mb: 4 }} label={`Ciclo ${cycles.data.current.number} · ${cycles.data.current.referencePeriod}`} />}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 6 }}>
            Formulário: {formApplication.form.name}
          </Typography>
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
            {(cycles.isError || !cycles.data || cycles.data.creationBlockedReason || cycles.data.cycles.length > 1 || cycles.data.current.plannedStart || cycles.data.current.plannedEnd || cycles.data.current.canEditSchedule) && <Box sx={{ gridColumn: '1 / -1', minWidth: 0 }}>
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
        </Box>
      </SToolbarAccordion>
    </SPaper>
  );
};
