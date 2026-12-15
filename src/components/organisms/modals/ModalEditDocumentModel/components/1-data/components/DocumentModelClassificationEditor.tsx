import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { FC } from 'react';

import { Box } from '@mui/material';
import SText from 'components/atoms/SText';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import {
  DocumentModelClassificationEnum,
  getDocumentModelClassificationsForType,
  getExclusivePairsHintForDocumentType,
  toggleDocumentModelClassification,
} from 'project/enum/document-model-classification.enum';
import {
  documentModelFilterPillBaseSx,
  getDocumentModelFilterPillSx,
} from 'components/organisms/tables/DocumentModelTable/document-model-presentation-theme';

type Props = {
  documentType: DocumentTypeEnum;
  value?: DocumentModelClassificationEnum[];
  derived?: DocumentModelClassificationEnum[];
  sources?: NonNullable<
    IDocumentModel['contentMetadata']
  >['classificationSources'];
  issues?: string[];
  onChange: (next: DocumentModelClassificationEnum[]) => void;
};

export const DocumentModelClassificationEditor: FC<Props> = ({
  documentType,
  value,
  onChange,
  derived = [],
  sources = {},
  issues = [],
}) => {
  const options = getDocumentModelClassificationsForType(documentType);
  const exclusiveHint = getExclusivePairsHintForDocumentType(documentType);

  return (
    <Box>
      <SText fontSize={14} mb={3} color="text.primary" fontWeight={400}>
        Classificações do modelo
      </SText>
      {issues.length > 0 && (
        <SText fontSize={12} color="error.main" mb={4}>
          {issues.join(' ')}
        </SText>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {options.map(({ value: item, shortLabel }) => {
          const selected = value?.includes(item) ?? false;
          const wouldRemoveDerived = derived.some(
            (tag) =>
              !toggleDocumentModelClassification(value, item).includes(tag),
          );
          return (
            <Box
              key={item}
              component="button"
              type="button"
              disabled={wouldRemoveDerived}
              title={
                wouldRemoveDerived
                  ? sources[item]
                      ?.map((source) => `${source.label}: ${source.reason}`)
                      .join('\n') ||
                    'Identificado pelo conteúdo. Altere o bloco de origem para mudar esta classificação.'
                  : undefined
              }
              onClick={() =>
                onChange(toggleDocumentModelClassification(value, item))
              }
              sx={{
                ...documentModelFilterPillBaseSx,
                ...getDocumentModelFilterPillSx(selected),
                '&:disabled': { cursor: 'default' },
              }}
            >
              {shortLabel}
              {selected && derived.includes(item) ? ' · Auto' : ''}
            </Box>
          );
        })}
      </Box>
      <SText fontSize={12} color="text.secondary" mt={4}>
        As tags automáticas acompanham os blocos do documento após salvar.
        Expanda uma classificação abaixo para conferir sua origem.
      </SText>
      <Box sx={{ display: 'grid', gap: 3, mt: 4 }}>
        {options
          .filter(({ value: item }) => value?.includes(item))
          .map(({ value: item, shortLabel }) => {
            const evidence = sources[item] || [];
            const automatic = derived.includes(item);
            return (
              <Box
                key={item}
                component="details"
                sx={{
                  py: 4,
                  overflowWrap: 'anywhere',
                }}
              >
                <Box
                  component="summary"
                  sx={{
                    cursor: 'pointer',
                    color: 'text.primary',
                    fontSize: 13,
                  }}
                >
                  {shortLabel} —{' '}
                  {automatic ? 'Automática' : 'Sem vínculo automático'}
                </Box>
                {evidence.length ? (
                  evidence.map((source, index) => (
                    <Box
                      key={`${source.blockId || source.blockType}-${index}`}
                      sx={{ mt: 4 }}
                    >
                      <SText fontSize={13} color="text.primary">
                        {source.label}
                      </SText>
                      <SText fontSize={12} color="text.secondary">
                        {source.reason}
                      </SText>
                      <SText fontSize={11} color="text.secondary">
                        {source.basis === 'BLOCK_CONFIGURATION'
                          ? 'Origem: configuração vinculada ao bloco.'
                          : 'Origem: campo ou conteúdo reconhecido.'}
                      </SText>
                      {source.excerpt && (
                        <SText fontSize={12} color="text.secondary" mt={2}>
                          “{source.excerpt}”
                        </SText>
                      )}
                    </Box>
                  ))
                ) : (
                  <SText fontSize={12} color="text.secondary" mt={3}>
                    Esta classificação ainda está declarada no cadastro; não foi
                    identificada uma origem conclusiva no documento.
                  </SText>
                )}
              </Box>
            );
          })}
      </Box>
      {exclusiveHint ? (
        <SText fontSize={11} color="text.light" mt={2}>
          Pares excludentes: {exclusiveHint}.
        </SText>
      ) : null}
    </Box>
  );
};
