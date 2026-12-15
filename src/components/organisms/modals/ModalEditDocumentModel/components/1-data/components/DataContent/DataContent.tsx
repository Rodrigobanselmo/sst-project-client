/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';

import { Box } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';
import { SelectForm } from 'components/molecules/form/select';
import { DocumentModelSelect } from 'components/organisms/inputSelect/DocumentModelSelect/DocumentModelSelect';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import {
  filterClassificationsForDocumentType,
  getDocumentModelClassificationConflict,
  normalizeDocumentModelClassifications,
} from 'project/enum/document-model-classification.enum';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { StatusEnum } from 'project/enum/status.enum';
import { useSnackbar } from 'notistack';

import { documentTypeList } from 'core/constants/maps/document-type.map';
import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';

import { DocumentModelClassificationEditor } from '../DocumentModelClassificationEditor';
import {
  getSameTypeCopyQuery,
  shouldClearSameTypeCopyFrom,
} from '../../helpers/document-model-same-type-copy.util';
import { getDocumentModelMetadataPatch } from '../../../../hooks/useEditDocumentModel';
import { IUseData } from '../../hooks/useDataStep';

export const DataContent = (props: IUseData) => {
  const {
    control,
    setData,
    setValue,
    data,
    isEdit,
    updateMutation,
    applyConfirmedMetadataUpdatedAt,
    markPersisted,
  } = props;

  const { enqueueSnackbar } = useSnackbar();
  const { getValues } = useFormContext();

  const otherTypeOptions = useMemo(
    () => documentTypeList.filter((o) => o.value !== data?.type),
    [data?.type],
  );

  const sameTypeCopyQuery = useMemo(
    () =>
      getSameTypeCopyQuery({
        type: data?.type,
        classifications: data?.classifications,
      }),
    [data?.classifications, data?.type],
  );

  const sameTypeCopyValue =
    data?.copyFrom?.type === data?.type ? data.copyFrom : undefined;

  const otherTypeCopyValue =
    data?.copyFrom && data.copyFrom.type !== data?.type
      ? data.copyFrom
      : undefined;

  const suggestCopyName = (sourceName: string) => {
    const currentName = (getValues('name') as string | undefined)?.trim();
    if (!currentName || currentName === sourceName.trim()) {
      setValue('name', `${sourceName.trim()} (cópia)`);
    }
  };

  const handleSameTypeCopy = (model: IDocumentModel | null) => {
    if (!model) {
      if (data.copyFrom?.type === data.type) {
        setData((d) => ({
          ...d,
          copyFromId: undefined,
          copyFrom: undefined,
          isChanged: true,
        }));
      }
      return;
    }

    suggestCopyName(model.name);
    setData((d) => ({
      ...d,
      copyFromId: model.id,
      copyFrom: model,
      copyFromOtherType: undefined,
      isChanged: true,
    }));
    setValue('copyFromOtherTypeModelId', null);
  };

  const handleOtherTypeChange = (otherType: DocumentTypeEnum | '') => {
    if (!otherType) {
      setData((d) => ({
        ...d,
        copyFromOtherType: undefined,
        ...(d.copyFrom && d.copyFrom.type !== d.type
          ? { copyFromId: undefined, copyFrom: undefined }
          : {}),
        isChanged: true,
      }));
      setValue('copyFromOtherTypeModelId', null);
      return;
    }

    setData((d) => ({
      ...d,
      copyFromOtherType: otherType,
      copyFromId: undefined,
      copyFrom: undefined,
      isChanged: true,
    }));
    setValue('copyFromSameTypeId', null);
    setValue('copyFromOtherTypeModelId', null);
  };

  const handleOtherTypeModelCopy = (model: IDocumentModel | null) => {
    if (!model) {
      if (data.copyFrom && data.copyFrom.type !== data.type) {
        setData((d) => ({
          ...d,
          copyFromId: undefined,
          copyFrom: undefined,
          isChanged: true,
        }));
      }
      return;
    }

    suggestCopyName(model.name);
    setData((d) => ({
      ...d,
      copyFromId: model.id,
      copyFrom: model,
      copyFromOtherType: model.type,
      isChanged: true,
    }));
    setValue('copyFromSameTypeId', null);
  };

  return (
    <SFlex flexDirection="column" flexWrap="wrap" gap={8}>
      <InputForm
        defaultValue={data?.name || ''}
        setValue={setValue}
        label="Nome"
        labelPosition="center"
        control={control}
        sx={{
          maxWidth: ['100%', 1040],
          '& .MuiFormHelperText-root': { color: 'text.secondary' },
        }}
        name="name"
        size="small"
        onChange={(e) => {
          const name = (e.target as HTMLInputElement).value;
          setData((d) => ({ ...d, name }));
        }}
      />
      <InputForm
        defaultValue={data?.description}
        label="Descrição"
        labelPosition="center"
        setValue={setValue}
        helperText={'descrição do modelo de documento'}
        control={control}
        placeholder={'descrição...'}
        sx={{
          maxWidth: ['100%', 1040],
          '& .MuiFormHelperText-root': { color: 'text.secondary' },
        }}
        name="description"
        size="small"
        minRows={3}
        maxRows={6}
        multiline
        onChange={(e) => {
          const description = (e.target as HTMLInputElement).value;
          setData((d) => ({ ...d, description }));
        }}
      />

      <Box maxWidth={['100%', 200]}>
        <SelectForm
          unmountOnChangeDefault
          setValue={setValue}
          defaultValue={data?.type || ''}
          control={control}
          placeholder="selecione..."
          name="type"
          label="Tipo de Documento"
          labelPosition="center"
          onChange={(e) => {
            const newType = e.target.value as typeof data.type;
            const wasSameTypeCopy =
              data.copyFrom && data.type && data.copyFrom.type === data.type;

            setData({
              ...data,
              type: newType,
              classifications: filterClassificationsForDocumentType(
                data.classifications,
                newType,
              ),
              isChanged: true,
              ...(wasSameTypeCopy
                ? {
                    copyFromId: undefined,
                    copyFrom: undefined,
                    copyFromOtherType: undefined,
                  }
                : data.copyFrom && data.copyFrom.type !== data.type
                  ? { copyFromOtherType: data.copyFrom.type }
                  : { copyFromOtherType: undefined }),
            });

            if (wasSameTypeCopy) {
              setValue('copyFromSameTypeId', null);
            }
          }}
          size="small"
          options={documentTypeList}
        />
      </Box>

      {data?.type && (
        <Box maxWidth={['100%', 800]}>
          <DocumentModelClassificationEditor
            documentType={data.type}
            value={data.classifications}
            derived={data.contentMetadata?.derivedClassifications}
            sources={data.contentMetadata?.classificationSources}
            issues={data.contentMetadata?.issues}
            onChange={(classifications) => {
              const normalized = filterClassificationsForDocumentType(
                normalizeDocumentModelClassifications(classifications),
                data.type,
              );
              const conflict = getDocumentModelClassificationConflict(
                normalized,
                data.type,
              );

              if (conflict) {
                enqueueSnackbar(conflict, { variant: 'error' });
                return;
              }

              const shouldClearCopy = shouldClearSameTypeCopyFrom({
                copyFrom: data.copyFrom,
                documentType: data.type,
                selectedClassifications: normalized,
              });

              setData((d) => ({
                ...d,
                classifications: normalized,
                ...(shouldClearCopy
                  ? { copyFromId: undefined, copyFrom: undefined }
                  : {}),
              }));

              if (shouldClearCopy) {
                setValue('copyFromSameTypeId', null);
              }

              if (isEdit && data.id) {
                updateMutation
                  .mutateAsync({
                    ...getDocumentModelMetadataPatch({
                      ...data,
                      classifications: normalized,
                    }),
                  })
                  .then((resp) => {
                    applyConfirmedMetadataUpdatedAt(resp);
                    markPersisted({ classifications: normalized });
                  })
                  .catch(() => null);
              }
            }}
          />
        </Box>
      )}

      {!isEdit && data?.type && (
        <SFlex direction="column" gap={4} mb={5} mt={3} maxWidth={['100%']}>
          <DocumentModelSelect
            key={`same-${data.type}-${(data.classifications || []).join(',')}`}
            fullWidth
            query={sameTypeCopyQuery}
            onChange={handleSameTypeCopy}
            inputProps={{
              labelPosition: 'center',
              placeholder: 'selecione...',
            }}
            unmountOnChangeDefault
            defaultValue={sameTypeCopyValue}
            name="copyFromSameTypeId"
            label="Copiar modelo do mesmo tipo"
            control={control}
          />

          <Box pt={2}>
            <SText fontSize={13} color="text.light" mb={3}>
              Copiar de outro tipo de documento
            </SText>
            <SFlex direction="column" gap={4}>
              <Box maxWidth={['100%', 220]}>
                <SelectForm
                  unmountOnChangeDefault
                  setValue={setValue}
                  control={control}
                  name="copyFromOtherType"
                  label="Tipo de origem"
                  labelPosition="center"
                  placeholder="selecione..."
                  size="small"
                  defaultValue={
                    data.copyFromOtherType || (otherTypeCopyValue?.type ?? '')
                  }
                  options={otherTypeOptions}
                  onChange={(e) =>
                    handleOtherTypeChange(
                      e.target.value as DocumentTypeEnum | '',
                    )
                  }
                />
              </Box>
              <DocumentModelSelect
                key={`other-${data.copyFromOtherType || 'none'}`}
                fullWidth
                disabled={!data.copyFromOtherType}
                query={
                  data.copyFromOtherType
                    ? { type: data.copyFromOtherType }
                    : undefined
                }
                onChange={handleOtherTypeModelCopy}
                inputProps={{
                  labelPosition: 'center',
                  placeholder: 'selecione...',
                }}
                unmountOnChangeDefault
                defaultValue={otherTypeCopyValue}
                name="copyFromOtherTypeModelId"
                label="Modelo de origem"
                control={control}
              />
            </SFlex>
          </Box>
        </SFlex>
      )}

      {isEdit && (
        <SFlex gap={8} mt={4} align="flex-start" direction="column">
          <StatusSelect
            sx={{ borderRadius: '999px', px: 6 }}
            selected={data.status}
            statusOptions={[StatusEnum.ACTIVE, StatusEnum.INACTIVE]}
            handleSelectMenu={(option: any) => {
              if (!option?.value) return;
              setData({
                ...data,
                status: option.value,
              });
              if (data.id) {
                updateMutation
                  .mutateAsync({
                    ...getDocumentModelMetadataPatch({
                      ...data,
                      status: option.value,
                    }),
                  })
                  .then((resp) => {
                    applyConfirmedMetadataUpdatedAt(resp);
                    markPersisted({ status: option.value });
                  })
                  .catch(() => null);
              }
            }}
          />
        </SFlex>
      )}
    </SFlex>
  );
};
