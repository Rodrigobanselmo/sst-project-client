import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { riskTypeChoiceSx } from '../RiskEditorFields/risk-editor.styles';
import { SUBTYPE_CHIP_BY_NAME } from 'core/utils/risk-chip.util';

import React, { FC, useMemo, useState } from 'react';
import {
  hasCurrentNioshNotFoundSearch,
  NIOSH_METHOD_NOT_FOUND_REFERENCE,
} from 'core/utils/niosh-method-search.util';

import { Box } from '@mui/material';
import { HoMethodNioshLookup } from '@v2/pages/companies/ho-methods/components/HoMethodNioshLookup';
import { SSwitch } from 'components/atoms/SSwitch';
import { AutocompleteForm } from 'components/molecules/form/autocomplete';
import { InputForm } from 'components/molecules/form/input';
import { RadioFormText } from 'components/molecules/form/radio-text';
import { Esocial24RiskSelect } from 'components/organisms/inputSelect/Esocial24RiskSelect/Esocial24RiskSelect';
import {
  GrauInsalubridadeOptions,
  RiskEnum,
  RiskMap,
  UnMedList,
} from 'project/enum/risk.enums';
import { SeverityEnum } from 'project/enum/severity.enums';

import { enumToArray } from 'core/utils/helpers/convertEnum';
import { formatRiskSubTypeButtonLabel } from 'core/utils/risk-subtype-display.util';
import type { IRiskFactors } from 'core/interfaces/api/IRiskFactors';

import { IUseAddRisk } from '../../hooks/useAddRisk';
import { RiskActivityContent } from '../RiskActivityContent/RiskActivityContent';
import { useFetchBrowseRiskSubType } from '@v2/services/security/risk/sub-type/browse-sub-type/hooks/useFetchBrowseSubType';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { RiskFactorAiSuggestionButton } from '@v2/components/molecules/RiskFactorAiSuggestion/RiskFactorAiSuggestionButton';
import {
  getRiskFactorSeverityRadioOptions,
  isAiSuggestionSupportedRiskType,
} from '@v2/constants/risk-factor-severity-options.constant';
import type { RiskFactorAiSuggestionFormSource } from '@v2/services/security/risk/risk-factor-ai-suggestions/utils/build-risk-factor-ai-suggestion-payload.util';
import { useAccess } from 'core/hooks/useAccess';
import { RiskTypeEnum } from '@v2/models/security/enums/risk-type.enum';
import { ModalCreateRiskSubType } from '../ModalCreateRiskSubType/ModalCreateRiskSubType';

