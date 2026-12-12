import {
  parsePhysicochemicalProperties,
  PhysicochemicalProperties,
} from 'core/utils/physicochemical-properties';
import {
  parseLimitSpecifications,
  LimitSpecifications,
} from 'core/utils/limit-specifications';
import * as Yup from 'yup';

const SEVERITY_REQUIRED_MESSAGE =
  'Defina a severidade do fator de risco antes de salvar.';

/** Severidade é obrigatória para todos os tipos no formulário de RiskFactor (1–5). */
export const riskSchema = {
  physicochemicalProperties: Yup.mixed().test(
    'physical-properties',
    'Dados físico-químicos inválidos.',
    (value) =>
      value === undefined || Boolean(parsePhysicochemicalProperties(value)),
  ),
  name: Yup.string().required('Campo obrigatório'),
  type: Yup.string().required('Campo obrigatório'),
  severity: Yup.number()
    .transform((value, originalValue) => {
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return undefined;
      }
      const parsed = Number(originalValue);
      return Number.isFinite(parsed) ? parsed : undefined;
    })
    .typeError(SEVERITY_REQUIRED_MESSAGE)
    .required(SEVERITY_REQUIRED_MESSAGE)
    .oneOf([1, 2, 3, 4, 5], SEVERITY_REQUIRED_MESSAGE),
  risk: Yup.string(),
  symptoms: Yup.string(),
  affectedRegion: Yup.string(),
  absorptionRoutes: Yup.string(),
  limitSpecifications: Yup.mixed().test(
    'limit-specifications',
    'Preencha valor, unidade e fração dos limites específicos.',
    (value) =>
      value === undefined || Boolean(parseLimitSpecifications(value, true)),
  ),
};

export type IRiskSchema = Record<
  Exclude<
    keyof typeof riskSchema,
    'limitSpecifications' | 'physicochemicalProperties'
  >,
  string
> & {
  physicochemicalProperties?: PhysicochemicalProperties;
  limitSpecifications?: LimitSpecifications;
  subType?: { id: string | ''; name: string };
};
