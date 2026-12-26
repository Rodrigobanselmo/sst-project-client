/** Current location is independent of completion, optionality and pending work. */
export const wizardCurrentStepSx = {
  '&&[aria-current="step"]': {
    '& .MuiStepLabel-label, & [data-step-label]': {
      color: 'text.primary',
      fontWeight: 700,
      textDecorationLine: 'underline',
      textDecorationColor: 'primary.main',
      textDecorationThickness: '2px',
      textUnderlineOffset: '5px',
    },
    '& .MuiStepLabel-iconContainer > :first-child, & [data-step-marker]': {
      outline: '2px solid',
      outlineColor: 'primary.main',
      outlineOffset: '3px',
      borderRadius: '50%',
    },
  },
} as const;
