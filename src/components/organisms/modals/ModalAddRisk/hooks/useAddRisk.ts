import { hasActivityLinkedInsalubrity } from 'core/utils/risk-insalubrity';
import { isPppAgentCode } from 'core/utils/risk-ppp-policy';
import { mergePhysicochemicalProperties } from 'core/utils/physicochemical-properties';
import { mergeLimitSpecifications } from 'core/utils/limit-specifications';
import { defaultToleranceStatus } from 'core/utils/risk-tolerance-profile';
import { riskEsocialClassification } from 'core/utils/risk-esocial-classification';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { GrauInsalubridadeEnum, RiskEnum } from 'project/enum/risk.enums';
import { StatusEnum } from 'project/enum/status.enum';
import * as Yup from 'yup';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IEsocialTable24 } from 'core/interfaces/api/IEsocial';
import {
  IGenerateSourceCreate,
  IRecMedCreate,
  IRiskFactors,
  RiskFactorActivities,
} from 'core/interfaces/api/IRiskFactors';
import { useMutUpdateGenerateSource } from 'core/services/hooks/mutations/checklist/generate/useMutUpdateGenerateSource';
import { useMutCreateRisk } from 'core/services/hooks/mutations/checklist/risk/useMutCreateRisk';
import { useMutUpdateRisk } from 'core/services/hooks/mutations/checklist/risk/useMutUpdateRisk';
import { useQueryRisk } from 'core/services/hooks/queries/useQueryRisk/useQueryRisk';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';
import { IRiskSchema, riskSchema } from 'core/utils/schemas/risk.schema';
import { useMutDeleteRisk } from 'core/services/hooks/mutations/checklist/risk/useMutDeleteRisk';
import { useAccess } from 'core/hooks/useAccess';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import {
  sanitizeRiskCreatePayloadForDuplicate,
  sanitizeRiskCreatePayloadForLocalCopy,
} from 'core/utils/build-risk-factor-duplicate-draft.util';
import { isRiskFactorCatalogReadOnly } from 'core/utils/risk-factor-catalog-scope.util';
import { resolveLinkedRiskSubTypeId } from 'core/utils/risk-subtype-display.util';
import { scrollToFirstFormError } from 'core/utils/scroll-to-first-form-error.util';
import type { RiskFactorAiSuggestionKnownDataPayload } from '@v2/services/security/risk/risk-factor-ai-suggestions/service/risk-factor-ai-suggestions.types';
import type { RiskFactorAiSuggestionSourceContextPayload } from '@v2/services/security/risk/risk-factor-ai-suggestions/service/risk-factor-ai-suggestions.types';

import { getRiskEditorSnapshot, isRiskEditorDirty } from './risk-editor-dirty';
import { hydrateRiskFactorFromDetail } from './hydrate-risk-factor-detail.util';
import { resolveRiskFormHydrationSource } from './risk-form-hydration';
import { replaceRiskEditorWithDraft } from './risk-add-draft-replacement.util';
import { toRiskFormSeverity } from './risk-form-severity';

