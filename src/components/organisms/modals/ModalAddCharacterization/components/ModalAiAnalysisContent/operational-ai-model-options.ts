import { AI_MODEL_OPTIONS } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormRisksAnalysis/ai-model-options';

export const GENERAL_RISK_ANALYZE_DEFAULT_MODEL = 'gpt-6.1-sol';

/** Available models for the operational analysis configuration. */
export const OPERATIONAL_AI_MODEL_OPTIONS = [
  { label: 'GPT-6.1 Sol (Referência técnica)', value: 'gpt-6.1-sol' },
  ...AI_MODEL_OPTIONS,
];
