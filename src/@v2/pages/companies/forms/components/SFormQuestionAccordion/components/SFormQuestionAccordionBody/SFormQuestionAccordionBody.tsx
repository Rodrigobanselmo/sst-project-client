import { Divider } from '@mui/material';
import { SIconDelete } from '@v2/assets/icons';
import { SIconCopy } from '@v2/assets/icons/SIconCopy/SIconCopy';
import { SDivider } from '@v2/components/atoms/SDivider/SDivider';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SIconButton } from '@v2/components/atoms/SIconButton/SIconButton';
import { SEditorForm } from '@v2/components/forms/controlled/SEditorForm/SEditorForm';
import { SSwitchForm } from '@v2/components/forms/controlled/SSwitchForm/SSwitchForm';
import { QuestionTypeFormContent } from './components/QuestionTypeFormContent/QuestionTypeFormContent';
import { FormRiskSelect } from './components/FormRiskSelect';
import { useFormContext, useWatch } from 'react-hook-form';
import { IFormModelForms } from '@v2/pages/companies/forms/pages/model/schemas/form-model.schema';
import { FormQuestionTypeEnum } from '@v2/models/form/enums/form-question-type.enum';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';

export interface FormQuestionOption {
  value: string;
  label: string;
  icon: React.ReactNode;
}

interface SFormQuestionAccordionProps {
  sectionIndex: number;
  questionIndex: number;
  onCopy?: () => void;
  onDelete?: () => void;
  disableRequiredSwitch?: boolean;
  disableQuestionDuplication?: boolean;
  structureFrozen?: boolean;
  companyId: string;
}

export const SFormQuestionAccordionBody = ({
  sectionIndex,
  questionIndex,
  onCopy,
  onDelete,
  disableRequiredSwitch: disableRequiredSwitchFromProps = false,
  disableQuestionDuplication: disableQuestionDuplicationFromProps = false,
  structureFrozen = false,
  companyId,
}: SFormQuestionAccordionProps) => {
  const { control } = useFormContext<IFormModelForms>();
  const formType = useWatch({
    control,
    name: 'type.value',
  });

  const type = useWatch({
    control,
    name: `sections.${sectionIndex}.items.${questionIndex}.type.value`,
  });

  const disabledEdition = useWatch({
    control,
    name: `sections.${sectionIndex}.items.${questionIndex}.disabledEdition`,
  });

  const disableDuplication = useWatch({
    control,
    name: `sections.${sectionIndex}.items.${questionIndex}.disableDuplication`,
  });

  const normalOptionInput =
    type === FormQuestionTypeEnum.CHECKBOX ||
    type === FormQuestionTypeEnum.SELECT ||
    type === FormQuestionTypeEnum.RADIO;

  const acceptRiskFromFormType = formType === FormTypeEnum.PSYCHOSOCIAL;
  const disableDelete = disabledEdition || !onDelete || structureFrozen;
  const disableRequiredSwitch =
    disabledEdition || disableRequiredSwitchFromProps || structureFrozen;
  const disableQuestionDuplication =
    disableDuplication ||
    !onCopy ||
    disableQuestionDuplicationFromProps ||
    structureFrozen;

  return (
    <SFlex mt={8} flexDirection="column" gap={10}>
      <SEditorForm
        placeholder="Pergunta"
        name={`sections.${sectionIndex}.items.${questionIndex}.content`}
        readOnly={structureFrozen}
        editorContainerProps={{
          sx: {},
        }}
      />

      {normalOptionInput && acceptRiskFromFormType && (
        <FormRiskSelect
          name={`sections.${sectionIndex}.items.${questionIndex}.risks`}
          companyId={companyId}
          disabled={structureFrozen}
        />
      )}
      <QuestionTypeFormContent
        sectionIndex={sectionIndex}
        questionIndex={questionIndex}
        disableQuestionValue={!normalOptionInput}
        structureFrozen={structureFrozen}
      />

      <Divider sx={{ mt: 4, mb: 0 }} />
      <SFlex alignItems="center" justifyContent="flex-end" gap={2}>
        <SIconButton onClick={onCopy} disabled={disableQuestionDuplication}>
          <SIconCopy color="grey.600" fontSize={20} />
        </SIconButton>
        <SIconButton onClick={onDelete} disabled={disableDelete}>
          <SIconDelete color="grey.600" fontSize={22} />
        </SIconButton>
        <SDivider orientation="vertical" sx={{ mx: 4, ml: 2, height: 28 }} />

        <SSwitchForm
          name={`sections.${sectionIndex}.items.${questionIndex}.required`}
          label="Obrigatória"
          color={disableRequiredSwitch ? 'text.secondary' : 'text.primary'}
          fontSize="14px"
          disabled={disableRequiredSwitch}
        />
      </SFlex>
    </SFlex>
  );
};