export const initialAddRiskState = {
  status: StatusEnum.ACTIVE,
  severity: 0,
  name: '',
  synonymous: [] as string[],
  type: '',
  recMed: [] as (IRecMedCreate & { generateSourceLocalId?: number })[],
  generateSource: [] as IGenerateSourceCreate[],
  hasSubmit: false,
  isEmergency: false,
  id: '',
  companyId: '',
  /** Cópia explícita para a empresa aberta (`asLocalCompanyCopy` no POST). */
  asLocalCompanyCopy: false as boolean,
  /** Draft de Duplicar / cópia local — só pré-preenche; vínculos não vão no POST. */
  isDuplicateDraft: false as boolean,
  isAso: true,
  isPGR: true,
  isPCMSO: true,
  isPPP: false,
  risk: undefined as string | undefined,
  symptoms: undefined as string | undefined,
  affectedRegion: undefined as string | undefined,
  absorptionRoutes: undefined as string | undefined,
  method: undefined as string | undefined,
  propagation: undefined as string | undefined,
  esocial: undefined as IEsocialTable24 | undefined,
  esocialCode: undefined as string | undefined,
  unit: undefined as undefined | string,
  cas: undefined as undefined | string,
  nr15lt: undefined as undefined | string,
  twa: undefined as undefined | string,
  stel: undefined as undefined | string,
  acgihCeiling: undefined as undefined | string,
  ipvs: undefined as undefined | string,
  nioshRel: undefined as undefined | string,
  nioshStel: undefined as undefined | string,
  nioshCeiling: undefined as undefined | string,
  oshaPel: undefined as undefined | string,
  oshaStel: undefined as undefined | string,
  oshaCeiling: undefined as undefined | string,
  aihaWeel: undefined as undefined | string,
  aihaWeelStel: undefined as undefined | string,
  aihaWeelCeiling: undefined as undefined | string,
  json: undefined as IRiskFactors['json'] | undefined,
  pv: undefined as undefined | string,
  pe: undefined as undefined | string,
  breather: undefined as undefined | string,
  coments: undefined as undefined | string,
  fraction: undefined as undefined | string,
  tlv: undefined as undefined | string,
  otherAppendix: undefined as undefined | string,
  appendix: undefined as undefined | string,
  carnogenicityACGIH: undefined as undefined | string,
  carnogenicityLinach: undefined as undefined | string,
  activities: [] as RiskFactorActivities[],
  subType: undefined as string | undefined,
  grauInsalubridade: undefined as GrauInsalubridadeEnum | undefined,
};

type IUseAddRiskOptions = {
  initialData?: Partial<typeof initialAddRiskState>;
  disableModalClose?: boolean;
  onSubmitSuccess?: (created?: IRiskFactors) => void;
  onCancel?: () => void;
  /** Quando `inline`, o formulário pode expandir campos longos (ex.: página de fatores de risco). */
  riskEditorLayout?: 'modal' | 'inline';
  /** Contexto de origem para sugestão por IA (Etapa B v2). */
  aiSuggestionSourceContext?: RiskFactorAiSuggestionSourceContextPayload;
  /** Dados extras para enriquecer payload da IA (ex.: parse do PDF no fluxo HO). */
  aiSuggestionKnownDataExtras?: Partial<RiskFactorAiSuggestionKnownDataPayload>;
  /**
   * Se true, falha no create (ex.: 403) não fecha o formulário nem dispara sucesso.
   * Usado pela curadoria de produtos químicos.
   */
  keepOpenOnCreateFailure?: boolean;
  /**
   * Se true, suprime o snackbar genérico de create (ex.: curadoria exibe mensagem própria).
   * Cadastro legado / demais telas não passam esta opção.
   */
  suppressCreateSuccessSnackbar?: boolean;
  /**
   * Só o ModalAddRisk aplica a troca de rascunho quando Duplicar ou
   * Criar cópia reabre o mesmo modal. O editor da página permanece no fator original.
   */
  listenRiskAddSession?: boolean;
  /** Transforma/valida o payload imediatamente antes do POST create (somente criação). */
  beforeCreate?: (
    payload: Record<string, unknown>,
  ) => Promise<Record<string, unknown> | null> | Record<string, unknown> | null;
};

