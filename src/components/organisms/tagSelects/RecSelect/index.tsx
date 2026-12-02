import React, { FC, MouseEvent, useMemo, useState } from 'react';

import { Icon } from '@mui/material';
import SIconButton from 'components/atoms/SIconButton';
import STooltip from 'components/atoms/STooltip';
import { initialAddRecMedState } from 'components/organisms/modals/ModalAddRecMed/hooks/useAddRecMed';
import sortArray from 'sort-array';
import { collapseBlockedCatalogueOptions } from '../collapse-blocked-catalogue-options';

import EditIcon from 'assets/icons/SEditIcon';
import SMeasureControlIcon from 'assets/icons/SMeasureControlIcon';
import SRecommendationIcon from 'assets/icons/SRecommendationIcon';
import { ExistingControlLinkedOptionCaption } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/components/ExistingControlCorrespondenceAction';
import { recommendationSelectionBlockMessage } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/existing-control-correspondence.util';

import { IdsEnum } from 'core/enums/ids.enums';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { IRecMed } from 'core/interfaces/api/IRiskFactors';
import { useMutUpdateRecMed } from 'core/services/hooks/mutations/checklist/recMed/useMutUpdateRecMed';
import { useQueryRecMed } from 'core/services/hooks/queries/useQueryRecMed/useQueryRecMed';
import { RecTypeEnum } from 'project/enum/recType.enum';

import { STagSearchSelect } from '../../../molecules/STagSearchSelect';
import { RecSelectRecTypeAdornment } from './RecSelectRecTypeAdornment';
import { RecSelectTypeFilterBar } from './RecSelectTypeFilterBar';
import {
  buildRecMedQuickClassifyPayload,
  intersectRecTypeAndTextFilter,
  RecTypeListFilter,
  sortRecsBySelectorHierarchy,
} from './resolve-rec-type-visual-state.util';
import { IRecMedSelectProps } from './types';

