import { isBenzeneRisk, missingBenzeneReferences } from 'core/utils/benzene-assessment';
import { nr16ActivitySource } from 'core/utils/nr16-review';
import { optionalBiologicalReferences } from 'core/utils/biological-optional-references';
import { OptionalBiologicalReferences } from './OptionalBiologicalReferences';
import { FC, useId, useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { Box, Icon, Paper, Stack, Divider, Collapse } from '@mui/material';
import { InputForm } from 'components/molecules/form/input';
import SText from 'components/atoms/SText';
import SFlex from 'components/atoms/SFlex';

import AddIcon, { SAddIcon } from 'assets/icons/SAddIcon';
import { SDeleteIcon } from 'assets/icons/SDeleteIcon';
import SIconButton from 'components/atoms/SIconButton';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useFieldArray, useWatch } from 'react-hook-form';
import { AutocompleteForm } from 'components/molecules/form/autocomplete';
import { GrauInsalubridadeOptions } from 'project/enum/risk.enums';
import { hasActivityLinkedInsalubrity } from 'core/utils/risk-insalubrity';
import { biologicalReview } from 'core/utils/biological-review';
import { IUseAddRisk } from '../../hooks/useAddRisk';
import {
  ActivityTypeEnum,
  RiskFactorActivities,
} from 'core/interfaces/api/IRiskFactors';

const activitySections = [
  {
    type: ActivityTypeEnum.PERICULOSIDADE,
    title: 'Atividades Periculosas',
    singular: 'periculosa',
    color: 'error.main',
    empty: 'Nenhuma atividade periculosa adicionada.',
  },
  {
    type: ActivityTypeEnum.INSALUBRIDADE,
    title: 'Atividades Insalubres',
    singular: 'insalubre',
    color: 'warning.main',
    empty: 'Nenhuma atividade insalubre adicionada.',
  },
  {
    type: ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
    title: 'Atividades nocivas (previdenciárias) — LTCAT',
    singular: 'nociva previdenciária',
    color: 'info.main',
    empty: 'Nenhuma atividade nociva previdenciária adicionada.',
  },
];