export const useAddRisk = (options?: IUseAddRiskOptions) => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const initialDataRef = useRef(getRiskEditorSnapshot(initialAddRiskState, {}));
  const isHydratingRef = useRef(true);

  const {
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
    setFocus,
    watch,
    getFieldState,
  } = useForm<any>({
    resolver: yupResolver(Yup.object().shape(riskSchema)),
  });

  const type = watch('type');

  const createRiskMut = useMutCreateRisk({
    suppressSuccessSnackbar: options?.suppressCreateSuccessSnackbar,
  });
  const updateRiskMut = useMutUpdateRisk();
  const deleteRiskMut = useMutDeleteRisk();
  const updateGenerateSourceMut = useMutUpdateGenerateSource();
  const { isMaster } = useAccess();
  const { user } = useGetCompanyId(true);

  const { preventDiscardIf } = usePreventAction();
  /** Intenção pós-save explícita — não misturar com evento de submit. */
  const saveIntentRef = useRef<'stay' | 'exit'>('stay');

  const [riskData, setRiskData] = useState(initialAddRiskState);
  const formValues = watch();
  const isDirty = isRiskEditorDirty(
    getRiskEditorSnapshot(riskData, formValues),
    initialDataRef.current,
  );

  useEffect(() => {
    if (!isHydratingRef.current) return;
    const form = getValues();
    const formName = form.name || '';
    const dataName = riskData.name || '';
    if (formName && dataName && formName !== dataName) {
      isHydratingRef.current = false;
      return;
    }
    initialDataRef.current = getRiskEditorSnapshot(riskData, form);
    if (dataName && formName === dataName) {
      isHydratingRef.current = false;
    }
  }, [formValues, riskData, getValues]);

  /**
   * Após save bem-sucedido: dirty=false sem corromper riskData.
   * getValues() usa tipos de formulário (ex.: synonymous string); riskData
   * mantém o shape de estado (synonymous string[], recMed[], etc.).
   */
  const markFormPristine = () => {
    const values = getValues();
    initialDataRef.current = getRiskEditorSnapshot(
      { ...riskData, hasSubmit: false },
      values,
    );
    isHydratingRef.current = false;
    setRiskData((prev) => ({
      ...prev,
      hasSubmit: false,
    }));
    reset(values);
  };

  const { data: risk, isLoading: riskLoading } = useQueryRisk(
    {
      id: riskData.id,
      companyId: riskData.companyId,
    },
    { refetchOnMount: 'always' },
  );

  const catalogRiskSource =
    risk?.id && risk.id === riskData.id ? risk : riskData;

  const isCatalogReadOnly = useMemo(
    () =>
      isRiskFactorCatalogReadOnly({
        risk: catalogRiskSource,
        isMaster,
        userCompanyId: user?.companyId,
      }),
    [catalogRiskSource, isMaster, user?.companyId],
  );

  useEffect(() => {
    if (!isHydratingRef.current) return;

    const subTypeId =
      resolveLinkedRiskSubTypeId(risk) ??
      resolveLinkedRiskSubTypeId(
        options?.initialData as {
          subTypes?: IRiskFactors['subTypes'];
          subType?: string | number | null;
        },
      );
    const modalData = getModalData<any>(ModalEnum.RISK_ADD) || {};
    const initialDataProps = {
      ...modalData,
      ...(options?.initialData || {}),
    };
    const {
      isAddRecMed,
      isAddGenerateSource,
      remove,
      edit: editPass,
      ...initialData
    } = initialDataProps;

    setRiskData((oldData) => {
      const severityDirty = getFieldState('severity').isDirty;
      const riskDirty = getFieldState('risk').isDirty;
      const symptomsDirty = getFieldState('symptoms').isDirty;
      const affectedRegionDirty = getFieldState('affectedRegion').isDirty;
      const absorptionRoutesDirty = getFieldState('absorptionRoutes').isDirty;

      const newData = {
        ...oldData,
        ...(initialData && initialData),
        ...risk,
        subType: subTypeId,
      };

      if (severityDirty) {
        newData.severity = oldData.severity;
      }

      if (riskDirty) {
        newData.risk = oldData.risk;
      }

      if (symptomsDirty) {
        newData.symptoms = oldData.symptoms;
      }

      if (affectedRegionDirty) {
        newData.affectedRegion = oldData.affectedRegion;
      }

      if (absorptionRoutesDirty) {
        newData.absorptionRoutes = oldData.absorptionRoutes;
      }

      return newData;
    });

    setValue(
      'activities',
      risk?.activities ||
        initialData.activities ||
        initialAddRiskState.activities ||
        [],
    );

    setValue('otherAppendix', risk?.otherAppendix);

    if (!getFieldState('subType').isDirty) {
      setValue('subType', subTypeId ?? '');
    }

    setValue('grauInsalubridade', risk?.grauInsalubridade ?? null);

    if (risk?.severity && !getFieldState('severity').isDirty) {
      setValue('severity', String(risk.severity));
    }

    if (isHydratingRef.current) {
      initialDataRef.current = getRiskEditorSnapshot(
        {
          ...riskData,
          ...(initialData && initialData),
          ...risk,
          subType: subTypeId,
        },
        getValues(),
      );
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [risk, options?.initialData]);

  useEffect(() => {
    const modalData = getModalData<any>(ModalEnum.RISK_ADD) || {};
    const initialDataProps = {
      ...modalData,
      ...(!Object.keys(modalData).length ? options?.initialData : {}),
    };

    const {
      isAddRecMed,
      isAddGenerateSource,
      remove,
      edit: editPass,
      ...initialData
    } = initialDataProps;

    const edit = !!initialData.id || editPass;

    if (isAddRecMed) {
      return setRiskData((oldData) => {
        if (remove) {
          return {
            ...oldData,
            recMed: oldData.recMed.filter(
              (item) => item.localId !== initialData.localId,
            ),
          };
        }

        if (edit) {
          const data = [...oldData.recMed];
          const indexItem = oldData.recMed.findIndex(
            (item) => item.localId === initialData.localId,
          );

          data[indexItem] = { ...data[indexItem], ...initialData };

          return {
            ...oldData,
            recMed: data,
          };
        }

        const result = removeDuplicate(
          [
            ...oldData.recMed,
            { ...initialData, localId: oldData.recMed.length },
          ],
          { removeFields: ['status'] },
        );

        return {
          ...oldData,
          recMed: result,
        };
      });
    }

    if (isAddGenerateSource) {
      return setRiskData((oldData) => {
        if (remove) {
          return {
            ...oldData,
            generateSource: oldData.generateSource.filter(
              (item) => item.localId !== initialData.localId,
            ),
          };
        }

        if (edit) {
          const data = [...oldData.generateSource];
          const indexItem = oldData.generateSource.findIndex(
            (item) => item.localId === initialData.localId,
          );

          data[indexItem] = { ...data[indexItem], ...initialData };

          return {
            ...oldData,
            generateSource: data,
          };
        }

        const result = removeDuplicate(
          [
            ...oldData.generateSource,
            { ...initialData, localId: oldData.generateSource.length },
          ],
          { removeFields: ['status'] },
        );

        const resultRecMedFromSource = removeDuplicate(
          [
            ...oldData.recMed,
            {
              ...initialData.recMeds[0],
              localId: oldData.recMed.length,
              generateSourceLocalId: oldData.generateSource.length,
            },
          ],
          { removeFields: ['status'] },
        ).filter((i) => i.recName || i.medName);

        return {
          ...oldData,
          generateSource: result,
          recMed: resultRecMedFromSource,
        };
      });
    }

    if (
      initialData &&
      Object.keys(initialData)?.length &&
      !(initialData as any).passBack &&
      isHydratingRef.current
    ) {
      setRiskData((oldData) => {
        const severityDirty = getFieldState('severity').isDirty;
        const riskDirty = getFieldState('risk').isDirty;
        const symptomsDirty = getFieldState('symptoms').isDirty;
        const affectedRegionDirty = getFieldState('affectedRegion').isDirty;
        const absorptionRoutesDirty = getFieldState('absorptionRoutes').isDirty;

        const newData = {
          ...oldData,
          ...initialData,
        };

        if (severityDirty) {
          newData.severity = oldData.severity;
        }

        if (riskDirty) {
          newData.risk = oldData.risk;
        }

        if (symptomsDirty) {
          newData.symptoms = oldData.symptoms;
        }

        if (affectedRegionDirty) {
          newData.affectedRegion = oldData.affectedRegion;
        }

        if (absorptionRoutesDirty) {
          newData.absorptionRoutes = oldData.absorptionRoutes;
        }

        if (isHydratingRef.current) {
          initialDataRef.current = getRiskEditorSnapshot(newData, getValues());
        }

        return newData;
      });
    }
  }, [getModalData, getFieldState, options?.initialData]);

  const appliedRiskAddSessionRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const modalData =
      getModalData<Record<string, unknown>>(ModalEnum.RISK_ADD) || {};
    const riskAddSession = modalData.riskAddSession;
    if (!options?.listenRiskAddSession) return;
    if (typeof riskAddSession !== 'number') return;
    if (appliedRiskAddSessionRef.current === riskAddSession) return;
    appliedRiskAddSessionRef.current = riskAddSession;

    const next = replaceRiskEditorWithDraft(initialAddRiskState, modalData);
    isHydratingRef.current = false;
    setRiskData(next);
    reset({
      name: next.name || '',
      type: next.type || '',
      severity: toRiskFormSeverity(next.severity) || '',
      subType: next.subType || '',
      risk: next.risk || '',
      symptoms: next.symptoms || '',
      affectedRegion: next.affectedRegion || '',
      absorptionRoutes: next.absorptionRoutes || '',
      synonymous: Array.isArray(next.synonymous)
        ? next.synonymous.join('; ')
        : next.synonymous || '',
      cas: next.cas || '',
      unit: next.unit || '',
      method: next.method || '',
      propagation: Array.isArray(next.propagation)
        ? next.propagation.join(', ')
        : next.propagation || '',
      activities: next.activities || [],
    });
    initialDataRef.current = getRiskEditorSnapshot(next, {});
  }, [getModalData, options?.listenRiskAddSession, reset]);

  useEffect(() => {
    const modalData = getModalData<Record<string, unknown>>(ModalEnum.RISK_ADD);
    const hydrated = hydrateRiskFactorFromDetail(
      riskData,
      risk,
      (name) => getFieldState(name).isDirty,
      modalData,
      getValues(),
    );
    if (!hydrated.changed) return;

    setRiskData(hydrated.editor);
    Object.entries(hydrated.formValues).forEach(([name, value]) => {
      setValue(name as keyof IRiskSchema, value as never, {
        shouldDirty: false,
      });
    });
    initialDataRef.current = getRiskEditorSnapshot(hydrated.editor, {
      ...getValues(),
      ...hydrated.formValues,
    });
  }, [getFieldState, getModalData, getValues, risk, riskData, setValue]);

  useEffect(() => {
    const initialData = resolveRiskFormHydrationSource(
      options?.initialData,
      getModalData<any>(ModalEnum.RISK_ADD),
    );
    if (!initialData) return;
    if (!isHydratingRef.current) return;

    const syncField = (name: string, value?: string | number | null) => {
      if (value == null || value === '') return;
      if (getFieldState(name).isDirty) return;
      setValue(name, value);
    };

    syncField('type', initialData.type);
    syncField('severity', toRiskFormSeverity(initialData.severity));
    syncField('risk', initialData.risk);
    syncField('symptoms', initialData.symptoms);
    syncField('affectedRegion', initialData.affectedRegion);
    syncField('absorptionRoutes', initialData.absorptionRoutes);
    syncField('subType', resolveLinkedRiskSubTypeId(initialData));
    syncField('unit', initialData.unit);
    syncField('propagation', initialData.propagation);
    syncField('method', initialData.method);
    syncField('cas', initialData.cas);
    syncField('name', initialData.name);
    syncField('oshaPel', initialData.oshaPel);
    syncField('oshaStel', initialData.oshaStel);
    syncField('oshaCeiling', initialData.oshaCeiling);
    syncField('nioshRel', initialData.nioshRel);
    syncField('nioshStel', initialData.nioshStel);
    syncField('nioshCeiling', initialData.nioshCeiling);
    syncField('ipvs', initialData.ipvs);
    syncField('twa', initialData.twa);
    syncField('stel', initialData.stel);
    syncField('acgihCeiling', initialData.acgihCeiling);
    syncField('aihaWeel', initialData.aihaWeel);
    syncField('aihaWeelStel', initialData.aihaWeelStel);
    syncField('aihaWeelCeiling', initialData.aihaWeelCeiling);
    syncField('breather', initialData.breather);
    syncField('coments', initialData.coments);
  }, [options?.initialData, getModalData, getFieldState, setValue]);

  const onSubmit: SubmitHandler<
    IRiskSchema & Partial<typeof initialAddRiskState> & { synonymous?: string }
  > = async ({
    name,
    type,
    severity,
    risk: riskHealth,
    symptoms,
    affectedRegion,
    absorptionRoutes,
    method,
    propagation,
    unit,
    cas,
    nr15lt,
    twa,
    stel,
    acgihCeiling,
    ipvs,
    nioshRel,
    nioshStel,
    nioshCeiling,
    oshaPel,
    oshaStel,
    oshaCeiling,
    aihaWeel,
    aihaWeelStel,
    aihaWeelCeiling,
    pv,
    pe,
    breather,
    coments,
    fraction,
    tlv,
    appendix,
    otherAppendix,
    carnogenicityACGIH,
    carnogenicityLinach,
    activities,
    subType,
    grauInsalubridade,
    synonymous,
  }) => {
    if (isCatalogReadOnly) return;

    const {
      esocial,
      id,
      companyId,
      recMed,
      generateSource,
      status,
      isEmergency,
      asLocalCompanyCopy,
      isDuplicateDraft,
      isAso,
      isPGR,
      isPCMSO,
      isPPP,
    } = riskData;
    const typeValue = type as RiskEnum;
    const synonymousArray =
      synonymous
        ?.split(';')
        .map((s: string) => s.trim())
        .filter(Boolean) || [];
    const risk = {
      activities: activities?.filter((a) => a.description),
      id,
      companyId,
      recMed: asLocalCompanyCopy || isDuplicateDraft ? [] : recMed,
      generateSource:
        asLocalCompanyCopy || isDuplicateDraft ? [] : generateSource,
      status,
      name,
      type: typeValue,
      severity,
      risk: riskHealth,
      symptoms,
      affectedRegion,
      absorptionRoutes,
      subTypesIds: [subType].filter(Boolean),
      isEmergency,
      isAso,
      isPGR,
      isPCMSO,
      isPPP: isPppAgentCode(esocial?.id),
      esocialCode:
        esocial?.id ||
        (riskData.json?.esocialClassification ? null : undefined),
      method,
      propagation: Array.isArray(propagation)
        ? propagation
        : propagation?.split(', ') || [],
      synonymous: synonymousArray,
      esocial,
      unit,
      cas,
      nr15lt,
      twa,
      stel,
      acgihCeiling,
      ipvs,
      nioshRel,
      nioshStel,
      nioshCeiling,
      oshaPel,
      oshaStel,
      oshaCeiling,
      aihaWeel,
      aihaWeelStel,
      aihaWeelCeiling,
      pv,
      pe,
      breather,
      coments,
      fraction,
      tlv,
      carnogenicityACGIH,
      carnogenicityLinach,
      appendix,
      otherAppendix,
      grauInsalubridade: hasActivityLinkedInsalubrity(riskData)
        ? null
        : grauInsalubridade || null,
      json: {
        ...mergePhysicochemicalProperties(
          mergeLimitSpecifications(
            riskData.json,
            getValues('limitSpecifications'),
          ),
          getValues('physicochemicalProperties'),
        ),
        ...(['NOT_APPLICABLE', 'NOT_INFORMED'].includes(
          getValues('toleranceLimitsStatus'),
        )
          ? { toleranceLimitsStatus: getValues('toleranceLimitsStatus') }
          : {
              toleranceLimitsStatus:
                riskData.json?.toleranceLimitsStatus ??
                defaultToleranceStatus(type),
            }),
        esocialClassification: {
          status: riskEsocialClassification(riskData).status,
          source: riskEsocialClassification(riskData).source,
        },
      },
      ...(asLocalCompanyCopy ? { asLocalCompanyCopy: true } : {}),
    };

    if (riskData.companyId) risk.companyId = riskData.companyId;

    let createdRisk: IRiskFactors | undefined;

    //  add risk then connect generate source with recMed
    if (risk.id == '') {
      const { id: _omitId, ...createBody } = risk;
      let createPayload: Record<string, unknown> = createBody as Record<
        string,
        unknown
      >;
      if (asLocalCompanyCopy) {
        createPayload = sanitizeRiskCreatePayloadForLocalCopy(createPayload, {
          companyId: String(createBody.companyId || companyId || ''),
        });
      } else if (isDuplicateDraft) {
        createPayload = sanitizeRiskCreatePayloadForDuplicate(createPayload);
      }
      if (options?.beforeCreate) {
        const prepared = await options.beforeCreate(createPayload);
        if (prepared == null) return;
        createPayload = prepared;
      }
      createdRisk =
        (await createRiskMut
          .mutateAsync(createPayload as any)
          .catch(() => undefined)) ?? undefined;
      // Falha (ex.: 403): mantém formulário aberto e não aplica callback de sucesso.
      if (!createdRisk && options?.keepOpenOnCreateFailure) {
        return;
      }
      if (!(asLocalCompanyCopy || isDuplicateDraft)) {
        recMed.map(async (rm) => {
          if (rm.generateSourceLocalId != undefined) {
            const gsLocal = generateSource.find(
              (gs) => gs.localId === rm.generateSourceLocalId,
            );
            if (gsLocal && createdRisk?.id) {
              const gsServer = createdRisk.generateSource.find(
                (gs) => gs.name === gsLocal.name,
              );

              const rmServer = createdRisk.recMed.find(
                (rmServer) =>
                  rmServer.recName === rm.recName &&
                  rmServer.medName === rm.medName,
              );
              if (gsServer && rmServer)
                updateGenerateSourceMut.mutate({
                  id: gsServer.id,
                  riskId: createdRisk.id,
                  recMeds: [{ id: rmServer.id }],
                });
            }
          }
        });
      }
    } else {
      if (risk.status === StatusEnum.INACTIVE) {
        try {
          await deleteRiskMut.mutateAsync(risk.id);
        } catch {
          // Erro já tratado no onError da mutation — não marcar como salvo nem sair.
          return;
        }
      } else {
        try {
          const updated = await updateRiskMut.mutateAsync(risk);
          // Sem companyId a API helper retorna null sem persistir.
          if (!updated) return;
          createdRisk = updated;
        } catch {
          // Erro já tratado no onError da mutation — não marcar como salvo nem sair.
          return;
        }
      }
    }

    options?.onSubmitSuccess?.(createdRisk);
    // Diálogos embutidos (disableModalClose): o onSubmitSuccess já fecha a UI.
    // Salvar → stay; Salvar e sair → exit via onCancel após pristine.
    if (options?.disableModalClose) {
      markFormPristine();

      const intent = saveIntentRef.current;
      saveIntentRef.current = 'stay';
      if (intent === 'exit') {
        options?.onCancel?.();
      }
      return;
    }
    onClose();
  };

  const onClose = () => {
    saveIntentRef.current = 'stay';
    if (!options?.disableModalClose) {
      onCloseModal(ModalEnum.RISK_ADD);
    }
    setRiskData(initialAddRiskState);
    reset();
    isHydratingRef.current = true;
    initialDataRef.current = getRiskEditorSnapshot(initialAddRiskState, {});
    options?.onCancel?.();
  };

  const onCloseUnsaved = () => {
    const values = getValues();
    const dirty = isRiskEditorDirty(
      getRiskEditorSnapshot(riskData, values),
      initialDataRef.current,
    );
    if (preventDiscardIf(dirty, onClose)) return;
    onClose();
  };

  const requestSubmit = (intent: 'stay' | 'exit' = 'stay') => {
    saveIntentRef.current = intent === 'exit' ? 'exit' : 'stay';
    setRiskData((prev) => ({ ...prev, hasSubmit: true }));
  };

  /** Callback de invalidação do RHF: scroll genérico ao primeiro erro (qualquer campo). */
  const onInvalidSubmit = (errors: Record<string, unknown>) => {
    scrollToFirstFormError(errors as any, {
      setFocus: (name) => setFocus(name as any),
    });
  };

  return {
    registerModal,
    onCloseUnsaved,
    onSubmit,
    onInvalidSubmit,
    onClose,
    requestSubmit,
    markFormPristine,
    isDirty,
    loading: createRiskMut.isLoading || updateRiskMut.isLoading || riskLoading,
    riskData,
    setRiskData,
    control,
    handleSubmit,
    setValue,
    getValues,
    getFieldState,
    type,
    watch,
    riskEditorLayout: options?.riskEditorLayout ?? 'modal',
    aiSuggestionSourceContext: options?.aiSuggestionSourceContext,
    aiSuggestionKnownDataExtras: options?.aiSuggestionKnownDataExtras,
    isCatalogReadOnly,
    isSystemRisk: risk?.id === riskData.id && risk?.system === true,
  };
};

export type IUseAddRisk = ReturnType<typeof useAddRisk>;
