import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import {
  Box,
  Button,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { SSwitch } from 'components/atoms/SSwitch';
import SCheckBox from 'components/atoms/SCheckBox';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { AutocompleteForm } from 'components/molecules/form/autocomplete';
import { InputForm } from 'components/molecules/form/input';
import { SelectForm } from 'components/molecules/form/select';
import { ExamSelect } from 'components/organisms/tagSelects/ExamSelect';
import { ExamIncompatibilityAlert } from 'components/organisms/tagSelects/ExamSelect/ExamIncompatibilityAlert';
import { RiskSelect } from 'components/organisms/tagSelects/RiskSelect';

import { matrixRiskMap } from 'core/constants/maps/matriz-risk.constant';
import { isExamRiskQuantityApplicable } from 'core/utils/helpers/isExamRiskQuantityApplicable';
import { intMask } from 'core/utils/masks/int.mask';

import { IUseEditExam } from '../../hooks/useEditExams';
import { RiskFactorEquivalencePublishBlock } from '../../components/RiskFactorEquivalencePublishBlock';
import { ExamPeriodicityPanel } from './ExamPeriodicityPanel';
import { enrichRiskWithSystemFlag } from '../../utils/risk-system-flag.util';

function ExamLayoutSection({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return <Box component="section" sx={{ minWidth: 0 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 8 }}>
      <Typography color="primary.main" sx={{ fontSize: 12, fontWeight: 700 }}>{number}</Typography>
      <Typography color="text.primary" sx={{ fontSize: 15, fontWeight: 700 }}>{title}</Typography>
    </Box>
    {children}
  </Box>;
}

export const ModalExamStep = ({
  examData,
  onSelectCheck,
  control,
  setValue,
  setExamData,
  loading,
  isMasterAdmin,
  companyId,
  onCopyFromRisk,
  biologicalPeriodicity,
  companyMonths,
  useStandardPeriodicity,
}: IUseEditExam & { onCopyFromRisk?: () => void }) => {
  const riskType = examData.risk?.type;

  return (
    <Stack spacing={12} sx={{ mt: 10, '& > section + section': { borderTop: '1px solid', borderColor: 'divider', pt: 10 } }}>
      <ExamLayoutSection number="01" title="Identificação do vínculo">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 8 }}>
        {!examData.isAll && (
          <Box minWidth={0}>
            <SText color="text.primary" fontSize={14} mb={3}>
              Fator de Risco
            </SText>
            <RiskSelect
              sx={{
                width: '100%', minWidth: 0, maxWidth: 'none',
                '&&': { borderRadius: '999px', borderColor: 'divider', bgcolor: 'transparent', boxShadow: 'none', height: 'auto', maxHeight: 'none', py: 4, px: 8 },
                '&& .MuiTypography-root, && .MuiSvgIcon-root': { color: 'text.primary', whiteSpace: 'normal', overflowWrap: 'anywhere' },
                '&:hover': { borderColor: 'text.secondary' },
              }}
              large
              disabled={loading}
              error={examData.error.risk}
              tooltipTitle={examData.risk?.name || ''}
              borderActive={examData.risk?.id ? 'info' : undefined}
              handleSelect={(option: any) =>
                option.id &&
                setExamData({
                  ...examData,
                  error: { ...examData.error, risk: false },
                  risk: option,
                  riskId: option.id,
                  ...(option.id !== examData.riskId && {
                    biologicalMonitoring: null,
                    recommendationPurpose: null,
                    recommendationRationale: null,
                    periodicityJustification: null,
                  }),
                  selectedCanonicalRisk: null,
                  existingEquivalence: null,
                  riskIsCatalogForPublish: false,
                })
              }
              text={examData.risk?.name || 'selecione um risco'}
              multiple={false}
            />
            {onCopyFromRisk && (
              <Box mt={2}>
                <Button
                  type="button"
                  variant="outlined"
                  size="small"
                  disabled={!examData.riskId || examData.isAll}
                  onClick={onCopyFromRisk}
                >
                  Copiar exames de outro fator
                </Button>
                {(!examData.riskId || examData.isAll) && (
                  <SText sx={{ fontSize: 12, color: 'text.secondary', mt: 1 }}>
                    Selecione o fator de risco de destino para copiar exames de
                    outro fator.
                  </SText>
                )}
              </Box>
            )}
          </Box>
        )}

        <Box minWidth={0}>
          <SText color="text.primary" fontSize={14} mb={3}>
            Exame
          </SText>
          <ExamSelect
            sx={{
                width: '100%', minWidth: 0, maxWidth: 'none',
                '&&': { borderRadius: '999px', borderColor: 'divider', bgcolor: 'transparent', boxShadow: 'none', height: 'auto', maxHeight: 'none', py: 4, px: 8 },
                '&& .MuiTypography-root, && .MuiSvgIcon-root': { color: 'text.primary', whiteSpace: 'normal', overflowWrap: 'anywhere' },
                '&:hover': { borderColor: 'text.secondary' },
              }}
            asyncLoad
            large
            disabled={loading}
            riskType={riskType}
            risk={examData.risk}
            selectedExamId={examData.examId || undefined}
            text={examData.exam?.name || 'selecione um exame'}
            error={examData.error.exam}
            tooltipTitle={examData.exam?.name || ''}
            multiple={false}
            onlyExam
            borderActive={examData.exam?.id ? 'info' : undefined}
            handleSelect={(option: any) =>
              option?.id &&
              setExamData({
                ...examData,
                error: { ...examData.error, exam: false },
                exam: option,
                examId: option.id,
                ...(option.id !== examData.examId && {
                  biologicalMonitoring: null,
                  recommendationPurpose: null,
                  recommendationRationale: null,
                  periodicityJustification: null,
                }),
                ...(option.isAttendance && {
                  minRiskDegree: 1,
                  isAdmission: true,
                  isPeriodic: true,
                  isReturn: true,
                  isChange: true,
                  isDismissal: true,
                }),
              })
            }
          />
          <ExamIncompatibilityAlert
            exam={examData.exam}
            riskType={riskType}
            sx={{ mt: 2 }}
          />
          {isMasterAdmin &&
            examData.biologicalMonitoring !== true &&
            examData.riskId &&
            examData.examId &&
            !examData.isAll && (
              <Box mt={3}>
                <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
                  label="Criar também regra padrão na Biblioteca Risco × Exame"
                  checked={examData.publishAsSystemRule}
                  onChange={(e) => {
                    const publishAsSystemRule = e.target.checked;
                    setExamData((oldData) => {
                      const enrichedRisk =
                        publishAsSystemRule && oldData.risk?.id
                          ? enrichRiskWithSystemFlag(oldData.risk)
                          : oldData.risk;

                      return {
                        ...oldData,
                        publishAsSystemRule,
                        riskIsCatalogForPublish: false,
                        selectedCanonicalRisk: null,
                        existingEquivalence: null,
                        ...(enrichedRisk ? { risk: enrichedRisk } : {}),
                      };
                    });
                  }}
                />
                <SText sx={{ fontSize: 12, color: 'text.secondary', mt: 1 }}>
                  Esta ação cria uma sugestão padrão do sistema para este Fator
                  de Risco × Exame. Ela não aplica automaticamente o exame em
                  outras empresas; apenas fará com que o sistema recomende essa
                  relação quando o risco existir.
                </SText>
                <RiskFactorEquivalencePublishBlock
                  companyId={companyId}
                  risk={examData.risk}
                  publishAsSystemRule={examData.publishAsSystemRule}
                  equivalenceType={examData.equivalenceType}
                  selectedCanonicalRisk={examData.selectedCanonicalRisk}
                  onEquivalenceTypeChange={(equivalenceType) =>
                    setExamData({ ...examData, equivalenceType })
                  }
                  onCanonicalRiskChange={(selectedCanonicalRisk) =>
                    setExamData({ ...examData, selectedCanonicalRisk })
                  }
                  onExistingEquivalenceChange={(existingEquivalence) =>
                    setExamData({ ...examData, existingEquivalence })
                  }
                  onCatalogRiskResolved={(riskIsCatalogForPublish) =>
                    setExamData((oldData) => ({
                      ...oldData,
                      riskIsCatalogForPublish,
                    }))
                  }
                />
              </Box>
            )}
        </Box>

      </Box>
        <Box>
          <SSwitch
            onChange={() => {
              setExamData({
                ...examData,
                isAll: !examData.isAll,
                risk: {} as any,
                riskId: '',
                biologicalMonitoring: null,
                recommendationPurpose: null,
                recommendationRationale: null,
                periodicityJustification: null,
              });
            }}
            checked={examData.isAll}
            label="Aplicar exame a todos os funcionários"
            sx={{ mr: 4 }}
            color="text.secondary"
          />
        </Box>
      </ExamLayoutSection>
      <ExamLayoutSection number="02" title="Público e eventos">
      <SText color="text.primary" fontSize={14} mb={4}>
        Eventos ocupacionais
      </SText>
      <SFlex flexWrap="wrap" gap={2}>
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Admissional"
          checked={examData.isAdmission}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isAdmission');
          }}
        />
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Periódico"
          checked={examData.isPeriodic}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isPeriodic');
          }}
        />
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Mudança"
          checked={examData.isChange}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isChange');
          }}
        />
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Retorno"
          checked={examData.isReturn}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isReturn');
          }}
        />
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Demissional"
          checked={examData.isDismissal}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isDismissal');
          }}
        />
      </SFlex>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 8, mt: 8 }}>
          <Box>      <SText color="text.primary" fontSize={14} mb={4}>
        Sexo
      </SText>
      <SFlex flexWrap="wrap" gap={2}>
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Masculino"
          checked={examData.isMale}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isMale');
          }}
        />
        <SCheckBox
          icon={<RadioButtonUncheckedIcon />}
          checkedIcon={<CheckCircleIcon />}
          indeterminateIcon={<RemoveCircleOutlineIcon />}
          label="Feminino"
          checked={examData.isFemale}
          onChange={(e) => {
            onSelectCheck(e.target?.checked, 'isFemale');
          }}
        />
      </SFlex>

