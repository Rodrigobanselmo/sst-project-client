import {
  biologicalReview,
  biologicalClassification,
} from 'core/utils/biological-review';
import {
  riskInsalubrity,
  nr15ChemicalReview,
  hasActivityLinkedInsalubrity,
} from 'core/utils/risk-insalubrity';
import { isPppAgentCode } from 'core/utils/risk-ppp-policy';
import { RiskClassificationTags } from 'components/atoms/RiskClassificationTags';
import {
  ESOCIAL_NOT_IDENTIFIED,
  ESOCIAL_UNASSESSED,
  isEsocialClassificationOption,
  riskEsocialClassification,
} from 'core/utils/risk-esocial-classification';
import { IEsocialTable24 } from 'core/interfaces/api/IEsocial';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { riskTypeChoiceSx } from '../RiskEditorFields/risk-editor.styles';
import { SUBTYPE_CHIP_BY_NAME } from 'core/utils/risk-chip.util';

import React, { FC, useMemo, useState } from 'react';
import { NioshAdditionalFields } from '../RiskQuiContent/NioshAdditionalFields';
import {
  hasCurrentNioshNotFoundSearch,
  NIOSH_METHOD_NOT_FOUND_REFERENCE,
} from 'core/utils/niosh-method-search.util';

import { Box } from '@mui/material';
import AddRounded from '@mui/icons-material/AddRounded';
import { RiskEditorBlock } from '../RiskEditorFields/RiskEditorBlock';
import { HoMethodNioshLookup } from '@v2/pages/companies/ho-methods/components/HoMethodNioshLookup';
import { SSwitch } from 'components/atoms/SSwitch';
import { AutocompleteForm } from 'components/molecules/form/autocomplete';
import { InputForm } from 'components/molecules/form/input';
import { RadioFormText } from 'components/molecules/form/radio-text';
import { Esocial24RiskSelect } from 'components/organisms/inputSelect/Esocial24RiskSelect/Esocial24RiskSelect';
import {
  GrauInsalubridadeOptions,
  GrauInsalubridadeEnum,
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
  const activityLinkedInsalubrity = hasActivityLinkedInsalubrity(riskData);
  const biological = biologicalReview(riskData);
  const biologicalTag = biologicalClassification(riskData);
  const fixedBiological =
    !!biological && biological.legalBasis !== 'UNSPECIFIED';
  const nr15Review = nr15ChemicalReview(riskData);
  const nr15Classification = riskInsalubrity(riskData);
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
      { id: '', name: 'Sem subtipo', tooltip: 'Sem subtipo' },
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
      <Box>
        <RiskEditorBlock
          title="Identificação"
          description="Nome e termos usados para localizar este fator no catálogo."
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'minmax(0, 1fr) 260px',
              },
              gap: 10,
              alignItems: 'start',
            }}
          >
            <Box
              sx={{
                minWidth: 0,
                pt: 2,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 4,
              }}
            >
              <Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
                <InputForm
                  labelPosition="center"
                  defaultValue={riskData.name}
                  autoFocus
                  multiline
                  minRows={1}
                  maxRows={3}
                  label="Perigo ou Fator de Risco Ocupacional (P/FRO)"
                  variant="standard"
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '&&&& .MuiInput-root': {
                      backgroundColor: 'transparent',
                      boxShadow: 'none',
                      borderRadius: 0,
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: 22, sm: 30 },
                      fontWeight: 600,
                      lineHeight: 1.3,
                    },
                  }}
                  required
                  control={control}
                  placeholder={'Informe o perigo ou fator de risco ocupacional'}
                  setValue={setValue}
                  name="name"
                  size="small"
                  firstLetterCapitalize
                />
              </Box>
              <RiskClassificationTags risk={riskData} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <RadioFormText
                type="radio"
                setValue={setValue}
                label="Severidade"
                sx={(theme) => ({
                  width: 260,
                  maxWidth: '100%',
                  '&& input + span': {
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 44,
                    minWidth: 44,
                    height: 44,
                    padding: 0,
                    borderRadius: '50%',
                    boxShadow: 'none',
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                    color: theme.palette.text.primary,
                    fontSize: 17,
                    fontWeight: 600,
                  },
                  '&& input:checked + span': {
                    backgroundColor: theme.palette.primary.emphasisBackground,
                    color: theme.palette.primary.onEmphasis,
                    borderColor: theme.palette.primary.emphasisBackground,
                    outline: 'none',
                  },
                  '&& input + span:focus-visible': {
                    outline: `2px solid ${theme.palette.primary.main}`,
                    outlineOffset: 3,
                  },
                })}
                control={control}
                syncDefaultValue={false}
                unmountOnChangeDefault={false}
                controlled
                options={severityOptions}
                name="severity"
                mt={0}
                mb={0}
                columns={5}
                onChange={(event) => {
                  const parsed = Number(event.target.value);
                  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5)
                    return;

                  setRiskData((current) => ({
                    ...current,
                    severity: parsed,
                  }));
                }}
              />
            </Box>
          </Box>
          <Box
            mt={5}
            mb={10}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: type === 'QUI' ? 'minmax(0, 1fr) 260px' : 'minmax(0, 1fr)',
              },
              gap: 10,
              '& > *': { minWidth: 0 },
            }}
          >
            <InputForm
              labelPosition="center"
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
            {type === 'QUI' && (
              <InputForm
                labelPosition="center"
                setValue={setValue}
                defaultValue={riskData.cas}
                label="Nº CAS"
                InputLabelProps={{ shrink: true }}
                control={control}
                placeholder="número CAS..."
                name="cas"
                size="small"
              />
            )}
          </Box>
          {type === 'QUI' && (
            <NioshAdditionalFields riskData={riskData} group="identification" />
          )}
        </RiskEditorBlock>
        <RiskEditorBlock
          title="Classificação"
          description="Tipo e subtipo do fator de risco."
        >
          <RadioFormText
            label="Tipo de risco"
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
                        option.name === 'Sem subtipo'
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
                  appearance="command"
                  size="small"
                  startIcon={<AddRounded />}
                  sx={{ mt: 4 }}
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
        </RiskEditorBlock>
        <RiskEditorBlock
          title="Efeitos e exposição"
          description="Descreva os possíveis danos e as formas de contato com o agente."
          toolbar={
            isAiSuggestionSupportedRiskType(type) &&
            !isCatalogReadOnly && (
              <RiskFactorAiSuggestionButton
                compactConfiguration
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
            )
          }
        >
          <Box sx={{ mb: 8 }}>
            <InputForm
              labelPosition="center"
              defaultValue={riskData.risk}
              multiline
              minRows={2}
              maxRows={5}
              label="Risco"
              control={control}
              sx={{ ...longTextFieldSx, mb: 8 }}
              placeholder={'Descreva o risco...'}
              name="risk"
              size="small"
              setValue={setValue}
              firstLetterCapitalize
            />
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 8,
            }}
          >
            <InputForm
              labelPosition="center"
              defaultValue={riskData.symptoms}
              multiline
              minRows={2}
              maxRows={5}
              label="Sintomas, danos e consequências"
              control={control}
              sx={{ ...longTextFieldSx, mb: 8 }}
              placeholder={'Descreva os possíveis danos à saúde...'}
              setValue={setValue}
              name="symptoms"
              size="small"
              firstLetterCapitalize
            />
            <InputForm
              labelPosition="center"
              defaultValue={riskData.affectedRegion}
              multiline
              minRows={2}
              maxRows={5}
              label="Região atingida"
              helperText="Órgãos-alvo ou partes do corpo potencialmente afetadas."
              control={control}
              sx={{ ...longTextFieldSx, mb: 8 }}
              setValue={setValue}
              name="affectedRegion"
              size="small"
              firstLetterCapitalize
            />
            <InputForm
              labelPosition="center"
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
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.propagation}
              label="Meio de Propagação"
              control={control}
              multiline
              minRows={2}
              maxRows={5}
              sx={{ ...longTextFieldSx, mb: 8 }}
              placeholder="exemplo: ar, água, contato..."
              name="propagation"
              size="small"
            />
          </Box>
          {type === 'QUI' && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',
                  md: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 8,
                mt: 8,
              }}
            >
              <InputForm
                labelPosition="center"
                setValue={setValue}
                defaultValue={riskData.carnogenicityACGIH}
                label="Carcinogenicidade ACGIH"
                InputLabelProps={{ shrink: true }}
                control={control}
                name="carnogenicityACGIH"
                size="small"
                fullWidth
              />
              <InputForm
                labelPosition="center"
                setValue={setValue}
                defaultValue={riskData.carnogenicityLinach}
                label="Carcinogenicidade LINACH"
                InputLabelProps={{ shrink: true }}
                control={control}
                name="carnogenicityLinach"
                size="small"
                fullWidth
              />
            </Box>
          )}
          {type === 'QUI' && (
            <>
              <NioshAdditionalFields riskData={riskData} group="cancer" />
              <NioshAdditionalFields riskData={riskData} group="evidence" />
            </>
          )}
        </RiskEditorBlock>
        <RiskEditorBlock
          title="Avaliação e referências"
          description="Unidade de medida, método de avaliação e referências técnicas."
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md:
                  type === RiskEnum.QUI
                    ? 'minmax(0, 1fr)'
                    : 'repeat(2, minmax(0, 1fr))',
              },
              gap: 8,
            }}
          >
            <Box mt={4}>
              <AutocompleteForm
                name="unit"
                control={control}
                filterOptions={(x) => x}
                unmountOnChangeDefault
                freeSolo
                fullWidth
                getOptionLabel={(option) => String(option)}
                inputProps={{
                  labelPosition: 'center',
                  placeholder: 'Selecione ou informe a unidade',
                  name: 'unit',
                }}
                setValue={(v) => setValue('unit', String(v))}
                defaultValue={riskData.unit || ''}
                label="Unidade de Medida"
                options={UnMedList}
              />
            </Box>
            <Box mt={4}>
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
                    labelPosition: 'center',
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
                  labelPosition="center"
                  name="method"
                  control={control}
                  defaultValue={riskData.method ?? ''}
                  setValue={setValue}
                  label="Referências anotadas"
                  helperText={
                    hasNioshSearch
                      ? NIOSH_METHOD_NOT_FOUND_REFERENCE
                      : undefined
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
          </Box>
          {type === 'QUI' && (
            <NioshAdditionalFields riskData={riskData} group="references" />
          )}
        </RiskEditorBlock>
        <RiskEditorBlock
          title="Enquadramento e prevenção"
          description="Referências normativas, prevenção e informações para o eSocial."
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                lg: 'repeat(4, minmax(0, 1fr))',
              },
              gap: 8,
              mt: 4,
              alignItems: 'start',
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <InputForm
                labelPosition="center"
                setValue={setValue}
                defaultValue={riskData.appendix}
                label="Anexo"
                uneditable={fixedBiological}
                control={control}
                sx={{ width: '100%' }}
                placeholder={'exemplo: 1'}
                name="appendix"
                size="small"
              />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <AutocompleteForm
                name="grauInsalubridade"
                readOnly={activityLinkedInsalubrity || fixedBiological}
                forcePopupIcon={
                  activityLinkedInsalubrity || fixedBiological
                    ? false
                    : undefined
                }
                disableClearable={activityLinkedInsalubrity || fixedBiological}
                control={control}
                freeSolo={false}
                fullWidth
                getOptionLabel={(option) =>
                  GrauInsalubridadeOptions.find((o) => o.value === option)
                    ?.label || ''
                }
                inputProps={{
                  labelPosition: 'center',
                  placeholder:
                    biological?.status === 'SCENARIO_DEPENDENT'
                      ? 'Enquadramento definido no cenário de uso'
                      : biological?.status === 'NO_SPECIFIC_ENTRY'
                        ? 'Não se enquadra como insalubre · NR-15'
                        : biological?.legalBasis === 'RPS_ANNEX_IV'
                          ? 'Não se aplica ao cadastro previdenciário'
                          : activityLinkedInsalubrity
                            ? 'Grau vinculado à atividade'
                            : 'selecione o grau de insalubridade...',
                }}
                setValue={(v) => {
                  setValue('grauInsalubridade', v);
                  setRiskData((previous) => ({
                    ...previous,
                    grauInsalubridade:
                      (v as GrauInsalubridadeEnum) || undefined,
                  }));
                }}
                defaultValue={riskData.grauInsalubridade || null}
                label="Grau de Insalubridade"
                options={[
                  null,
                  ...GrauInsalubridadeOptions.map((o) => o.value),
                ]}
              />
              {nr15Review && nr15Classification && (
                <Box
                  sx={{
                    mt: 3,
                    color: 'text.secondary',
                    fontSize: 12,
                    lineHeight: 1.5,
                  }}
                >
                  <Box sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {nr15Classification.label}
                  </Box>
                  <Box>{nr15Review.subject}</Box>
                  <Box sx={{ mt: 2 }}>{nr15Review.condition}</Box>
                  <Box
                    component="a"
                    target="_blank"
                    rel="noopener noreferrer"
                    href="https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-15-atualizada-2025.pdf"
                    sx={{
                      display: 'inline-block',
                      mt: 2,
                      color: 'text.primary',
                      textDecoration: 'underline',
                    }}
                  >
                    Fonte: MTE · NR-15 · Anexo {nr15Review.annex}
                  </Box>
                </Box>
              )}
              {biological?.status === 'SCENARIO_DEPENDENT' && (
                <Box sx={{ mt: 3, color: 'text.secondary', fontSize: 12 }}>
                  Enquadramento definido no cenário de uso, por seleção das
                  referências opcionais independentes.
                </Box>
              )}
              {biological?.status === 'NO_SPECIFIC_ENTRY' && (
                <Box
                  sx={{
                    mt: 3,
                    color: 'text.secondary',
                    fontSize: 12,
                    lineHeight: 1.5,
                  }}
                >
                  Não se enquadra como insalubre · NR-15 (descrição cadastrada).
                </Box>
              )}
              {biological && biologicalTag && (
                <Box
                  sx={{
                    mt: 3,
                    fontSize: 12,
                    lineHeight: 1.5,
                    overflowWrap: 'anywhere',
                  }}
                >
                  <Box sx={{ color: 'text.primary' }}>
                    {biologicalTag.label}
                  </Box>
                  <Box sx={{ mt: 2, color: 'text.secondary' }}>
                    {biological.normativeReference}
                  </Box>
                  <Box sx={{ mt: 2, color: 'text.secondary' }}>
                    {biological.condition}
                  </Box>
                  {biological.sources.map((url) => (
                    <Box
                      key={url}
                      component="a"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        display: 'block',
                        mt: 2,
                        color: 'text.primary',
                        textDecoration: 'underline',
                      }}
                    >
                      Fonte oficial ·{' '}
                      {url.includes('nr-15')
                        ? 'NR-15, Anexo 14'
                        : url.includes('planalto')
                          ? 'Decreto 3.048, Anexo IV'
                          : url.includes('portalin')
                            ? 'INSS — IN 128'
                            : 'Tabela 24 do eSocial'}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <AutocompleteForm
                name="otherAppendix"
                control={control}
                filterOptions={(x) => x}
                unmountOnChangeDefault
                freeSolo
                fullWidth
                getOptionLabel={(option) => String(option)}
                inputProps={{
                  labelPosition: 'center',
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
            <Box sx={{ minWidth: 0 }}>
              <Esocial24RiskSelect
                includeClassification
                type={type}
                disabled={
                  !type ||
                  (!!biological && biological.legalBasis !== 'UNSPECIFIED')
                }
                onChange={(data) => {
                  setRiskData((d) => ({
                    ...d,
                    esocial:
                      data && !isEsocialClassificationOption(data.id)
                        ? data
                        : undefined,
                    isPPP: isPppAgentCode(data?.id),
                    esocialCode:
                      data && !isEsocialClassificationOption(data.id)
                        ? data.id
                        : '',
                    json: {
                      ...d.json,
                      esocialClassification: {
                        status:
                          data?.id === ESOCIAL_NOT_IDENTIFIED
                            ? 'NOT_IDENTIFIED'
                            : data && !isEsocialClassificationOption(data.id)
                              ? 'CODE_IDENTIFIED'
                              : 'UNASSESSED',
                        source: 'MANUAL',
                      },
                    },
                  }));
                }}
                inputProps={{
                  labelPosition: 'center',
                  placeholder: 'selecione código eSocial...',
                }}
                unmountOnChangeDefault
                defaultValue={
                  riskData.esocial ||
                  ((riskData.esocialCode
                    ? { id: riskData.esocialCode, name: '' }
                    : {
                        id:
                          riskEsocialClassification(riskData).status ===
                          'NOT_IDENTIFIED'
                            ? ESOCIAL_NOT_IDENTIFIED
                            : ESOCIAL_UNASSESSED,
                        name: riskEsocialClassification(riskData).label,
                      }) as IEsocialTable24)
                }
                name="esocial"
                label="Código eSocial"
                control={control}
              />
            </Box>
          </Box>
          <Box sx={{ mt: 6 }}>
            <SSwitch
              onChange={() => {
                setRiskData({
                  ...riskData,
                  isEmergency: !riskData.isEmergency,
                });
              }}
              checked={riskData.isEmergency}
              label="Vincular ao plano de emergência"
              formControlProps={{ sx: { ml: 0 } }}
              sx={{ mr: 4 }}
              color="text.light"
            />
          </Box>
          <RiskActivityContent {...props} />
        </RiskEditorBlock>
      </Box>
    </>
  );
};
