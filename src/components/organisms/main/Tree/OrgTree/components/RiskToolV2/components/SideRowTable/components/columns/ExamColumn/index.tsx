import { neutralRiskTagSx } from '../../../../risk-tool-neutral-tag.styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import AddIcon from '@mui/icons-material/Add';
import SText from 'components/atoms/SText';
import React, { FC } from 'react';

import { Box } from '@mui/material';
import { STagButton } from 'components/atoms/STagButton';
import { ExamSelect } from 'components/organisms/tagSelects/ExamSelect';
import { ExamIncompatibilityAlert } from 'components/organisms/tagSelects/ExamSelect/ExamIncompatibilityAlert';

import { IExam } from 'core/interfaces/api/IExam';

import { SelectedTableItem } from '../../SelectedTableItem';
import { EpiColumnProps } from './types';
import SFlex from 'components/atoms/SFlex';

export const ExamColumn: FC<{ children?: any } & EpiColumnProps> = ({
  handleSelect,
  data,
  handleRemove,
  handleEdit,
  risk,
  hideStandard,
  readOnly = false,
}) => {
  const onAddExamsStandard = () => {
    handleSelect({ standardExams: !data?.standardExams }, {} as any);
  };

  const examRisk = data?.riskFactor?.examToRisk;
  const isExamToRiskInside = !!examRisk?.length;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
        <ExamSelect
          asyncLoad
          disabled={readOnly || !risk?.id}
          riskType={risk?.type}
          risk={risk ?? undefined}
          text={'adicionar'}
          renderButton={({ onClick }) => (
            <Box onClick={onClick} sx={{ display: 'inline-flex' }}>
              <SActionButton
                appearance="command"
                startIcon={<AddIcon />}
                disabled={readOnly || !risk?.id}
              >
                Adicionar exame
              </SActionButton>
            </Box>
          )}
          tooltipTitle=""
          multiple={false}
          handleSelect={(options: IExam) => {
            if (options.id)
              handleSelect(
                {
                  exams: [{ ...options?.examsRiskData, examId: options.id }],
                },
                options,
              );
          }}
        />
      </Box>

      {!data?.exams?.length && (
        <SText color="text.secondary" fontSize={14} sx={{ mt: 4 }}>
          Nenhum exame vinculado a este risco.
        </SText>
      )}
      {data?.exams
        ?.filter((exam) => !!exam && typeof exam.id === 'string' && !!exam.id)
        ?.map((exam) => {
          if (exam.examsRiskData?.isStandard) return null;

          return (
            <Box key={exam.id}>
              <SelectedTableItem
                // isExpired={isExpired}
                handleEdit={readOnly ? undefined : () => handleEdit(exam)}
                name={`${exam.name || 'Exame'}`}
                tooltip={`${exam.name || 'Exame'}`}
                handleRemove={
                  readOnly
                    ? undefined
                    : () => {
                        handleRemove({
                          exams: [exam.examsRiskData || exam],
                        });
                      }
                }
              />
              <ExamIncompatibilityAlert
                exam={exam}
                riskType={risk?.type}
                sx={{ mt: 1, mb: 2 }}
              />
            </Box>
          );
        })}

      {!hideStandard && !!data && isExamToRiskInside && (
        <Box mt={4}>
          {data?.exams
            ?.filter(
              (exam) => !!exam && typeof exam.id === 'string' && !!exam.id,
            )
            ?.map((exam) => {
              if (!exam.examsRiskData?.isStandard) return null;

              return (
                <SelectedTableItem
                  key={exam.id + 'standard'}
                  name={exam.name || 'Exame'}
                  tooltip={exam.name || 'Exame'}
                />
              );
            })}
          <STagButton
            disabled={readOnly}
            onClick={onAddExamsStandard}
            textProps={{
              sx: {
                color: 'text.main',
              },
            }}
            text={
              data?.standardExams
                ? 'Padrão Ativo'
                : data?.standardExams === undefined
                  ? 'Nenhum'
                  : 'Padrão Inativo'
            }
            mt={4}
            sx={neutralRiskTagSx}
          />
        </Box>
      )}
    </Box>
  );
};
