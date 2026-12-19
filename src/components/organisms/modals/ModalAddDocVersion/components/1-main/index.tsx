import {
  documentModelApplicationDisabledReason,
  documentModelEstablishmentDisabledReason,
  documentApplicationRequirement,
  dropUnavailableFrpsFilters,
  normalizeDocumentApplicationClassifications,
} from '../../helpers/document-application-policy';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import { Box } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { DatePickerForm } from 'components/molecules/form/date-picker/DatePicker';
import { InputForm } from 'components/molecules/form/input';
import { RadioForm } from 'components/molecules/form/radio';
import { SModalButtons } from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { DocumentModelSelect } from 'components/organisms/inputSelect/DocumentModelSelect/DocumentModelSelect';
import { DocumentModelPgrClassificationFilters } from 'components/organisms/tables/DocumentModelTable/DocumentModelPgrClassificationFilters';
import AnimatedStep from 'components/organisms/main/Wizard/components/AnimatedStep/AnimatedStep';
import {
  DocumentModelClassificationEnum,
  filterClassificationsForDocumentType,
  getDocumentModelSelectorClassificationsForType,
} from 'project/enum/document-model-classification.enum';

import { IUseMainActionsModal } from '../../hooks/useMainActions';
import {
  CREATION_DATE_LOCKED_MESSAGE,
  DOCUMENT_VERSION_FAMILY_OPTIONS,
} from '../../helpers/document-dates.helpers';
import { formatRevisionDisplayLabel } from '../../helpers/document-version.helpers';
import { modalDatePickerCalendarProps } from '../../constants/date-picker-props';
import { DocumentFiltersModal } from './components/DocumentFiltersModal';
import { DocumentRiskFilterModal } from './components/DocumentRiskFilterModal';
import { DocumentAppliedFiltersSummary } from './components/DocumentAppliedFiltersSummary';
import { DocumentAppliedRiskFilterSummary } from './components/DocumentAppliedRiskFilterSummary';
import { SignatureAndValidation } from './components/SignatureAndValidation';
import { useMainStep } from './hooks/useMainStep';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { useDocumentRiskFilterRisks } from './hooks/useDocumentRiskFilterRisks';
import {
  buildDocumentRiskFilterSummary,
  buildDocumentRiskFilterTree,
} from './helpers/document-risk-filter.helpers';
import { FormApplicationBrowseAutocomplete } from '@v2/components/organisms/forms/FormApplicationBrowseAutocomplete/FormApplicationBrowseAutocomplete';
import { useQueryDocumentModels } from 'core/services/hooks/queries/useQueryDocumentModels/useQueryDocumentModels';
import {
  chipAvailability,
  COMBINATION_EMPTY_MESSAGE,
  frpsNoticePertinent,
  openCatalogCount,
  selectableModels,
  selectedModelRemainsEligible,
  selectorNotice,
} from '../../helpers/document-model-selector-availability';

