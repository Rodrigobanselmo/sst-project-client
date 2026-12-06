import { CompanySettingsSection } from '../CompanySettingsSection';
import React from 'react';

import { Box } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SSwitch } from 'components/atoms/SSwitch';
import { DatePickerForm } from 'components/molecules/form/date-picker/DatePicker';
import { InputForm } from 'components/molecules/form/input';
import { RadioFormText } from 'components/molecules/form/radio-text';
import { CompanyModalButtons as SModalButtons } from '../CompanyModalButtons';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { CnaeInputSelect } from 'components/organisms/inputSelect/CnaeSelect/CnaeSelect';
import AnimatedStep from 'components/organisms/main/Wizard/components/AnimatedStep/AnimatedStep';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { CompanyTypesEnum } from 'project/enum/company-type.enum';
import { RoleEnum } from 'project/enum/roles.enums';
import { StatusEnum } from 'project/enum/status.enum';

import { companyOptionsConstant } from 'core/constants/maps/company.constant';
import { useAccess } from 'core/hooks/useAccess';
import { dateToDate } from 'core/utils/date/date-format';
import { cnpjMask } from 'core/utils/masks/cnpj.mask';
import { cpfMask } from 'core/utils/masks/cpf.mask';
import { phoneMask } from 'core/utils/masks/phone.mask';

import { IUseAddCompany } from '../../hooks/useEditCompany';
import { HierarchyTypeLabelsSettingsBlock } from './HierarchyTypeLabelsSettingsBlock';
import { useCompanyEdit } from './hooks/useCompanyFirstEdit';
import { CompanyPermissions } from 'components/molecules/SCompanyPermissions/SCompanyPermissions';

