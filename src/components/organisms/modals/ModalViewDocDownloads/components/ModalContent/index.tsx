/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState } from 'react';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

import { Box, Checkbox, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SInput } from 'components/atoms/SInput';
import { STagButton } from 'components/atoms/STagButton';
import SText from 'components/atoms/SText';

import SDownloadIcon from 'assets/icons/SDownloadIcon';

import { formatRevisionDisplayLabel } from 'components/organisms/modals/ModalAddDocVersion/helpers/document-version.helpers';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { api } from 'core/services/apiClient';
import { DocumentTypeEnum } from 'project/enum/document.enums';

import {
  appendDocumentDownloadNaming,
  buildDocumentDownloadFilenamePreviewUrl,
  DOCUMENT_DOWNLOAD_NAMING_OPTIONS,
  type DocumentDownloadNamingMode,
} from '../../helpers/document-download-naming.util';

import { PCMSO_DOWNLOAD_SECTION_DOCUMENT } from '../../helpers/pcmso-download-labels.util';
import {
  buildPcmsoCustomCompositionDownloadUrl,
  getPcmsoCompositionCheckboxes,
  getPcmsoCustomCompositionToggleLabel,
  getPcmsoCustomDownloadButtonLabel,
  PCMSO_COMPOSITION_GROUP_TITLES,
  sortPcmsoCompositionParts,
  type PcmsoCompositionPart,
} from '../../helpers/pcmso-download-composition.util';
import {
  buildPcmsoDownloadModalOptions,
  groupPcmsoDownloadOptionsBySection,
  isPcmsoDownloadUrlLoading,
} from '../../helpers/pcmso-download-modal.util';
import { PGR_DOWNLOAD_SECTION_DOCUMENT } from '../../helpers/pgr-download-labels.util';
import {
  buildPgrCustomCompositionDownloadUrl,
  getPgrCompositionCheckboxes,
  getPgrCustomCompositionToggleLabel,
  getPgrCustomDownloadButtonLabel,
  PGR_COMPOSITION_GROUP_TITLES,
  sortPgrCompositionParts,
  type PgrCompositionPart,
} from '../../helpers/pgr-download-composition.util';
import {
  buildPgrDownloadModalOptions,
  groupPgrDownloadOptionsBySection,
} from '../../helpers/pgr-download-modal.util';
import { IUseDocs } from '../../hooks/useModalViewDocDownload';

type DownloadOptionView = {
  id: string;
  url: string;
  label: string;
  description?: string;
  badge?: string;
  recommended?: boolean;
};

type CompositionCheckboxView = {
  id: string;
  group: string;
  label: string;
  description?: string;
};