export const MainModalStep = (props: IUseMainActionsModal) => {
  const propsStep = useMainStep(props);
  const {
    onSubmit,
    control,
    onCloseUnsaved,
    loading,
    setValue,
    company,
    creationDateLocked,
    nextVersion,
    loadingDates,
    datesError,
    retryDates,
    onVersionFamilyChange,
    documentFilters,
    setDocumentFilters,
    clearDocumentFilters,
    removeDocumentFilterItem,
    riskFilter,
    setRiskFilter,
    clearRiskFilter,
    formApplicationId,
    setFormApplicationId,
    setFormApplicationPickerStatus,
    activeModel,
    modelValidationError,
    validatingModel,
    retryModelValidation,
    workspaceIsOwner,
    applications,
    applicationsStatus,
    retryApplications,
    applicationRequirement,
    applicationValidationMessage,
    applicationSubmitAttempted,
    isRegenerateMode,
    lockedVersion,
    missingGenerationSnapshot,
  } = propsStep;

  const { data, setData, type } = props;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [riskFiltersOpen, setRiskFiltersOpen] = useState(false);
  const isPgrDocument = type === DocumentTypeEnum.PGR;
  const isFrpsDocument = type === DocumentTypeEnum.FRPS;
  const scopeIds = useMemo(
    () => documentFilters.selecteds.map((item) => item.id),
    [documentFilters.selecteds],
  );
  const { risks: contextualPgrRisks } = useDocumentRiskFilterRisks({
    companyId: data.companyId,
    workspaceId: data.workspaceId,
    scopeIds,
    enabled: isPgrDocument,
  });
  const riskFilterSummary = useMemo(() => {
    if (!isPgrDocument || !riskFilter) return null;

    return buildDocumentRiskFilterSummary(
      buildDocumentRiskFilterTree(contextualPgrRisks),
      riskFilter,
    );
  }, [contextualPgrRisks, isPgrDocument, riskFilter]);

  const creationDateValue = data.documentCreatedAt ?? data.validityStart;
  const emissionDateValue = data.documentDate;
  const creationDefaultDate = useMemo(() => {
    const raw = creationDateValue;
    if (!raw) return undefined;

    const parsed = raw instanceof Date ? raw : new Date(raw);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }, [creationDateValue]);

  const emissionDefaultDate = useMemo(() => {
    const raw = emissionDateValue;
    if (!raw) return creationDefaultDate;

    const parsed = raw instanceof Date ? raw : new Date(raw);
    return Number.isNaN(parsed.getTime()) ? creationDefaultDate : parsed;
  }, [emissionDateValue, creationDefaultDate]);
  const [classificationSelections, setClassificationFilters] = useState<
    DocumentModelClassificationEnum[]
  >([]);
  const restoredFilters = useRef(false);
  useEffect(() => {
    if (restoredFilters.current || !type) return;
    const source = data.model?.classifications;
    if (!source?.length) return;
    restoredFilters.current = true;
    setClassificationFilters(filterClassificationsForDocumentType(source, type));
  }, [data.model, type]);

  const selectedApplication = applications.find(
    (application) => application.id === formApplicationId,
  );
  const wantsFrps =
    isFrpsDocument ||
    applicationRequirement.required ||
    classificationSelections.some((tag) =>
      [
        DocumentModelClassificationEnum.COM_FRPS,
        DocumentModelClassificationEnum.COPSOQ_III,
        DocumentModelClassificationEnum.NAO_COPSOQ_III,
      ].includes(tag),
    );
  const excludesFrps =
    applicationRequirement.excludes ||
    classificationSelections.includes(DocumentModelClassificationEnum.SEM_FRPS);
  const getModelDisabledReason = (
    model: Parameters<typeof documentModelApplicationDisabledReason>[0],
  ) =>
    documentModelEstablishmentDisabledReason(model, workspaceIsOwner) ||
    documentModelApplicationDisabledReason(
      model,
      applications,
      applicationsStatus,
      formApplicationId,
    );
  const selectedApplicationMethod = selectedApplication?.method;
  // The selected instrument determines its method filter without another state copy.
  const classificationFilters = useMemo(() => {
    if (!selectedApplicationMethod || !wantsFrps)
      return classificationSelections;
    return [
      ...classificationSelections.filter(
        (tag) =>
          ![
            DocumentModelClassificationEnum.COPSOQ_III,
            DocumentModelClassificationEnum.NAO_COPSOQ_III,
          ].includes(tag),
      ),
      selectedApplicationMethod === 'COPSOQ_III'
        ? DocumentModelClassificationEnum.COPSOQ_III
        : DocumentModelClassificationEnum.NAO_COPSOQ_III,
    ];
  }, [classificationSelections, selectedApplicationMethod, wantsFrps]);

  const catalogQuery = useQueryDocumentModels(
    1,
    {
      type,
      complete: true,
      ...(data.workspaceId ? { workspaceId: data.workspaceId } : {}),
    },
    1,
    data.companyId,
    { enabled: Boolean(type && data.companyId), staleTime: 0 },
  );
  const catalogStatus: 'loading' | 'error' | 'ready' = catalogQuery.isError
    ? 'error'
    : catalogQuery.isLoading
      ? 'loading'
      : 'ready';
  const selectorContext = useMemo(
    () => ({
      documentType: type,
      workspaceId: data.workspaceId,
      workspaceIsOwner,
      applications,
      applicationsStatus,
      selectedApplicationId: formApplicationId,
      catalogStatus,
    }),
    [
      type,
      data.workspaceId,
      workspaceIsOwner,
      applications,
      applicationsStatus,
      formApplicationId,
      catalogStatus,
    ],
  );
  const notice = useMemo(
    () => selectorNotice(catalogQuery.data, classificationFilters, selectorContext),
    [catalogQuery.data, classificationFilters, selectorContext],
  );
  const availableModels = useMemo(
    () => selectableModels(catalogQuery.data, classificationFilters, selectorContext),
    [catalogQuery.data, classificationFilters, selectorContext],
  );
  const availability = useMemo(() => {
    const entries = getDocumentModelSelectorClassificationsForType(type).map(
      ({ value }) =>
        [value, chipAvailability(catalogQuery.data, classificationFilters, value, selectorContext)] as const,
    );
    return Object.fromEntries(entries);
  }, [catalogQuery.data, classificationFilters, selectorContext, type]);
  const modelQuery = useMemo(
    () => ({
      type,
      ...(data.workspaceId ? { workspaceId: data.workspaceId } : {}),
    }),
    [type, data.workspaceId],
  );
  const frpsPertinent = frpsNoticePertinent(classificationFilters, activeModel);
  const chosenFrpsReason =
    frpsPertinent && activeModel
      ? documentModelApplicationDisabledReason(
          activeModel,
          applications,
          applicationsStatus,
          formApplicationId,
        )
      : undefined;

  const handleClassificationFiltersChange = (
    next: DocumentModelClassificationEnum[],
  ) => {
    const filtered = normalizeDocumentApplicationClassifications(
      type ? filterClassificationsForDocumentType(next, type) : next,
      classificationFilters,
      type,
    );
    setClassificationFilters(filtered);
    if (filtered.includes(DocumentModelClassificationEnum.SEM_FRPS))
      setFormApplicationId(null);

    setData((current) => {
      if (
        !current.model ||
        selectedModelRemainsEligible(
          current.model,
          catalogQuery.data,
          filtered,
          selectorContext,
        )
      ) {
        return current;
      }

      setValue('model', null);
      return { ...current, modelId: undefined, model: undefined };
    });
  };

  useEffect(() => {
    if (applicationsStatus !== 'ready' || type !== DocumentTypeEnum.PGR) return;
    const eligible = applications.filter((application) => application.documentEligible === true);
    const next = dropUnavailableFrpsFilters(
      classificationSelections,
      eligible.length,
      applicationsStatus,
      type,
    );
    const selectedIsEligible =
      !formApplicationId || eligible.some((application) => application.id === formApplicationId);
    if (!selectedIsEligible) setFormApplicationId(null);
    const filtersChanged = next.length !== classificationSelections.length;
    const modelStale =
      catalogStatus === 'ready' &&
      Boolean(data.model) &&
      !selectedModelRemainsEligible(data.model, catalogQuery.data, next, selectorContext);
    if (filtersChanged || modelStale) handleClassificationFiltersChange(next);
  }, [
    applications,
    applicationsStatus,
    catalogQuery.data,
    catalogStatus,
    classificationSelections,
    data.model,
    formApplicationId,
    selectorContext,
    type,
  ]);

  const buttons = [
    {},
    {
      text: isRegenerateMode ? 'Salvar e regerar' : 'Criar versão',
      variant: 'contained',
      onClick: () => onSubmit(),
    },
  ] as IModalButton[];

  return (
    <div>
      <AnimatedStep>
        <SFlex gap={8} direction="column" mt={8}>
          {!isRegenerateMode && (
            <RadioForm
              setValue={setValue}
              defaultValue={data.versionFamily ?? 'test'}
              label="Família da versão"
              control={control}
              name="versionFamily"
              options={[...DOCUMENT_VERSION_FAMILY_OPTIONS]}
              onChange={(e) => {
                onVersionFamilyChange(e.target.value as 'test' | 'official');
              }}
            />
          )}

          <SFlex direction="column" gap={2}>
            <SText color="text.label" fontSize={14}>
              {isRegenerateMode ? 'Revisão selecionada' : 'Próxima versão'}
            </SText>
            <SText fontSize={18} fontWeight={500}>
              {isRegenerateMode
                ? formatRevisionDisplayLabel(lockedVersion ?? '0.0.0')
                : loadingDates
                  ? 'Consultando próxima revisão…'
                  : datesError
                    ? 'Não foi possível consultar a próxima revisão.'
                    : nextVersion
                      ? formatRevisionDisplayLabel(nextVersion)
                      : 'Consultando próxima revisão…'}
            </SText>
            {!isRegenerateMode && datesError && (
              <SActionButton onClick={retryDates}>
                Tentar novamente
              </SActionButton>
            )}
          </SFlex>

          {missingGenerationSnapshot && (
            <SText color="warning.main" fontSize={13}>
              Esta revisão não possui filtros salvos. Selecione os filtros antes
              de regerar para preservar o recorte desejado.
            </SText>
          )}

          <InputForm
            setValue={setValue}
            defaultValue={data?.name}
            label="Nome do documento"
            control={control}
            placeholder={'nome do documento...'}
            name="name"
            size="small"
            smallPlaceholder
            firstLetterCapitalize
          />

          <InputForm
            label="Descrição da revisão*"
            minRows={2}
            setValue={setValue}
            maxRows={4}
            control={control}
            placeholder={'ex.: Primeira emissão, Revisão anual...'}
            name="doc_description"
            defaultValue={
              (data as { doc_description?: string }).doc_description
            }
            size="small"
            smallPlaceholder
            multiline
          />

          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              {notice.kind === 'loading' && (
                <SText role="status" color="text.secondary" fontSize={13}>
                  Consultando os modelos disponíveis…
                </SText>
              )}
              {notice.kind === 'error' && (
                <Box role="alert">
                  <SText color="error.main" fontSize={13} mb={4}>
                    Não foi possível consultar os modelos. A lista não está vazia por causa das classificações.
                  </SText>
                  <SActionButton onClick={() => catalogQuery.refetch()}>
                    Tentar novamente
                  </SActionButton>
                </Box>
              )}
              {notice.kind === 'empty-catalog' && (
                <SText role="status" color="text.secondary" fontSize={13}>
                  Nenhum modelo está cadastrado ou elegível para este tipo de documento nesta empresa.
                </SText>
              )}
              {notice.kind === 'combination' && (
                <SText role="status" color="text.secondary" fontSize={13}>
                  {COMBINATION_EMPTY_MESSAGE}
                </SText>
              )}
              {notice.kind === 'eligibility' && (
                <SText role="status" color="text.secondary" fontSize={13}>
                  {notice.reason}
                </SText>
              )}
              {notice.kind === 'ready' && (
                <SText color="text.secondary" fontSize={13}>
                  {notice.count === 1
                    ? '1 modelo disponível para seleção.'
                    : `${notice.count} modelos disponíveis para seleção.`}
                </SText>
              )}
            </Box>
            {classificationSelections.length > 0 && (
              <Box
                component="button"
                type="button"
                onClick={() => handleClassificationFiltersChange([])}
                sx={{
                  border: 0,
                  background: 'transparent',
                  color: 'text.secondary',
                  cursor: 'pointer',
                  font: 'inherit',
                  fontSize: 13,
                  lineHeight: 1.4,
                  p: 0,
                  whiteSpace: 'nowrap',
                  textDecoration: 'underline',
                  textUnderlineOffset: '2px',
                }}
              >
                Limpar filtros
              </Box>
            )}
          </Box>
          {type && (
            <Box
              sx={{
                ml: 0,
                '& > div': { ml: 0 },
                '& button': { borderRadius: '999px' },
              }}
            >
              <DocumentModelPgrClassificationFilters
                documentType={type}
                active={classificationFilters}
                onChange={handleClassificationFiltersChange}
                availability={availability}
                totalCount={openCatalogCount(catalogQuery.data, selectorContext)}
                includeDerived
              />
            </Box>
          )}

          <Box mb={5} mt={3} maxWidth={['400px']}>
            <DocumentModelSelect
              fullWidth
              onChange={(data) => {
                if (data && documentApplicationRequirement(data).excludes)
                  setFormApplicationId(null);
                setData((d) => ({
                  ...d,
                  modelId: data ? data.id : undefined,
                  model: data,
                }));
              }}
              query={modelQuery}
              resolvedModels={availableModels}
              resolvedLoading={catalogStatus === 'loading'}
              emptyText={
                notice.kind === 'error'
                  ? 'Não foi possível consultar os modelos.'
                  : notice.kind === 'combination'
                    ? 'Nenhum modelo para as classificações selecionadas.'
                    : notice.kind === 'empty-catalog'
                      ? 'Nenhum modelo disponível para este documento.'
                      : notice.kind === 'eligibility'
                        ? notice.reason
                        : 'Nenhum modelo disponível para seleção.'
              }
              getDisabledReason={getModelDisabledReason}
              inputProps={{
                labelPosition: 'top',
                placeholder: 'selecione...',
              }}
              unmountOnChangeDefault
              defaultValue={data?.model}
              name="model"
              label={'Selecionar modelo de documento'}
              control={control}
            />
            {modelValidationError && (
              <Box role="alert" sx={{ mt: 4 }}>
                <SText color="error.main" fontSize={13} mb={4}>
                  Não foi possível validar o modelo selecionado.
                </SText>
                <SActionButton
                  loading={validatingModel}
                  onClick={() => retryModelValidation()}
                >
                  Tentar novamente
                </SActionButton>
              </Box>
            )}
          </Box>

          {(isFrpsDocument || isPgrDocument) &&
            !excludesFrps &&
            (wantsFrps || Boolean(formApplicationId)) && (
              <Box mb={5} sx={{ width: '100%', maxWidth: '640px' }}>
                <SText fontSize={16} fontWeight={400} mb={6}>
                  Formulário psicossocial utilizado
                </SText>
                <FormApplicationBrowseAutocomplete
                  companyId={data.companyId}
                  workspaceId={data.workspaceId}
                  value={formApplicationId}
                  onChange={setFormApplicationId}
                  enabled={Boolean(data.companyId)}
                  onStatusChange={setFormApplicationPickerStatus}
                  applications={applications}
                  applicationsStatus={applicationsStatus}
                  required={wantsFrps}
                  method={applicationRequirement.method}
                  validationMessage={
                    applicationSubmitAttempted
                      ? applicationValidationMessage
                      : undefined
                  }
                />
                <SText
                  color={formApplicationId ? 'text.secondary' : 'warning.main'}
                  fontSize={13}
                  mt={3}
                >
                  {formApplicationId
                    ? `Aplicação selecionada${selectedApplication?.method ? ` · Método: ${selectedApplication.method === 'COPSOQ_III' ? 'COPSOQ III' : 'Outro método'}` : ''}.`
                    : 'Nenhuma aplicação selecionada. Selecione o formulário psicossocial utilizado neste documento.'}
                </SText>
                {activeModel?.contentMetadata?.issues.map((issue) => (
                  <SText key={issue} color="warning.main" fontSize={12} mt={3}>
                    {issue}
                  </SText>
                ))}
              </Box>
            )}
          {frpsPertinent && applicationsStatus === 'error' && (
            <Box role="alert">
              <SText color="error.main" fontSize={13} mb={4}>
                Não foi possível verificar as aplicações psicossociais. Os modelos que dependem de formulário ficam indisponíveis até a consulta ser concluída.
              </SText>
              <SActionButton onClick={() => retryApplications()}>
                Tentar novamente
              </SActionButton>
            </Box>
          )}
          {frpsPertinent && chosenFrpsReason && applicationsStatus === 'ready' && (
            <SText role="status" color="text.secondary" fontSize={13}>
              {chosenFrpsReason}
            </SText>
          )}
          {frpsPertinent &&
            !chosenFrpsReason &&
            applicationsStatus === 'ready' &&
            !formApplicationId &&
            (isFrpsDocument || applicationRequirement.required) && (
              <SText role="status" color="text.secondary" fontSize={13}>
                Este modelo exige o formulário psicossocial utilizado. Selecione uma aplicação encerrada. Aplicações em andamento só entram quando os resultados parciais estão autorizados.
              </SText>
            )}

          <Box
            mt={5}
            sx={{
              gap: 10,
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
            }}
          >
            <InputForm
              setValue={setValue}
              defaultValue={data?.elaboratedBy}
              label="Elabora por*"
              control={control}
              placeholder={'nome do elaborador do documento...'}
              name="elaboratedBy"
              size="small"
              smallPlaceholder
              inputProps={{
                textTransform: 'capitalize',
              }}
            />
            <InputForm
              setValue={setValue}
              defaultValue={data?.revisionBy}
              label="Revisado por (opcional)"
              control={control}
              placeholder={' nome do resonsável pela revisão do documento...'}
              name="revisionBy"
              size="small"
              smallPlaceholder
              inputProps={{
                textTransform: 'capitalize',
              }}
            />
            <InputForm
              setValue={setValue}
              defaultValue={data?.approvedBy}
              label="Aprovado por (opcional)"
              control={control}
              placeholder={'nome de quem aprovou o documento...'}
              name="approvedBy"
              size="small"
              smallPlaceholder
              inputProps={{
                textTransform: 'capitalize',
              }}
            />
            <InputForm
              setValue={setValue}
              defaultValue={data?.coordinatorBy}
              label="Coordenador do programa (opcional)"
              control={control}
              placeholder={'pessoa responsavél por operacionalizar o PRG...'}
              name="coordinatorBy"
              size="small"
              smallPlaceholder
              inputProps={{
                textTransform: 'capitalize',
              }}
            />
            <InputForm
              setValue={setValue}
              defaultValue={
                (data as any)?.json?.legalResponsibleBy ||
                company?.responsibleName ||
                ''
              }
              label="Responsável legal da empresa"
              control={control}
              placeholder={'nome do responsável legal...'}
              name="legalResponsibleBy"
              size="small"
              smallPlaceholder
              inputProps={{
                textTransform: 'capitalize',
              }}
            />
            <DatePickerForm
              label="Data de criação do documento"
              setValue={setValue}
              control={control}
              {...(creationDefaultDate
                ? { defaultValue: creationDefaultDate }
                : {})}
              name="documentCreatedAt"
              superSmall
              uneditable={creationDateLocked}
              calendarProps={modalDatePickerCalendarProps}
              unmountOnChangeDefault={false}
            />
            {creationDateLocked && (
              <SText color="text.secondary" fontSize={11} sx={{ mt: -3 }}>
                {CREATION_DATE_LOCKED_MESSAGE}
              </SText>
            )}
            <DatePickerForm
              label="Data de emissão do documento"
              setValue={setValue}
              control={control}
              {...(emissionDefaultDate
                ? { defaultValue: emissionDefaultDate }
                : {})}
              name="documentDate"
              superSmall
              calendarProps={modalDatePickerCalendarProps}
              unmountOnChangeDefault={false}
            />
          </Box>

          <SignatureAndValidation {...propsStep} />

          <Box>
            <SFlex gap={4} flexWrap="wrap">
              <SActionButton onClick={() => setFiltersOpen(true)}>
                Selecionar filtros
              </SActionButton>
              {isPgrDocument && (
                <SActionButton onClick={() => setRiskFiltersOpen(true)}>
                  Filtrar riscos
                </SActionButton>
              )}
            </SFlex>
            <SText color="text.secondary" fontSize={12} mt={4}>
              Opcional. Sem filtros, o documento será gerado completo.
            </SText>
            <DocumentAppliedFiltersSummary
              selection={documentFilters}
              onRemoveItem={removeDocumentFilterItem}
              onClear={clearDocumentFilters}
            />
            {isPgrDocument && (
              <DocumentAppliedRiskFilterSummary
                summary={riskFilterSummary}
                onClear={clearRiskFilter}
              />
            )}
          </Box>

          <InputForm
            sx={{ display: 'none' }}
            setValue={setValue}
            control={control}
            name="version"
            defaultValue={nextVersion}
          />
        </SFlex>
      </AnimatedStep>

      <DocumentFiltersModal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onConfirm={setDocumentFilters}
        selection={documentFilters}
        companyId={data.companyId}
        workspaceId={data.workspaceId}
      />

      {isPgrDocument && (
        <DocumentRiskFilterModal
          open={riskFiltersOpen}
          onClose={() => setRiskFiltersOpen(false)}
          onConfirm={setRiskFilter}
          value={riskFilter}
          companyId={data.companyId}
          workspaceId={data.workspaceId}
          scopeIds={scopeIds}
        />
      )}

      <SModalButtons
        loading={loading}
        onClose={onCloseUnsaved}
        buttons={buttons}
      />
    </div>
  );
};