</Box>
          <Box>      <SText color="text.primary" fontSize={14} mb={3}>
        Faixa etária
      </SText>
      <SFlex width="100%" flexWrap="wrap" gap={5}>
        <Box flex={1} minWidth={0}>
          <InputForm
            defaultValue={String(examData.fromAge ?? '')}
            label="De"
            setValue={setValue}
            fullWidth
            labelPosition="center"
            control={control}
            endAdornment="anos"
            name="fromAge"
            size="small"
            mask={intMask.apply}
          />
        </Box>
        <Box flex={1} minWidth={0}>
          <InputForm
            defaultValue={String(examData.toAge ?? '')}
            setValue={setValue}
            fullWidth
            label="Até"
            labelPosition="center"
            control={control}
            endAdornment="anos"
            name="toAge"
            size="small"
            mask={intMask.apply}
          />
        </Box>
      </SFlex>

</Box>
        </Box>
      </ExamLayoutSection>
      <ExamLayoutSection number="03" title="Periodicidade e finalidade">
      <SFlex gap={5} align="flex-start" flexWrap="wrap">
        <Box flex={1} minWidth={0}>
          <AutocompleteForm
            name="validityInMonths"
            control={control}
            filterOptions={(x) => x}
            freeSolo
            getOptionLabel={(option) => String(option)}
            inputProps={{
              labelPosition: 'top',
              placeholder: 'meses...',
              name: 'validityInMonths',
              helpText: 'Obrigatório apenas quando Periódico estiver marcado.',
            }}
            setValue={(v) => setValue('validityInMonths', String(v))}
            defaultValue={String(examData.validityInMonths ?? '')}
            mask={intMask.apply}
            label="Periodicidade adotada pela empresa (meses)"
            options={[3, 6, 9, 12, 18, 24]}
          />
        </Box>
        <Box flex={1} minWidth={0}>
          {/* <AutocompleteForm
            name="lowValidityInMonths"
            control={control}
            filterOptions={(x) => x}
            freeSolo
            getOptionLabel={(option) => String(option)}
            inputProps={{
              labelPosition: 'top',
              placeholder: 'meses...',
              name: 'lowValidityInMonths',
            }}
            setValue={(v) => setValue('lowValidityInMonths', String(v))}
            defaultValue={examData.lowValidityInMonths || ''}
            mask={intMask.apply}
            label="Peridiocidade para comorbidades (meses)"
            sx={{ minWidth: [300] }}
            options={[3, 6, 9, 12, 18, 24]}
          /> */}
          <AutocompleteForm
            name="considerBetweenDays"
            control={control}
            filterOptions={(x) => x}
            freeSolo
            getOptionLabel={(option) => String(option)}
            inputProps={{
              labelPosition: 'top',
              placeholder: 'dias...',
              name: 'considerBetweenDays',
              helpText:
                'Exemplo (considerando valor de 60 dias entre ocupacional): caso seja necessaria realizar o exame periódico, o sistema irá verificar se o exame coplementar está com validade superior a 60 dias, se sim, não será solicitado a realização do exame. No caso da validade ser inferior a 60 dias, um novo exame será solicitado',
            }}
            setValue={(v) => setValue('considerBetweenDays', String(v))}
            defaultValue={String(examData.considerBetweenDays ?? '')}
            mask={intMask.apply}
            label="Considerar (dias entre ocupacional)"
            sx={{ width: '100%' }}
            options={[30, 60, 90, 120, 180, 240, 300]}
          />
        </Box>
      </SFlex>

        <Box mt={8}>
        {!!(examData.examId && examData.riskId && !examData.isAll) && (
          <ExamPeriodicityPanel
            examData={examData}
            loading={loading}
            setExamData={setExamData}
            useStandardPeriodicity={useStandardPeriodicity}
            biologicalPeriodicity={biologicalPeriodicity}
            companyMonths={companyMonths}
          />
        )}

        </Box>
      </ExamLayoutSection>
      <ExamLayoutSection number="04" title="Critérios de risco mínimo">
      <SFlex gap={5} mt={2} width="100%" flexWrap="wrap">
        <Box flex={1} minWidth={0}>
          <SelectForm
            defaultValue={String(examData.minRiskDegree ?? '')}
            label="Qualitativo"
            control={control}
            placeholder="grau de risco..."
            name="minRiskDegree"
            setValue={setValue}
            labelPosition="center"
            size="small"
            options={Object.values(matrixRiskMap)
              .filter((m) => m.level > 0 && m.level < 6)
              .map((value) => ({
                value: value.level,
                content: value.label,
              }))}
          />
        </Box>
        {isExamRiskQuantityApplicable(examData.risk) ? (
          <Box flex={1} minWidth={0}>
            <SelectForm
              fullWidth
              defaultValue={String(examData.minRiskDegreeQuantity ?? '')}
              label="Quantitativo"
              control={control}
              setValue={setValue}
              placeholder="grau de risco..."
              name="minRiskDegreeQuantity"
              labelPosition="center"
              size="small"
              options={Object.values(matrixRiskMap)
                .filter((m) => m.level > 0 && m.level < 6)
                .map((value) => ({
                  value: value.level,
                  content: value.label,
                }))}
            />
          </Box>
        ) : (
          examData.risk?.id && (
            <Box flex={1} maxWidth={280}>
              <SText color="text.primary" fontSize={14} mb={1}>
                Quantitativo
              </SText>
              <SText fontSize={14} color="text.secondary">
                {examData.risk?.quantitativeLimitApplicable === undefined
                  ? 'Elegibilidade quantitativa não carregada. Selecione novamente o fator de risco.'
                  : 'Não aplicável para este fator de risco. Valores existentes serão preservados.'}
              </SText>
            </Box>
          )
        )}
      </SFlex>
      </ExamLayoutSection>
    </Stack>
  );
};
