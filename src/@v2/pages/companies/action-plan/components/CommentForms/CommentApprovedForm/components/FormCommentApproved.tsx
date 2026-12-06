import { SFormSection } from '@v2/components/forms/components/SFormSection/SFormSection';
import { SInputMultilineForm } from '@v2/components/forms/controlled/SInputMultilineForm/SInputMultilineForm';

export const FormCommentApproved = () => {
  return (
    <SFormSection>
      <SInputMultilineForm
        label="Observações"
        labelShrink="Observações"
        placeholder="Observações"
        name="text"
        fullWidth
      />
    </SFormSection>
  );
};