export const RiskSharedContent: FC<{ children?: any } & IUseAddRisk> = ({
  ...props
}) => {
  const { riskData, setRiskData, control, setValue, type } = props;
  const {
    aiSuggestionSourceContext,
    aiSuggestionKnownDataExtras,
    isCatalogReadOnly,
    isSystemRisk,
  } = props;
  const longTextFieldSx = { width: '100%' };
  const { companyId } = useGetCompanyId();
  const { isMaster } = useAccess();
  const riskCompanyId = companyId || riskData.companyId;
  const showNioshLookup = type === RiskEnum.QUI && !riskData.isDuplicateDraft;
  const hasNioshSearch = hasCurrentNioshNotFoundSearch(riskData);
  const [createSubTypeOpen, setCreateSubTypeOpen] = useState(false);

  const { subTypes, refetch: refetchSubTypes } = useFetchBrowseRiskSubType({
    companyId: companyId || riskData.companyId,
    filters: {
      types: type ? [type as RiskTypeEnum] : undefined,
    },
    pagination: {
      page: 1,
      limit: 200,
    },
  });

  const showSubTypeSection =
    Boolean(type) && (Boolean(subTypes?.results.length) || isMaster);

  const severityOptions = useMemo(
    () =>
      isAiSuggestionSupportedRiskType(type)
        ? getRiskFactorSeverityRadioOptions(type)
        : enumToArray(SeverityEnum, 'value'),
    [type],
  );

  const subTypeRadioOptions = useMemo(() => {
    const browsed = subTypes?.results ?? [];
    const merged: { id: number; name: string }[] = browsed.map((item) => ({
      id: Number(item.id),
      name: item.name,
    }));

    const linked = (riskData as { subTypes?: IRiskFactors['subTypes'] })
      .subTypes?.[0]?.sub_type;

    if (linked?.id != null && linked.name) {
      const linkedId = Number(linked.id);
      if (!merged.some((item) => item.id === linkedId)) {
        merged.push({ id: linkedId, name: linked.name });
      }
    }

    return [
      { id: '', name: '-', tooltip: 'Sem subtipo' },
      ...merged.map((item) => ({
        id: item.id,
        name: formatRiskSubTypeButtonLabel(item.name),
        tooltip: item.name,
      })),
    ];
  }, [riskData, subTypes?.results]);

  const selectedSubTypeValue =
    riskData.subType != null && riskData.subType !== ''
      ? String(riskData.subType)
      : '';

  return (
    <>
      <Box mt={8}>
        <InputForm
          defaultValue={riskData.name}
          autoFocus
          multiline
          minRows={2}
          maxRows={5}
          label="Descrição do risco"
          control={control}
          placeholder={'descrição do fator de risco...'}
          setValue={setValue}
          name="name"
          size="small"
          firstLetterCapitalize
        />
        <Box mt={5} mb={10}>
          <InputForm
            defaultValue={
              Array.isArray(riskData.synonymous)
                ? riskData.synonymous.join('; ')
                : String(riskData.synonymous || '')
            }
            label="Sinônimos"
            control={control}
            placeholder={'sinônimos separados por ponto e vírgula (;)...'}
            setValue={setValue}
            name="synonymous"
            size="small"
          />
        </Box>
        <RadioFormText
          sx={(theme) =>
            riskTypeChoiceSx(
              theme,
              Object.keys(RiskEnum).map((code) => ({ value: code, code })),
            )
          }
          setValue={setValue}
          type="radio"
          control={control}
          defaultValue={riskData.type}
          options={Object.keys(RiskEnum).map((code) => ({
            value: code,
            content: RiskMap[code as RiskEnum].name,
          }))}
          name="type"
          mt={3}
          columns={{ xs: 2, sm: 3, md: 6 }}
        />
        {showSubTypeSection && (
          <Box mt={6}>
            <RadioFormText
              setValue={setValue}
              type="radio"
              label="Subtipo"
              defaultValue={selectedSubTypeValue}
              control={control}
              controlled
              syncDefaultValue={false}
              unmountOnChangeDefault={false}
              optionsFieldName={{ contentField: 'name', valueField: 'id' }}
              options={subTypeRadioOptions}
              name="subType"
              columns={
                type === RiskEnum.QUI ? { xs: 3, sm: 5 } : { xs: 2, sm: 3 }
              }
              sx={(theme) =>
                riskTypeChoiceSx(
                  theme,
                  subTypeRadioOptions.map((option) => ({
                    value: String(option.id),
                    code:
                      option.name === '-'
                        ? 'UNKNOWN'
                        : SUBTYPE_CHIP_BY_NAME[option.name]
                          ? `ERG-${SUBTYPE_CHIP_BY_NAME[option.name].suffix}`
                          : type,
                  })),
                  type === RiskEnum.QUI,
                )
              }
              onChange={(event) => {
                const rawValue = event.target.value;
                const nextSubType =
                  rawValue === '' || rawValue === 'null'
                    ? undefined
                    : String(rawValue);
                setRiskData((current) => ({
                  ...current,
                  subType: nextSubType,
                }));
              }}
            />
            {isMaster && (
              <SActionButton
                size="small"
                sx={{ mt: 2 }}
                onClick={() => setCreateSubTypeOpen(true)}
              >
                Criar subtipo
              </SActionButton>
            )}
          </Box>
        )}
        <ModalCreateRiskSubType
          open={createSubTypeOpen}
          onClose={() => setCreateSubTypeOpen(false)}
          riskType={type as RiskTypeEnum}
          onCreated={(created) => {
            void refetchSubTypes();
            setValue('subType', String(created.id));
            setRiskData((current) => ({
              ...current,
              subType: String(created.id),
            }));
          }}
        />
        <RadioFormText
          type="radio"
          setValue={setValue}
          label="Severidade"
          control={control}
          syncDefaultValue={false}
          unmountOnChangeDefault={false}
          controlled
          options={severityOptions}
          name="severity"
          mt={5}
          mb={5}
          columns={5}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) return;

            setRiskData((current) => ({
              ...current,
              severity: parsed,
            }));
          }}
        />
        {isAiSuggestionSupportedRiskType(type) && !isCatalogReadOnly && (
          <RiskFactorAiSuggestionButton
            subtypeCandidates={(subTypes?.results ?? []).map((item) => ({
              id: Number(item.id),
              name: item.name,
              type: String(type),
            }))}
            form={riskData}
            setRiskData={(updater) =>
              setRiskData(
                (current) =>
                  updater(
                    current as RiskFactorAiSuggestionFormSource,
                  ) as typeof riskData,
              )
            }
            setValue={setValue}
            getValues={props.getValues}
            watch={props.watch}
            sourceContext={
              aiSuggestionSourceContext ?? {
                origin: 'risk-factor-form',
              }
            }
            knownDataExtras={aiSuggestionKnownDataExtras}
          />
        )}
        <InputForm
          defaultValue={riskData.risk}
          multiline
          minRows={2}
          maxRows={5}
          label="Risco"
          control={control}
          sx={{ ...longTextFieldSx, mb: 8 }}
          placeholder={'descrião do risco...'}
          name="risk"
          size="small"
          setValue={setValue}
          firstLetterCapitalize
        />
        <InputForm
          defaultValue={riskData.symptoms}
          multiline
          minRows={2}
          maxRows={5}
          label="Sintomas, Danos ou Qualquer consequência negativa"
          control={control}
          sx={{ ...longTextFieldSx, mb: 8 }}
          placeholder={'descrião dos sintomas...'}
          setValue={setValue}
          name="symptoms"
          size="small"
          firstLetterCapitalize
        />
        <InputForm
          defaultValue={riskData.affectedRegion}
          multiline
          minRows={2}
          maxRows={5}
          label={
            <>
              Região atingida{' '}
              <span style={{ fontSize: 11 }}>
                (Órgãos-alvo ou partes do corpo potencialmente afetadas)
              </span>
            </>
          }
          control={control}
          sx={{ ...longTextFieldSx, mb: 8 }}
          setValue={setValue}
          name="affectedRegion"
          size="small"
          firstLetterCapitalize
        />
        <InputForm
          defaultValue={riskData.absorptionRoutes}
          multiline
          minRows={2}
          maxRows={5}
          label="Vias de absorção / entrada no organismo"
          control={control}
          sx={{ ...longTextFieldSx, mb: 8 }}
          setValue={setValue}
          name="absorptionRoutes"
          size="small"
          firstLetterCapitalize
        />
        <Box mt={8}>
          <AutocompleteForm
            name="unit"
            control={control}
            filterOptions={(x) => x}
            unmountOnChangeDefault
            freeSolo
            fullWidth
            getOptionLabel={(option) => String(option)}
            inputProps={{
              labelPosition: 'top',
              placeholder: 'Informe o método utilizado',
              name: 'unit',
            }}
            setValue={(v) => setValue('unit', String(v))}
            defaultValue={riskData.unit || ''}
            label="Unidade de Medida"
            options={UnMedList}
          />
        </Box>
        <Box mt={8}>
          {type !== RiskEnum.QUI && (
            <AutocompleteForm
              name="method"
              control={control}
              filterOptions={(x) => x}
              unmountOnChangeDefault
              freeSolo
              fullWidth
              getOptionLabel={(option) => String(option)}
              inputProps={{
                labelPosition: 'top',
                placeholder: 'Informe o método utilizado',
                name: 'method',
              }}
              setValue={(v) => setValue('method', String(v))}
              defaultValue={riskData.method || ''}
              label="Método"
              options={[]}
            />
          )}
          {type === RiskEnum.QUI &&
            (!showNioshLookup || !riskCompanyId || !riskData.id) && (
              <Box sx={{ color: 'text.primary' }}>
                Método · Salve o fator de risco para consultar e vincular
                métodos.
              </Box>
            )}
          {showNioshLookup && riskCompanyId && riskData.id && (
            <Box mt={2}>
              <HoMethodNioshLookup
                key={riskData.id}
                companyId={riskCompanyId}
                agent={{
                  id: riskData.id,
                  name: riskData.name,
                  cas: riskData.cas,
                }}
                recorded={Boolean(hasNioshSearch) && !riskData.method}
                inRiskEditor
                allowCatalogLink={Boolean(isMaster && isSystemRisk)}
                onRecorded={(evidence) =>
                  setRiskData((current) =>
                    current.id === riskData.id
                      ? {
                          ...current,
                          json: {
                            ...current.json,
                            nioshMethodSearch: evidence,
                          },
                        }
                      : current,
                  )
                }
              />
            </Box>
          )}
          {type === RiskEnum.QUI && (
            <InputForm
              name="method"
              control={control}
              defaultValue={riskData.method ?? ''}
              setValue={setValue}
              label="Referências anotadas"
              helperText={
                hasNioshSearch ? NIOSH_METHOD_NOT_FOUND_REFERENCE : undefined
              }
              variant="outlined"
              placeholder="Informe referências de métodos para consulta"
              multiline
              minRows={2}
              maxRows={5}
              size="small"
              uneditable={isCatalogReadOnly}
              sx={{ mt: 4 }}
            />
          )}
        </Box>
        <Box mt={8}>
          <InputForm
            setValue={setValue}
            defaultValue={riskData.appendix}
            label="Anexo"
            control={control}
            sx={{ width: ['100%', 600] }}
            placeholder={'exemplo: 1'}
            name="appendix"
            size="small"
          />
        </Box>
        <Box mt={8}>
          <AutocompleteForm
            name="grauInsalubridade"
            control={control}
            freeSolo={false}
            fullWidth
            getOptionLabel={(option) =>
              GrauInsalubridadeOptions.find((o) => o.value === option)?.label ||
              ''
            }
            inputProps={{
              labelPosition: 'top',
              placeholder: 'selecione o grau de insalubridade...',
            }}
            setValue={(v) => setValue('grauInsalubridade', v)}
            defaultValue={riskData.grauInsalubridade || null}
            label="Grau de Insalubridade"
            options={[null, ...GrauInsalubridadeOptions.map((o) => o.value)]}
          />
        </Box>
        <Box mt={8}>
          <AutocompleteForm
            name="otherAppendix"
            control={control}
            filterOptions={(x) => x}
            unmountOnChangeDefault
            freeSolo
            fullWidth
            getOptionLabel={(option) => String(option)}
            inputProps={{
              labelPosition: 'top',
              placeholder: 'exemplo: ACGH, NR 16 Anexo 1...',
              name: 'otherAppendix',
            }}
            setValue={(v) => setValue('otherAppendix', String(v))}
            defaultValue={riskData.otherAppendix || ''}
            label="Outras Normas"
            options={[
              'ACGH',
              'NR 16 Anexo 1',
              'NR 16 Anexo 2',
              'NR 16 Anexo 3',
              'NR 16 Anexo 4',
              'NR 16 Anexo 5',
            ]}
          />
        </Box>
        <Box mt={8}>
          <InputForm
            setValue={setValue}
            defaultValue={riskData.propagation}
            label="Meio de Propagação"
            control={control}
            sx={{ width: ['100%', 600] }}
            placeholder={'exemplo: ar, água, contato...'}
            name="propagation"
            size="small"
          />
        </Box>
      </Box>

      <Box sx={{ ml: 7, mt: 5 }}>
        <SSwitch
          onChange={() => {
            setRiskData({
              ...riskData,
              isEmergency: !riskData.isEmergency,
            });
          }}
          checked={riskData.isEmergency}
          label="Vincular ao plano de emergencia"
          sx={{ mr: 4 }}
          color="text.light"
        />
      </Box>
      <Box flex={1} mt={12}>
        <Esocial24RiskSelect
          type={type}
          disabled={!type}
          onChange={(data) => {
            setRiskData((d) => ({
              ...d,
              esocial: data,
            }));
          }}
          inputProps={{
            labelPosition: 'top',
            placeholder: 'selecione código eSocial...',
          }}
          unmountOnChangeDefault
          defaultValue={riskData?.esocial}
          name="esocial"
          label="Código eSocial"
          control={control}
        />
      </Box>
      <Box flex={1} mt={12}>
        <RiskActivityContent {...props} />
      </Box>
    </>
  );
};
