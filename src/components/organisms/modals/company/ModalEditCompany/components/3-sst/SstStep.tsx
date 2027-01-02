import { HeatPolicyBlock, type SaveHeatPolicy } from './HeatPolicyBlock';
import { ImpactPolicyBlock, type SaveImpactPolicy } from './ImpactPolicyBlock';
import { ChemicalLimitPolicyBlock, SaveChemicalLimitPolicy } from './ChemicalLimitPolicyBlock';
import {
  EsocialDeadlineContextBlock,
  type SaveDeadlineContext,
} from './EsocialDeadlineContextBlock';
import { CompanySettingsSection } from '../CompanySettingsSection';
import React, { useRef } from 'react';

import { Box } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SFlex from 'components/atoms/SFlex';
import { SHelp } from 'components/atoms/SHelp';
import { SSwitch } from 'components/atoms/SSwitch';
import SText from 'components/atoms/SText';
import { DatePickerForm } from 'components/molecules/form/date-picker/DatePicker';
import { InputForm } from 'components/molecules/form/input';
import { SRadio } from 'components/molecules/form/radio';
import { SelectForm } from 'components/molecules/form/select';
import { CompanyModalButtons as SModalButtons } from '../CompanyModalButtons';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { ProfessionalInputSelect } from 'components/organisms/inputSelect/ProfessionalSelect/ProfessionalSelect';
import AnimatedStep from 'components/organisms/main/Wizard/components/AnimatedStep/AnimatedStep';
import { ProfessionalResponsibleTable } from 'components/organisms/tables/ProfessionalResponsibleTable/ProfessionalResponsibleTable';
import { PcmsoExaminingPhysiciansTable } from 'components/organisms/tables/PcmsoExaminingPhysiciansTable/PcmsoExaminingPhysiciansTable';

import { dateToDate } from 'core/utils/date/date-format';

import { FRPS_PRIVACY_METADATA_KEY } from 'core/utils/company/strip-frps-privacy-from-metadata';

import { IUseAddCompany } from '../../hooks/useEditCompany';
import { useCompanyEdit } from './hooks/useCompanySecondEdit';
import {
  FrpsPrivacySettingsBlock,
  type SaveFrpsPrivacy,
} from './FrpsPrivacySettingsBlock';

const sectionDescriptions: Record<string, string> = {
  eSocial:
    'Contexto da empresa, início do acompanhamento e forma de geração dos eventos.',
  'Medicina do Trabalho': 'Coordenação médica, ASO e médicos examinadores.',
  'Segurança e higiene ocupacional':
    'Responsáveis pelos registros e pelo monitoramento ambiental e biológico de SST.',
  'Privacidade psicossocial':
    'Critérios de sigilo dos resultados e autorização para identificar participantes.',
  'Política de Saúde, Segurança e Meio Ambiente':
    'Diretrizes da empresa para saúde, segurança e meio ambiente.',
};

const SstSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <CompanySettingsSection
    title={title}
    description={sectionDescriptions[title]}
  >
    {children}
  </CompanySettingsSection>
);

