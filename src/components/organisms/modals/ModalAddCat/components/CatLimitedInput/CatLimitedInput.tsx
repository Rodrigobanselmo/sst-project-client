import { useFormState, useWatch } from 'react-hook-form';
import { InputForm } from 'components/molecules/form/input';
import { InputFormProps } from 'components/molecules/form/input/types';
import { CAT_TEXT_LIMITS, CatLimitedField } from './limits';

export function CatLimitedInput({
  name,
  helperText,
  ...props
}: Omit<InputFormProps, 'name'> & { name: CatLimitedField }) {
  const value = useWatch({
    control: props.control,
    name,
    defaultValue: props.defaultValue || '',
  });
  const { errors } = useFormState({ control: props.control, name });
  const maxLength = CAT_TEXT_LIMITS[name];
  const message = errors[name]?.message as string | undefined;
  return (
    <InputForm
      {...props}
      name={name}
      inputProps={{ ...props.inputProps, maxLength }}
      helperText={
        message || (
          <>
            {helperText}
            {helperText && ' · '}
            {String(value ?? '').length}/{maxLength}{' '}
            {name === 'durTrat' ? 'dígitos' : 'caracteres'}
          </>
        )
      }
    />
  );
}