export const FirstModalCompanyStep = (props: IUseAddCompany) => {
  const { control, onSubmit, loading, onCloseUnsaved, setValue } =
    useCompanyEdit(props);
  const { isValidRoles } = useAccess();
  const { companyData, setCompanyData, isEdit, userCompany } = props;

  const buttons = [
    {},
    {
      text: isEdit ? 'Salvar' : 'Proximo',
      arrowNext: !isEdit,
      variant: 'contained',
      onClick: () => onSubmit(),
    },
  ] as IModalButton[];

  const cnae = companyData.primary_activity[0] || { code: '', name: '' };

  return (
    <>
      <AnimatedStep>
        <CompanySettingsSection
          title="Identificação da empresa"
          description="Dados cadastrais, razão social e classificação como matriz ou filial."
        >
          <SFlex gap={8} direction="column">
            <SFlex
              flexWrap="wrap"
              gap={5}
              sx={{
                '& > .MuiBox-root': {
                  flexBasis: { xs: '100%', sm: 0 },
                  minWidth: 0,
                },
              }}
            >
              <Box flex={1}>
                <InputForm
                  defaultValue={companyData.initials}
                  minRows={2}
                  maxRows={4}
                  setValue={setValue}
                  label="Sigla"
                  sx={{ minWidth: [100] }}
                  control={control}
                  placeholder={'ex: ABC'}
                  name="initials"
                  labelPosition="center"
                  size="small"
                />
              </Box>
              <Box flex={5}>
                <InputForm
                  defaultValue={companyData.unit}
                  label="Unidade"
                  setValue={setValue}
                  control={control}
                  sx={{ minWidth: 200 }}
                  placeholder={'unidade de identificação da empresa...'}
                  name="unit"
                  size="small"
                  labelPosition="center"
                />
              </Box>
              <Box flex={1}>
                <DatePickerForm
                  labelPosition="center"
                  label="Inauguração"
                  setValue={setValue}
                  control={control}
                  defaultValue={dateToDate(companyData.activity_start_date)}
                  sx={{ minWidth: 200 }}
                  name="activity_start_date"
                  onChange={(date) => {
                    setCompanyData({
                      ...companyData,
                      activity_start_date:
                        date instanceof Date ? date : undefined,
                    });
                  }}
                />
              </Box>
            </SFlex>
            <SFlex
              flexWrap="wrap"
              gap={5}
              sx={{
                '& > .MuiBox-root': {
                  flexBasis: { xs: '100%', sm: 0 },
                  minWidth: 0,
                },
              }}
            >
              <Box flex={5}>
                <InputForm
                  defaultValue={companyData.name}
                  minRows={2}
                  maxRows={4}
                  label="Razão Social"
                  required
                  setValue={setValue}
                  sx={{ minWidth: [300, 600] }}
                  control={control}
                  placeholder={'razão Social da empresa...'}
                  name="name"
                  labelPosition="center"
                  size="small"
                />
              </Box>
              <Box flex={1}>
                <InputForm
                  defaultValue={companyData.cnpj}
                  setValue={setValue}
                  minRows={2}
                  maxRows={4}
                  label="CNPJ*"
                  control={control}
                  sx={{ minWidth: 200 }}
                  placeholder={'cnpj da empresa...'}
                  name="cnpj"
                  size="small"
                  labelPosition="center"
                  mask={cnpjMask.apply}
                  disabled
                />
              </Box>
            </SFlex>
            <InputForm
              defaultValue={companyData.fantasy}
              minRows={2}
              setValue={setValue}
              maxRows={4}
              label="Nome fantasia"
              control={control}
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'nome fantasia da empresa...'}
              name="fantasy"
              size="small"
              labelPosition="center"
            />
            {!companyData.id && (
              <SFlex
                flexWrap="wrap"
                gap={5}
                sx={{
                  '& > .MuiBox-root': {
                    flexBasis: { xs: '100%', sm: 0 },
                    minWidth: 0,
                  },
                }}
              >
                <Box flex={5}>
                  <InputForm
                    defaultValue={phoneMask.mask(companyData.email)}
                    setValue={setValue}
                    label="Email"
                    sx={{ minWidth: [300, 500] }}
                    control={control}
                    placeholder={'email de contato da empresa...'}
                    name="email"
                    size="small"
                    labelPosition="center"
                  />
                </Box>
                <Box flex={1}>
                  <InputForm
                    defaultValue={companyData.phone}
                    label="Telefone"
                    control={control}
                    sx={{ minWidth: 300 }}
                    placeholder={'Telefone da empresa'}
                    setValue={setValue}
                    name="phone"
                    mask={phoneMask.apply}
                    size="small"
                    labelPosition="center"
                  />
                </Box>
              </SFlex>
            )}
            <RadioFormText
              inputProps={{
                itemProps: { sx: { borderRadius: '999px', boxShadow: 'none' } },
              }}
              type="radio"
              setValue={setValue}
              control={control}
              defaultValue={String(companyData.type)}
              onChange={(e) =>
                props.setCompanyData((old) => ({
                  ...old,
                  type: (e as any).target.value,
                }))
              }
              options={[
                {
                  content: companyOptionsConstant[CompanyTypesEnum.MATRIZ].name,
                  value: CompanyTypesEnum.MATRIZ,
                },
                {
                  content: companyOptionsConstant[CompanyTypesEnum.FILIAL].name,
                  value: CompanyTypesEnum.FILIAL,
                },
              ]}
              name="type"
              columns={2}
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Responsável legal"
          description="Nome e documentos do representante legal da empresa."
        >
          <SFlex
            mt={0}
            flexWrap="wrap"
            gap={5}
            sx={{
              '& > .MuiBox-root': {
                flexBasis: { xs: '100%', sm: 0 },
                minWidth: 0,
              },
            }}
          >
            <Box flex={5}>
              <InputForm
                defaultValue={companyData.responsibleName}
                label="Responsável legal"
                control={control}
                labelPosition="center"
                placeholder={'Responsável legal da empresa...'}
                setValue={setValue}
                name="responsibleName"
                size="small"
              />
            </Box>
            <Box flex={2}>
              <InputForm
                defaultValue={companyData.responsibleNit}
                label="NIT"
                control={control}
                labelPosition="center"
                name="responsibleNit"
                size="small"
                setValue={setValue}
              />
            </Box>
            <Box flex={2}>
              <InputForm
                defaultValue={companyData.responsibleCpf}
                label="CPF"
                mask={cpfMask.apply}
                control={control}
                labelPosition="center"
                placeholder={'000.000.000-00'}
                name="responsibleCpf"
                size="small"
                setValue={setValue}
              />
            </Box>
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Atividade econômica"
          description="CNAE principal, código da atividade e grau de risco."
        >
          <CnaeInputSelect
            fieldLabelPosition="center"
            onChange={(activity) => {
              setCompanyData({
                ...companyData,
                primary_activity: [activity],
              });
            }}
            data={cnae}
            setValue={setValue}
            defaultValue={cnae}
            name="primary_activity"
            label="CNAE"
            control={control}
          />
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Situação e acessos"
          description="Status da empresa, licença da plataforma e módulos disponíveis."
        >
          <StatusSelect
            large
            sx={{
              width: 'fit-content',
              maxWidth: '100%',
              borderRadius: '999px',
              px: 6,
            }}
            selected={companyData.status}
            statusOptions={[StatusEnum.ACTIVE, StatusEnum.INACTIVE]}
            handleSelectMenu={(option) =>
              setCompanyData({
                ...companyData,
                status: option.value,
              })
            }
          />
          <SFlex mt={6} direction="column">
            <SFlex
              display={'grid'}
              gridTemplateColumns="1fr"
              sx={{
                pb: 6,
                mb: 6,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              {isValidRoles([RoleEnum.MASTER]) && (
                <SSwitch
                  onChange={(e) => {
                    setCompanyData({
                      ...companyData,
                      license: {
                        ...companyData.license,
                        status: e.target.checked
                          ? StatusEnum.ACTIVE
                          : StatusEnum.INACTIVE,
                      },
                    });
                  }}
                  checked={!!(companyData.license.status === StatusEnum.ACTIVE)}
                  label="Ativar licença de uso da plataforma"
                  sx={{ mr: 4 }}
                  color="text.light"
                />
              )}
              {isValidRoles([RoleEnum.MASTER]) && (
                <SSwitch
                  onChange={(e) => {
                    setCompanyData({
                      ...companyData,
                      isConsulting: e.target.checked,
                    });
                  }}
                  checked={!!companyData.isConsulting}
                  label="Empresa de consultoria"
                  sx={{ mr: 4 }}
                  color="text.light"
                />
              )}
            </SFlex>
            <CompanyPermissions
              gridTemplateColumns={{
                xs: '1fr',
                sm: '1fr 1fr',
                md: '1fr 1fr 1fr',
              }}
              permissions={companyData.permissions || []}
              userCompany={userCompany}
              setPermissions={(permissions) => {
                setCompanyData({
                  ...companyData,
                  permissions,
                });
              }}
            />
          </SFlex>
        </CompanySettingsSection>
        {isEdit && companyData.id && (
          <CompanySettingsSection
            title="Nomenclatura da hierarquia"
            description="Personalize os nomes dos níveis hierárquicos usados nesta empresa."
          >
            <HierarchyTypeLabelsSettingsBlock
              companyId={companyData.id}
              storedLabels={companyData.metadata?.hierarchyTypeLabels}
              metadata={companyData.metadata}
              onSaved={(metadata) => {
                setCompanyData((current) => ({
                  ...current,
                  metadata,
                }));
              }}
            />
          </CompanySettingsSection>
        )}
      </AnimatedStep>
      <SModalButtons
        loading={loading}
        onClose={onCloseUnsaved}
        buttons={buttons}
      />
    </>
  );
};