export const SSTModalCompanyStep = (props: IUseAddCompany) => {
  const {
    control,
    onSubmit,
    onCloseUnsaved,
    previousStep,
    setValue,
    handleApplyHsePolicyPreset,
  } = useCompanyEdit(props);
  const { companyData, setCompanyData, loading, isEdit } = props;

  const saveHeatPolicyRef = useRef<SaveHeatPolicy>(null);
  const saveImpactPolicyRef = useRef<SaveImpactPolicy>(null);
  const saveChemicalLimitPolicyRef = useRef<SaveChemicalLimitPolicy>(null);
  const saveDeadlineRef = useRef<SaveDeadlineContext>(null);
  const savePrivacyRef = useRef<SaveFrpsPrivacy>(null);

  const buttons = [
    {
      variant: 'outlined',
      text: 'Voltar',
      arrowBack: true,
      onClick: () => previousStep(),
    },
    {
      text: isEdit ? 'Salvar' : 'Proximo',
      arrowNext: !isEdit,
      variant: 'contained',
      onClick: async () => {
        try {
          await saveDeadlineRef.current?.();
          await saveChemicalLimitPolicyRef.current?.();
          await saveHeatPolicyRef.current?.();
          await saveImpactPolicyRef.current?.();
        } catch {
          return;
        }
        const savePrivacy = savePrivacyRef.current;
        if (isEdit && savePrivacy) {
          savePrivacy(() => void onSubmit());
        } else {
          void onSubmit();
        }
      },
    },
  ] as IModalButton[];

  return (
    <>
      <AnimatedStep>
        <SstSection title="eSocial">
          <SFlex align="center" flexWrap="wrap" gap={5}>
            <Box>
              <DatePickerForm
                setValue={setValue}
                label="Início eSocial"
                placeholderText="DD/MM/AAAA"
                control={control}
                defaultValue={dateToDate(companyData.esocialStart)}
                name="esocialStart"
                labelPosition="center"
                sx={{ maxWidth: 240 }}
                onChange={(date) => {
                  setCompanyData({
                    ...companyData,
                    esocialStart: date instanceof Date ? date : undefined,
                  });
                }}
              />
            </Box>
            <Box mt={12} ml={10}>
              <SRadio
                value={
                  companyData.esocialSend == undefined
                    ? undefined
                    : companyData.esocialSend
                      ? 1
                      : 2
                }
                valueField="value"
                row
                formControlProps={{
                  sx: {
                    ml: '-4px',
                    '& .MuiSvgIcon-root': {
                      fontSize: 15,
                    },
                    '& .MuiTypography-root': {
                      color: 'text.main',
                    },
                  },
                }}
                labelField="label"
                onChange={(e) =>
                  setCompanyData({
                    ...companyData,
                    esocialSend: (e.target as any).value == 1 ? true : false,
                  })
                }
                options={[
                  { value: 1, label: 'Enviar eventos' },
                  { value: 2, label: 'Gerar XML' },
                ]}
              />
            </Box>
          </SFlex>
          <EsocialDeadlineContextBlock
            companyId={companyData.id}
            saveRef={saveDeadlineRef}
            draftRef={props.deadlineContextDraftRef}
          />
        </SstSection>
        <SstSection title="Medicina do Trabalho">
          <SFlex flexWrap="wrap" gap={5}>
            <Box flex={6}>
              <ProfessionalInputSelect
                onChange={(prof) => {
                  setCompanyData({
                    ...companyData,
                    doctorResponsible: prof,
                  });
                }}
                query={{ byCouncil: true }}
                inputProps={{
                  labelPosition: 'center',
                  placeholder: 'Nome do médico responsável',
                }}
                defaultValue={companyData.doctorResponsible}
                name="doctorResponsible"
                label="Médico responsável"
                control={control}
              />
            </Box>
            <Box flex={2}>
              <SelectForm
                defaultValue={String(companyData.numAsos || '') || ''}
                label="Número de vias do ASO"
                setValue={setValue}
                control={control}
                placeholder="número de vias..."
                name="numAsos"
                labelPosition="center"
                size="small"
                options={Array.from({ length: 10 }).map((_, i) => ({
                  value: i + 1,
                  content: i + 1,
                }))}
              />
            </Box>
          </SFlex>

          <SFlex gap={2} ml={7} mt={5}>
            <SSwitch
              onChange={() => {
                setCompanyData({
                  ...companyData,
                  blockResignationExam: !companyData.blockResignationExam,
                } as any);
              }}
              checked={companyData.blockResignationExam}
              label="Bloqueio demissional"
              sx={{ mr: 4 }}
              color="text.light"
            />
            <SHelp
              mb={-1}
              ml={-5}
              tooltip={
                'Bloquar exame demissional antes de 135 dias (Grau de risco 1 e 2) ou 90 dias (Grau de risco 3 e 4)'
              }
            />
          </SFlex>
          {companyData.id && (
            <Box mt={8}>
              <PcmsoExaminingPhysiciansTable
                glassAddButton
                companyId={companyData.id}
                hideTitle
              />
            </Box>
          )}
        </SstSection>
        {companyData.id && (
          <SstSection title="Segurança e higiene ocupacional">
            <ChemicalLimitPolicyBlock companyId={companyData.id} saveRef={saveChemicalLimitPolicyRef}/>
            <HeatPolicyBlock key={companyData.id} companyId={companyData.id} saveRef={saveHeatPolicyRef} />
            <ImpactPolicyBlock key={'impact'+companyData.id} companyId={companyData.id} saveRef={saveImpactPolicyRef} />
            <ProfessionalResponsibleTable
              glassAddButton
              companyId={companyData.id}
              hideTitle
            />
          </SstSection>
        )}
        {companyData.id && (
          <SstSection title="Privacidade psicossocial">
            <FrpsPrivacySettingsBlock
              saveRef={savePrivacyRef}
              companyId={companyData.id}
              onPrivacySaved={(riskAnalysisAiMinParticipants) => {
                setCompanyData((oldData) => ({
                  ...oldData,
                  metadata: {
                    ...(oldData.metadata || {}),
                    [FRPS_PRIVACY_METADATA_KEY]: {
                      ...((oldData.metadata as Record<string, any>)?.[
                        FRPS_PRIVACY_METADATA_KEY
                      ] || {}),
                      riskAnalysisAiMinParticipants,
                    },
                  },
                }));
              }}
            />
          </SstSection>
        )}

        <SstSection title="Política de Saúde, Segurança e Meio Ambiente">
          <SFlex
            align="center"
            justify="flex-end"
            flexWrap="wrap"
            gap={2}
            mb={1}
          >
            <SActionButton
              type="button"
              size="small"
              onClick={handleApplyHsePolicyPreset}
              sx={{ textTransform: 'none', px: 1, minWidth: 0 }}
            >
              Usar sugestão do SimpleSST
            </SActionButton>
          </SFlex>
          <InputForm
            setValue={setValue}
            multiline
            defaultValue={companyData.healthSafetyEnvironmentPolicy || ''}
            minRows={4}
            maxRows={12}
            labelPosition="center"
            label="Política de Saúde, Segurança e Meio Ambiente"
            control={control}
            sx={{ minWidth: ['100%', 600] }}
            placeholder={
              'política de saúde, segurança e meio ambiente da empresa...'
            }
            name="healthSafetyEnvironmentPolicy"
            size="small"
          />
        </SstSection>
      </AnimatedStep>
      <SModalButtons
        loading={loading}
        onClose={onCloseUnsaved}
        buttons={buttons}
      />
    </>
  );
};