export const ModalContentDoc = ({
  downloadMutation,
  docQuery,
  doc,
}: IUseDocs) => {
  const { companyId } = useGetCompanyId();
  const resolvedCompanyId = doc.companyId || companyId || '';
  const resolvedWorkspaceId = doc.workspaceId || docQuery.workspaceId || '';
  const mainDocumentUrl = `${doc.downloadRoute}/${doc.id}/${resolvedCompanyId}`;
  const isPgrOrFrps =
    doc.documentType === DocumentTypeEnum.PGR ||
    doc.documentType === DocumentTypeEnum.FRPS;
  const isPcmso = doc.documentType === DocumentTypeEnum.PCSMO;

  const pcmsoOptions = isPcmso
    ? buildPcmsoDownloadModalOptions({
        docId: doc.id,
        companyId: resolvedCompanyId,
        workspaceId: resolvedWorkspaceId,
        mainDocumentUrl,
        downloadAttRoute: doc.downloadAttRoute,
        attachments: docQuery?.attachments,
      })
    : [];
  const pcmsoGrouped = groupPcmsoDownloadOptionsBySection(pcmsoOptions);

  const pgrOptions =
    isPgrOrFrps && doc.documentType
      ? buildPgrDownloadModalOptions({
          documentType: doc.documentType,
          docId: doc.id,
          companyId: resolvedCompanyId,
          mainDocumentUrl,
          downloadAttRoute: doc.downloadAttRoute,
          attachments: docQuery?.attachments,
        })
      : [];
  const pgrGrouped = groupPgrDownloadOptionsBySection(pgrOptions);
  const [customExpanded, setCustomExpanded] = useState(false);
  const [selectedPgrParts, setSelectedPgrParts] = useState<PgrCompositionPart[]>(
    [],
  );
  const [selectedPcmsoParts, setSelectedPcmsoParts] = useState<
    PcmsoCompositionPart[]
  >([]);
  const [namingMode, setNamingMode] =
    useState<DocumentDownloadNamingMode>('automatic');
  const [customName, setCustomName] = useState('');
  const [previewName, setPreviewName] = useState('');
  const [customPreviewName, setCustomPreviewName] = useState('');
  const [automaticName, setAutomaticName] = useState('');

  useEffect(() => {
    setCustomExpanded(false);
    setSelectedPgrParts([]);
    setSelectedPcmsoParts([]);
    setNamingMode('automatic');
    setCustomName('');
    setPreviewName('');
    setCustomPreviewName('');
    setAutomaticName('');
  }, [doc.id]);

  const pgrCheckboxes = useMemo(
    () => (doc.documentType ? getPgrCompositionCheckboxes(doc.documentType) : []),
    [doc.documentType],
  );
  const pcmsoCheckboxes = useMemo(() => getPcmsoCompositionCheckboxes(), []);
  const pgrCustomDownloadUrl = buildPgrCustomCompositionDownloadUrl({
    docId: doc.id,
    companyId: resolvedCompanyId,
    parts: selectedPgrParts,
  });
  const pcmsoCustomDownloadUrl = buildPcmsoCustomCompositionDownloadUrl({
    docId: doc.id,
    companyId: resolvedCompanyId,
    parts: selectedPcmsoParts,
  });

  const namingChoice = { mode: namingMode, customName };
  const previewSuffix =
    customExpanded && (pgrCustomDownloadUrl || pcmsoCustomDownloadUrl)
      ? 'Personalizado'
      : null;

  useEffect(() => {
    if (!doc.id || !resolvedCompanyId) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api
        .get(
          buildDocumentDownloadFilenamePreviewUrl({
            docId: doc.id,
            companyId: resolvedCompanyId,
            choice: namingChoice,
          }),
        )
        .then((response) => {
          if (cancelled) return;
          setPreviewName(response.data?.fileName || '');
          setAutomaticName(response.data?.automaticName || '');
        })
        .catch(() => {
          if (!cancelled) setPreviewName('');
        });
      if (previewSuffix) {
        api
          .get(
            buildDocumentDownloadFilenamePreviewUrl({
              docId: doc.id,
              companyId: resolvedCompanyId,
              choice: namingChoice,
              suffix: previewSuffix,
            }),
          )
          .then((response) => {
            if (!cancelled) setCustomPreviewName(response.data?.fileName || '');
          })
          .catch(() => {
            if (!cancelled) setCustomPreviewName('');
          });
      } else {
        setCustomPreviewName('');
      }
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [doc.id, resolvedCompanyId, namingMode, customName, previewSuffix]);

  const downloadWithNaming = (url: string) =>
    downloadMutation.mutate(appendDocumentDownloadNaming(url, namingChoice));

  const isDownloading = (url: string) =>
    isPcmsoDownloadUrlLoading(appendDocumentDownloadNaming(url, namingChoice), downloadMutation) ||
    isPcmsoDownloadUrlLoading(url, downloadMutation);

  const renderDocumentButtons = (options: DownloadOptionView[]) =>
    options.map((option) => (
      <STagButton
        key={option.id}
        text={option.label}
        sx={{
          borderRadius: '20px', height: 'auto', minHeight: '48px', maxHeight: 'none', py: 4,
          '& .text_main': { whiteSpace: 'normal', textAlign: 'center' },
          '& > p, & > .MuiTypography-root': { whiteSpace: 'normal', overflow: 'visible', textOverflow: 'clip' },
        }}
        topText={option.badge}
        subText={option.description}
        loading={isDownloading(option.url)}
        onClick={() => downloadWithNaming(option.url)}
        width={'100%'}
        large
        icon={SDownloadIcon}
        outline={option.recommended}
        borderActive={option.recommended ? 'primary' : undefined}
      />
    ));

  const renderCustomComposition = (params: {
    checkboxes: CompositionCheckboxView[];
    groupOrder: string[];
    groupTitles: Record<string, string>;
    selectedIds: string[];
    toggleLabel: string;
    downloadLabel: string;
    downloadUrl: string | null;
    onToggleExpand: () => void;
    onTogglePart: (id: string) => void;
  }) => (
    <>
      <STagButton
        text={params.toggleLabel}
        sx={{ borderRadius: '999px', height: 'auto', minHeight: '40px', maxHeight: 'none', py: 3, '& .text_main': { whiteSpace: 'normal', textAlign: 'center' } }}
        onClick={params.onToggleExpand}
        width={'100%'}
        large
        outline
      />
      {customExpanded && (
        <Box>
          {params.groupOrder.map((groupId) => {
            const groupOptions = params.checkboxes.filter(
              (item) => item.group === groupId,
            );
            if (groupOptions.length === 0) return null;
            return (
              <Box key={groupId} mt={groupId === params.groupOrder[0] ? 0 : 4}>
                <SText mb={1} fontSize={13} color="text.light">
                  {params.groupTitles[groupId]}
                </SText>
                {groupOptions.map((item) => (
                  <Box key={item.id} mb={3} sx={{
                    border: '1px solid',
                    borderColor: params.selectedIds.includes(item.id) ? 'primary.main' : 'background.divider',
                    borderRadius: '20px',
                    p: 3,
                    bgcolor: params.selectedIds.includes(item.id) ? 'action.selected' : 'background.paper',
                  }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          icon={<RadioButtonUncheckedIcon fontSize="small" />}
                          checkedIcon={<CheckCircleIcon fontSize="small" />}
                          checked={params.selectedIds.includes(item.id)}
                          onChange={() => params.onTogglePart(item.id)}
                        />
                      }
                      label={item.label}
                      sx={{ m: 0, width: '100%', color: 'text.main', '& .MuiFormControlLabel-label': { color: 'text.main', fontSize: 14 } }}
                    />
                    {item.description && (
                      <SText ml={4} mb={0} fontSize={12} color="text.light">
                        {item.description}
                      </SText>
                    )}
                  </Box>
                ))}
              </Box>
            );
          })}
          <Box mt={4}>
            <STagButton
              text={params.downloadLabel}
              sx={{ borderRadius: '999px', height: 'auto', minHeight: '40px', maxHeight: 'none', py: 3, '& .text_main': { whiteSpace: 'normal', textAlign: 'center' } }}
              loading={
                !!params.downloadUrl && isDownloading(params.downloadUrl)
              }
              disabled={!params.downloadUrl || downloadMutation.isLoading}
              onClick={() => {
                if (!params.downloadUrl || downloadMutation.isLoading) {
                  return;
                }
                downloadWithNaming(params.downloadUrl);
              }}
              width={'100%'}
              large
              icon={SDownloadIcon}
            />
          </Box>
        </Box>
      )}
    </>
  );

  return (
    <Box>
      <SFlex gap={8} direction="column">
        {docQuery.name && (
          <SInput
            size="small"
            variant="outlined"
            value={docQuery.name}
            fullWidth
            label="Identificação"
            labelPosition="center"
            noEffect
          />
        )}
        {docQuery.version && (
          <SInput
            size="small"
            variant="outlined"
            value={formatRevisionDisplayLabel(docQuery.version)}
            fullWidth
            label="Revisão"
            labelPosition="center"
            noEffect
          />
        )}
      </SFlex>

      <SText mt={8} color="text.light">
        Nomenclatura do arquivo
      </SText>
      <RadioGroup
        value={namingMode}
        onChange={(_, value) => {
          const next = value as DocumentDownloadNamingMode;
          setNamingMode(next);
          if (next === 'custom' && !customName.trim()) {
            setCustomName(automaticName.replace(/\.docx$/i, ''));
          }
        }}
        sx={{ mt: 2 }}
      >
        {DOCUMENT_DOWNLOAD_NAMING_OPTIONS.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio size="small" sx={{ p: 2 }} />}
            label={option.label}
            sx={{
              m: 0,
              '& .MuiFormControlLabel-label': { color: 'text.main', fontSize: 13 },
            }}
          />
        ))}
      </RadioGroup>
      {namingMode === 'custom' && (
        <SInput
          size="small"
          variant="outlined"
          value={customName}
          onChange={(event) => setCustomName(event.target.value)}
          fullWidth
          label="Nome personalizado"
          labelPosition="center"
          sx={{ mt: 4 }}
        />
      )}
      {(previewName || customPreviewName) && (
        <Box
          sx={{
            mt: 4,
            px: 6,
            py: 4,
            minWidth: 0,
            borderRadius: '12px',
            bgcolor: 'background.box',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          {previewName && (
            <>
              <SText fontSize={11} color="text.light" mb={1}>
                Prévia
              </SText>
              <SText
                fontSize={13}
                color="text.main"
                sx={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
              >
                {previewName}
              </SText>
            </>
          )}
          {customPreviewName && (
            <>
              <SText fontSize={11} color="text.light" mt={previewName ? 3 : 0} mb={1}>
                Prévia personalizada
              </SText>
              <SText
                fontSize={13}
                color="text.main"
                sx={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
              >
                {customPreviewName}
              </SText>
            </>
          )}
        </Box>
      )}

      {isPcmso && (
        <>
          <SText mt={8} color="text.light">
            {PCMSO_DOWNLOAD_SECTION_DOCUMENT}
          </SText>
          <SFlex direction="column" gap={5} mt={5} mb={10}>
            {renderDocumentButtons(pcmsoGrouped.document)}
            {renderCustomComposition({
              checkboxes: pcmsoCheckboxes,
              groupOrder: ['main', 'annexes'],
              groupTitles: PCMSO_COMPOSITION_GROUP_TITLES,
              selectedIds: selectedPcmsoParts,
              toggleLabel: getPcmsoCustomCompositionToggleLabel(),
              downloadLabel: getPcmsoCustomDownloadButtonLabel(),
              downloadUrl: pcmsoCustomDownloadUrl,
              onToggleExpand: () => setCustomExpanded((open) => !open),
              onTogglePart: (id) => {
                setSelectedPcmsoParts((current) => {
                  const next = new Set(current);
                  const part = id as PcmsoCompositionPart;
                  if (next.has(part)) next.delete(part);
                  else next.add(part);
                  return sortPcmsoCompositionParts(next);
                });
              },
            })}
          </SFlex>
        </>
      )}

      {isPgrOrFrps && (
        <>
          <SText mt={8} color="text.light">
            {PGR_DOWNLOAD_SECTION_DOCUMENT}
          </SText>
          <SFlex direction="column" gap={5} mt={5} mb={10}>
            {renderDocumentButtons(pgrGrouped.document)}
            {renderCustomComposition({
              checkboxes: pgrCheckboxes,
              groupOrder: ['main', 'inventory', 'action_plan'],
              groupTitles: PGR_COMPOSITION_GROUP_TITLES,
              selectedIds: selectedPgrParts,
              toggleLabel: getPgrCustomCompositionToggleLabel(),
              downloadLabel: getPgrCustomDownloadButtonLabel(),
              downloadUrl: pgrCustomDownloadUrl,
              onToggleExpand: () => setCustomExpanded((open) => !open),
              onTogglePart: (id) => {
                setSelectedPgrParts((current) => {
                  const next = new Set(current);
                  const part = id as PgrCompositionPart;
                  if (next.has(part)) next.delete(part);
                  else next.add(part);
                  return sortPgrCompositionParts(next);
                });
              },
            })}
          </SFlex>
        </>
      )}

      {!isPcmso && !isPgrOrFrps && (
        <>
          <SText mt={8} color="text.light">
            Documento
          </SText>
          <SFlex direction="column" gap={5} mt={5} mb={10}>
            <STagButton
              text="Baixar documento"
              loading={isDownloading(mainDocumentUrl)}
              onClick={() => downloadWithNaming(mainDocumentUrl)}
              width={'100%'}
              large
              icon={SDownloadIcon}
            />
            <SText mt={4} mb={0} color="text.light">
              Anexos
            </SText>
            {docQuery?.attachments &&
              docQuery.attachments.map((attachment) => {
                const attachmentUrl = `${doc.downloadAttRoute.replace(':docId', docQuery.id)}/${
                  attachment.id
                }/${resolvedCompanyId}`;

                return (
                  <STagButton
                    mb={2}
                    key={attachment.id}
                    text={`Baixar ${attachment.name}`}
                    loading={isDownloading(attachmentUrl)}
                    onClick={() => downloadWithNaming(attachmentUrl)}
                    width={'100%'}
                    large
                    icon={SDownloadIcon}
                  />
                );
              })}
          </SFlex>
        </>
      )}
    </Box>
  );
};