export const RecSelect: FC<{ children?: any } & IRecMedSelectProps> = ({
  large,
  handleSelect,
  riskIds,
  selectedRec,
  text,
  multiple = true,
  risk,
  onlyFromActualRisks,
  onCreate = () => {},
  onlyInput,
  type,
  enableRecTypeQuickClassify = false,
  resolveMultipleAsItems = false,
  existingControlLinkedIds,
  factorRecs,
  factorControls,
  ...props
}) => {
  const linkedOnThisFactor = useMemo(
    () => new Set((existingControlLinkedIds ?? []).map(String)),
    [existingControlLinkedIds],
  );
  const riskIdsArray = [...(riskIds.map((rId) => String(rId)) || [])];
  if (risk) riskIdsArray.push(risk.id);

  const [disabled, isDisabled] = useState(true);
  const [classifyingRecId, setClassifyingRecId] = useState<string | null>(null);
  const [recTypeFilter, setRecTypeFilter] = useState<RecTypeListFilter>('all');
  const [recSearch, setRecSearch] = useState('');
  const updateRecMedMut = useMutUpdateRecMed();

  const { data: recMed } = useQueryRecMed(
    1,
    {
      onlyRec: true,
      riskIds: riskIdsArray,
      riskType: risk?.type,
      ...(type && { recType: [type] }),
    },
    300,
    disabled,
  );

  const { onStackOpenModal } = useModal();

  const handleSelectRecMed = (options: string[] | IRecMed) => {
    if (!handleSelect) return;
    const blocked = (option?: {
      id?: string | null;
      recName?: string | null;
      medName?: string | null;
    }) =>
      option
        ? recommendationSelectionBlockMessage({
            option,
            recs: factorRecs,
            controls: factorControls,
          })
        : undefined;
    if (resolveMultipleAsItems && Array.isArray(options)) {
      const items = options
        .map((id) => {
          const found = (recMed ?? []).find(
            (rec) => String(rec.id) === String(id),
          );
          if (found && typeof found.id === 'string' && found.id) return found;
          return { id: String(id) } as IRecMed;
        })
        .filter((item) => !blocked(item));
      if (!items.length) return;
      handleSelect(items);
      return;
    }
    if (!Array.isArray(options) && blocked(options)) return;
    handleSelect(options);
  };

  const handleEditRecMed = (
    e: MouseEvent<HTMLButtonElement>,
    option?: IRecMed,
  ) => {
    e.stopPropagation();
    onStackOpenModal<Partial<typeof initialAddRecMedState>>(
      ModalEnum.ENG_MED_ADD,
      {
        riskIds: riskIdsArray,
        edit: true,
        risk:
          option?.riskSubTypeId && risk ? { ...risk, id: option.riskId } : risk,
        riskSubTypeId: option?.riskSubTypeId ?? null,
        riskScopes: option?.riskScopes ?? [],
        companyId: option?.companyId || '',
        recName: option?.recName || '',
        medName: option?.medName || '',
        recType: option?.recType || '',
        status: option?.status,
        id: option?.id,
        onlyInput,
      },
    );
  };

  const handleAddRecMed = () => {
    const inputSelect = document.getElementById(
      IdsEnum.INPUT_MENU_SEARCH,
    ) as HTMLInputElement;

    const recName = inputSelect?.value || '';

    const passModalData = {
      riskIds: riskIds,
      onCreate,
      onUseExisting: handleSelect
        ? (item: IRecMed, close: () => void) => {
            if (
              (selectedRec ?? []).some((id) => String(id) === String(item.id))
            )
              return 'Este cadastro já está selecionado neste fator de risco.';
            const blocked = recommendationSelectionBlockMessage({
              option: item,
              recs: factorRecs,
              controls: factorControls,
            });
            if (blocked) return blocked;
            close();
            handleSelectRecMed(item);
          }
        : undefined,
      onlyInput,
      recName,
    } as Partial<typeof initialAddRecMedState>;

    if (risk) passModalData.risk = risk;

    onStackOpenModal<Partial<typeof initialAddRecMedState>>(
      ModalEnum.ENG_MED_ADD,
      passModalData,
    );
  };

  const handleQuickClassify = async (rec: IRecMed, recType: RecTypeEnum) => {
    const payload = buildRecMedQuickClassifyPayload({
      rec,
      recType,
      fallbackRiskId: risk?.id,
    });
    if (!payload) return;

    setClassifyingRecId(payload.id);
    try {
      await updateRecMedMut.mutateAsync(payload);
    } finally {
      setClassifyingRecId(null);
    }
  };

  const options = useMemo(() => {
    const recMedList = recMed ?? [];

    const decorated = sortArray(recMedList, {
      by: ['all', 'recName'],
      order: ['desc', 'asc'],
      computed: {
        all: (v) => !v.isAll,
      },
    }).map((option) => {
      const message = recommendationSelectionBlockMessage({
        option,
        recs: factorRecs,
        controls: factorControls,
      });
      if (!message) return option;
      return { ...option, locked: true, lockedLabel: message };
    });

    const sorted = collapseBlockedCatalogueOptions(
      decorated,
      'recommendation',
      selectedRec,
    );
    if (!enableRecTypeQuickClassify) return sorted;
    return sortRecsBySelectorHierarchy(
      intersectRecTypeAndTextFilter(sorted, recTypeFilter, recSearch),
      selectedRec || [],
    );
  }, [
    enableRecTypeQuickClassify,
    recMed,
    recSearch,
    recTypeFilter,
    selectedRec,
    factorRecs,
    factorControls,
  ]);

  const recMedLength = String(selectedRec ? selectedRec.length : 0);

  return (
    <STagSearchSelect
      onClick={() => isDisabled(false)}
      isLoading={disabled}
      icon={SRecommendationIcon}
      multiple={multiple}
      additionalButton={handleAddRecMed}
      tooltipTitle={`${recMedLength} recomendações`}
      text={text ? text : recMedLength === '0' ? '' : recMedLength}
      keys={['recName']}
      large={large}
      handleSelectMenu={handleSelectRecMed}
      selected={selectedRec || []}
      startAdornment={(options: IRecMed | undefined) => {
        if (!options?.recName) return <></>;

        if (enableRecTypeQuickClassify) {
          return (
            <RecSelectRecTypeAdornment
              rec={options}
              loading={classifyingRecId === options.id}
              onClassify={(recType) => handleQuickClassify(options, recType)}
            />
          );
        }

        return (
          <STooltip enterDelay={1200} withWrapper title={options.recName}>
            <Icon
              sx={{ color: 'text.light', fontSize: '18px', mr: '10px' }}
              component={SMeasureControlIcon}
            />
          </STooltip>
        );
      }}
      endAdornment={(options: IRecMed | undefined) => {
        return (
          <>
            <ExistingControlLinkedOptionCaption
              active={
                !!options?.id && linkedOnThisFactor.has(String(options.id))
              }
            />
            <STooltip enterDelay={1200} withWrapper title={'editar'}>
              <SIconButton
                onClick={(e) => handleEditRecMed(e, options)}
                sx={{ width: '2rem', height: '2rem' }}
              >
                <Icon
                  sx={{ color: 'text.light', fontSize: '18px' }}
                  component={EditIcon}
                />
              </SIconButton>
            </STooltip>
          </>
        );
      }}
      optionsFieldName={{ valueField: 'id', contentField: 'recName' }}
      {...props}
      options={options}
      preserveOptionOrder={enableRecTypeQuickClassify}
      asyncLoad={enableRecTypeQuickClassify && !!recSearch.trim()}
      onSearch={enableRecTypeQuickClassify ? setRecSearch : props.onSearch}
      renderFilter={
        enableRecTypeQuickClassify
          ? () => (
              <RecSelectTypeFilterBar
                value={recTypeFilter}
                onChange={setRecTypeFilter}
              />
            )
          : props.renderFilter
      }
      onClose={() => {
        setRecTypeFilter('all');
        setRecSearch('');
        props.onClose?.();
      }}
    />
  );
};