export const RiskActivityContent: FC<{ children?: any } & IUseAddRisk> = ({
  riskData,
  control,
  setValue,
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'activities',
  });
  const [expandedSections, setExpandedSections] = useState<
    Partial<Record<ActivityTypeEnum, boolean>>
  >({});
  const sectionId = useId();
  const typedFields = fields as unknown as RiskFactorActivities[];
  const biological = biologicalReview(riskData);
  const visibleSections = activitySections.filter((section) =>
    biological?.legalBasis === 'NR15_ANNEX14'
      ? section.type === ActivityTypeEnum.INSALUBRIDADE
      : biological?.legalBasis === 'RPS_ANNEX_IV'
        ? section.type === ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA
        : true,
  );

  return (
    <Stack mt={8} spacing={4}>
      {isBenzeneRisk(riskData) && missingBenzeneReferences(typedFields).length > 0 && (
        <Box>
          <SText color="text.secondary" fontSize={13}>As cinco referências do Anexo 13 e o posicionamento profissional permanecem separados da gestão do Anexo 13-A. O vínculo não altera o grau do fator nem as avaliações existentes.</SText>
          <SActionButton onClick={() => {
            append(missingBenzeneReferences(typedFields));
            setExpandedSections(previous => ({ ...previous, [ActivityTypeEnum.INSALUBRIDADE]: true }));
          }}>Vincular referências do benzeno</SActionButton>
        </Box>
      )}
      <OptionalBiologicalReferences
        references={optionalBiologicalReferences(riskData)}
      />
      {(riskData.otherAppendix?.includes('NR 16') ||
        typedFields.some(
          (a) => a.activityType === ActivityTypeEnum.PERICULOSIDADE,
        )) && (
        <Box
          sx={{
            p: 4,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <SText fontSize={13} color="text.primary">
            Fundamentação técnica complementar de periculosidade
          </SText>
          <SText fontSize={12} color="text.secondary">
            Apoio ao posicionamento próprio do profissional, disponível sem
            aplicação automática. As fontes têm escopos e limitações distintos.
          </SText>
          <Box
            component="a"
            href="/biblioteca/periculosidade-posicionamento-profissional.html"
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              color: 'text.primary',
              fontSize: 12,
              textDecoration: 'underline',
            }}
          >
            Consultar síntese técnica e referências bibliográficas
          </Box>
        </Box>
      )}
      {visibleSections.map((section) => {
        const items = typedFields
          .map((activity, index) => ({ activity, index }))
          .filter(({ activity }) => activity.activityType === section.type);
        const expanded = !!expandedSections[section.type];
        const panelId = `${sectionId}-${section.type}`;
        return (
          <Box key={section.type}>
            <SFlex align="center" gap={3}>
              <Box
                sx={{
                  width: 8,
                  height: 32,
                  flexShrink: 0,
                  bgcolor: section.color,
                  borderRadius: 1,
                }}
              />
              <SActionButton
                aria-expanded={expanded}
                aria-controls={panelId}
                aria-label={`${expanded ? 'Recolher' : 'Expandir'} ${section.title}`}
                onClick={() =>
                  setExpandedSections((previous) => ({
                    ...previous,
                    [section.type]: !previous[section.type],
                  }))
                }
                sx={{
                  flex: 1,
                  minWidth: 0,
                  justifyContent: 'space-between',
                  gap: 3,
                  textAlign: 'left',
                  py: 3,
                  px: 4,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <SText fontSize={16} fontWeight={600} color="text.primary">
                    {section.title}
                  </SText>
                  <SText fontSize={12} color="text.secondary">
                    {items.length}{' '}
                    {items.length === 1
                      ? 'atividade cadastrada'
                      : 'atividades cadastradas'}
                  </SText>
                </Box>
                <ExpandMoreIcon
                  sx={{
                    flexShrink: 0,
                    transform: expanded ? 'rotate(180deg)' : 'none',
                    transition: 'transform 200ms',
                  }}
                />
              </SActionButton>
              <SActionButton
                aria-label={`Adicionar atividade ${section.singular}`}
                title={`Adicionar atividade ${section.singular}`}
                sx={{ minWidth: 36, width: 36, height: 32, flexShrink: 0 }}
                onClick={() => {
                  setExpandedSections((previous) => ({
                    ...previous,
                    [section.type]: true,
                  }));
                  append({
                    description: '',
                    subActivities: [],
                    activityType: section.type,
                    ...(biological?.legalBasis === 'NR15_ANNEX14'
                      ? { grauInsalubridade: biological.referenceDegree }
                      : {}),
                  });
                }}
              >
                <Icon component={AddIcon} sx={{ fontSize: 18 }} />
              </SActionButton>
            </SFlex>
            <Collapse in={expanded} timeout={200}>
              <Stack id={panelId} spacing={3} sx={{ pt: 4 }}>
                {items.length === 0 && (
                  <SText
                    fontSize={14}
                    color="text.secondary"
                    sx={{ px: 4, py: 3 }}
                  >
                    {section.empty}
                  </SText>
                )}
                {items.map(({ activity, index }, relativeIndex) => (
                  <RiskActivityCard
                    key={fields[index].id}
                    control={control}
                    index={index}
                    displayIndex={relativeIndex + 1}
                    setValue={setValue}
                    onRemove={() => remove(index)}
                    totalActivities={fields.length}
                    activityType={activity.activityType}
                    fixedInsalubrityGrade={
                      biological?.legalBasis === 'NR15_ANNEX14'
                    }
                    legacyActivity={riskData.activities?.find(
                      (original) =>
                        !original.grauInsalubridade &&
                        original.activityType === activity.activityType &&
                        original.description === activity.description &&
                        JSON.stringify(original.subActivities || []) ===
                          JSON.stringify(activity.subActivities || []),
                    )}
                    requireInsalubrityGrade={
                      section.type === ActivityTypeEnum.INSALUBRIDADE &&
                      hasActivityLinkedInsalubrity(riskData)
                    }
                  />
                ))}
              </Stack>
            </Collapse>
          </Box>
        );
      })}
    </Stack>
  );
};

export const RiskActivityCard: FC<
  {
    children?: any;
    index: number;
    displayIndex: number;
    onRemove: () => void;
    totalActivities: number;
    activityType?: ActivityTypeEnum;
    requireInsalubrityGrade?: boolean;
    fixedInsalubrityGrade?: boolean;
    legacyActivity?: RiskFactorActivities;
  } & Pick<IUseAddRisk, 'control' | 'setValue'>
> = ({
  control,
  index,
  displayIndex,
  setValue,
  onRemove,
  totalActivities,
  activityType,
  requireInsalubrityGrade,
  fixedInsalubrityGrade,
  legacyActivity,
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `activities.${index}.subActivities`,
  });

  const currentActivity = useWatch({ control, name: `activities.${index}` });
  const description = currentActivity?.description;
  const activityGrade = currentActivity?.grauInsalubridade;
  const normativeReference = currentActivity?.normativeReference;
  const nr16Source = nr16ActivitySource(currentActivity || {});
  const reviewedNr16 = !!nr16Source;
  const activityGradeLabel = GrauInsalubridadeOptions.find(
    (option) => option.value === activityGrade,
  )?.label;
  const [expanded, setExpanded] = useState(() => !description?.trim());
  const detailsId = useId();
  const unchangedUngradedLegacy =
    legacyActivity &&
    !legacyActivity.grauInsalubridade &&
    description === legacyActivity.description &&
    currentActivity?.activityType === legacyActivity.activityType &&
    currentActivity?.normativeCode === legacyActivity.normativeCode &&
    normativeReference === legacyActivity.normativeReference &&
    JSON.stringify(currentActivity?.subActivities || []) ===
      JSON.stringify(legacyActivity.subActivities || []);

  const borderColor =
    activityType === ActivityTypeEnum.PERICULOSIDADE
      ? 'error.light'
      : activityType === ActivityTypeEnum.INSALUBRIDADE
        ? 'warning.light'
        : 'grey.300';

  const hoverBorderColor =
    activityType === ActivityTypeEnum.PERICULOSIDADE
      ? 'error.main'
      : activityType === ActivityTypeEnum.INSALUBRIDADE
        ? 'warning.main'
        : 'primary.main';

  const badgeColor =
    activityType === ActivityTypeEnum.PERICULOSIDADE
      ? 'error.main'
      : activityType === ActivityTypeEnum.INSALUBRIDADE
        ? 'warning.main'
        : 'primary.main';

  return (
    <Paper
      elevation={2}
      sx={{
        p: 4,
        border: '1px solid',
        borderColor: borderColor,
        borderRadius: '20px',
        backgroundColor: 'background.box',
        color: 'text.primary',
        backgroundImage: 'none',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: hoverBorderColor,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <SFlex align="flex-start" justify="space-between" gap={2}>
        <SActionButton
          aria-label={`${expanded ? 'Recolher' : 'Expandir'} atividade ${displayIndex}`}
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((previous) => !previous)}
          sx={{
            flex: 1,
            minWidth: 0,
            textAlign: 'left',
            justifyContent: 'flex-start',
            gap: 3,
            px: 3,
            py: 2,
          }}
        >
          <ExpandMoreIcon
            sx={{
              flexShrink: 0,
              transform: expanded ? 'rotate(180deg)' : 'none',
              transition: 'transform 200ms',
            }}
          />
          <Box sx={{ minWidth: 0 }}>
            <SText fontSize={14} fontWeight={600}>
              Atividade {displayIndex}
            </SText>
            <SText
              fontSize={13}
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {description || 'Nova atividade'}
            </SText>
            {fields.length > 0 && (
              <SText fontSize={12} color="text.secondary">
                {fields.length}{' '}
                {fields.length === 1 ? 'subatividade' : 'subatividades'}
              </SText>
            )}
          </Box>
        </SActionButton>
        <SFlex gap={1} sx={{ flexShrink: 0 }}>
          <SActionButton
            disabled={reviewedNr16}
            aria-label="Adicionar sub-atividade"
            title="Adicionar sub-atividade"
            onClick={() => {
              setExpanded(true);
              append({ description: '' });
            }}
            sx={{ minWidth: 32, width: 32, height: 32, borderRadius: '50%' }}
          >
            <Icon component={SAddIcon} sx={{ fontSize: '1.1rem' }} />
          </SActionButton>
          <SIconButton
            size="small"
            onClick={onRemove}
            disabled={reviewedNr16}
            tooltip="Remover atividade"
            color="error"
          >
            <Icon component={SDeleteIcon} sx={{ fontSize: '1.1rem' }} />
          </SIconButton>
        </SFlex>
      </SFlex>
      {(normativeReference || activityGradeLabel) && (
        <Box
          sx={{
            mt: 3,
            px: 3,
            py: 3,
            borderRadius: 2,
            bgcolor: 'action.hover',
            overflowWrap: 'anywhere',
          }}
        >
          {normativeReference && (
            <SText fontSize={12} color="text.primary">
              Referência normativa: {normativeReference}
            </SText>
          )}
          {activityType === ActivityTypeEnum.INSALUBRIDADE && (
            <SText fontSize={12} color="text.secondary" sx={{ mt: 1 }}>
              Grau de referência: {activityGradeLabel || 'Não informado'}
            </SText>
          )}
        </Box>
      )}
      {nr16Source && (
        <Box
          component="a"
          href={nr16Source}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            display: 'inline-block',
            mt: 3,
            px: 3,
            fontSize: 12,
            color: 'text.primary',
            textDecoration: 'underline',
          }}
        >
          Conferir atividade e área de risco na NR-16
        </Box>
      )}
      <Collapse in={expanded} timeout={200}>
        <Box
          component="fieldset"
          disabled={reviewedNr16}
          id={detailsId}
          sx={{ pt: 4, p: 0, border: 0, minWidth: 0 }}
        >
          {/* Activity Description */}
          <Box mb={fields.length > 0 ? 3 : 0}>
            <InputForm
              labelPosition="center"
              multiline
              minRows={2}
              maxRows={5}
              setValue={setValue}
              label="Descrição da Atividade"
              control={control}
              sx={{ width: '100%' }}
              placeholder={`Descreva a atividade ${displayIndex}...`}
              name={`activities.${index}.description`}
              size="small"
            />
          </Box>

          {activityType === ActivityTypeEnum.INSALUBRIDADE && (
            <Box sx={{ mt: 6, maxWidth: { xs: '100%', sm: 360 } }}>
              <AutocompleteForm
                name={`activities.${index}.grauInsalubridade`}
                control={control}
                defaultValue={activityGrade || ''}
                freeSolo={false}
                fullWidth
                label="Grau de referência da atividade"
                readOnly={fixedInsalubrityGrade}
                inputProps={{
                  labelPosition: 'center',
                  required: requireInsalubrityGrade && !unchangedUngradedLegacy,
                  helperText:
                    unchangedUngradedLegacy && !activityGrade
                      ? 'Atividade legada sem grau confirmado. Informe o grau ao alterar esta atividade.'
                      : undefined,
                  placeholder: 'Selecione o grau desta atividade',
                }}
                getOptionLabel={(option) =>
                  GrauInsalubridadeOptions.find((o) => o.value === option)
                    ?.label || ''
                }
                options={GrauInsalubridadeOptions.map((o) => o.value)}
                onGetValue={(v) => v || ''}
              />
            </Box>
          )}

          {/* Sub-activities Section */}
          {fields.length > 0 && (
            <>
              <Divider sx={{ my: 3 }} />
              <Box>
                <SText
                  fontSize={14}
                  fontWeight={500}
                  color="text.secondary"
                  mb={2}
                >
                  Sub-atividades / Áreas de Risco
                </SText>
                <Stack spacing={2}>
                  {fields.map((subActivity, _index) => (
                    <Collapse key={subActivity.id} in={true} timeout={200}>
                      <Box
                        sx={{
                          pl: 4,
                          borderLeft: '3px solid',
                          borderColor: 'primary.light',
                          position: 'relative',
                        }}
                      >
                        <SFlex align="flex-start" gap={2}>
                          <Box
                            sx={{
                              minWidth: 24,
                              height: 24,
                              borderRadius: '50%',
                              backgroundColor: 'action.hover',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mt: 2,
                            }}
                          >
                            <SText
                              fontSize={11}
                              fontWeight={600}
                              color="text.primary"
                            >
                              {_index + 1}
                            </SText>
                          </Box>
                          <Box flex={1}>
                            <InputForm
                              labelPosition="center"
                              multiline
                              variant="outlined"
                              minRows={2}
                              maxRows={5}
                              setValue={setValue}
                              control={control}
                              sx={{ width: '100%' }}
                              placeholder={`Descrição da sub-atividade ${_index + 1} / área de risco`}
                              name={`activities.${index}.subActivities.${_index}.description`}
                              size="small"
                            />
                          </Box>
                          <SIconButton
                            size="small"
                            onClick={() => remove(_index)}
                            tooltip="Remover sub-atividade"
                            color="error"
                          >
                            <Icon
                              component={SDeleteIcon}
                              sx={{ fontSize: '0.9rem' }}
                            />
                          </SIconButton>
                        </SFlex>
                      </Box>
                    </Collapse>
                  ))}
                </Stack>
              </Box>
            </>
          )}
        </Box>
      </Collapse>
    </Paper>
  );
};
