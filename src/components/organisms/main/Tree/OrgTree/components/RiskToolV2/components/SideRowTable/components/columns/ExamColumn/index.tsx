import { RiskColumnAddButton } from '../RiskColumnAddButton';
import React, { FC } from 'react';

import { Box } from '@mui/material';
import { red, green } from '@mui/material/colors';
import { alpha, useTheme } from '@mui/material/styles';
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
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const standardColor = data?.standardExams
    ? isDark
      ? theme.palette.success.light
      : theme.palette.success.dark
    : data?.standardExams === undefined
      ? undefined
      : theme.palette.error.main;
  const standardBackground =
    data?.standardExams === undefined
      ? undefined
      : isDark
        ? alpha(
            data.standardExams
              ? theme.palette.success.main
              : theme.palette.error.main,
            0.12,
          )
        : data.standardExams
          ? green[50]
          : red[50];

  const onAddExamsStandard = () => {
    handleSelect({ standardExams: !data?.standardExams }, {} as any);
  };

  const examRisk = data?.riskFactor?.examToRisk;
  const isExamToRiskInside = !!examRisk?.length;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <ExamSelect
          asyncLoad
          disabled={!risk?.id}
          riskType={risk?.type}
          risk={risk ?? undefined}
          text={'adicionar'}
          renderButton={({ onClick }) => (
            <RiskColumnAddButton
              onClick={onClick}
              disabled={!risk?.id}
              label="Adicionar exame"
            />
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

      {data?.exams
        ?.filter((exam) => !!exam && typeof exam.id === 'string' && !!exam.id)
        ?.map((exam) => {
          if (exam.examsRiskData?.isStandard) return null;

          return (
            <Box key={exam.id}>
              <SelectedTableItem
                // isExpired={isExpired}
                handleEdit={() => handleEdit(exam)}
                name={`${exam.name || 'Exame'}`}
                tooltip={`${exam.name || 'Exame'}`}
                handleRemove={() => {
                  handleRemove({
                    exams: [exam.examsRiskData || exam],
                  });
                }}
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
        <Box
          sx={{
            border: '1px solid',
            backgroundColor: isDark ? 'background.paper' : 'gray.100',
            borderColor: isDark ? 'divider' : 'gray.300',
            px: 3,
            py: 3,
            borderRadius: 1,
          }}
          mt={4}
        >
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
            onClick={onAddExamsStandard}
            textProps={{
              sx: {
                color: standardColor,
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
            sx={{
              borderColor: standardColor,
              color: standardColor,
              backgroundColor: standardBackground,
            }}
          />
        </Box>
      )}
    </Box>
  );
};
