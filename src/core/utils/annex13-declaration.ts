import { coalPermanenceShapeError, isCoalTstOccasionalNegative } from './coal-permanence';
/** Scenario-specific professional declaration. Product identity is optional, never inferred. */
export type Annex13Declaration = {
  version: 1;
  statement: string;
  reviewed: boolean;
  context?: string;
  productId?: string;
  productWaived?: boolean;
  coalPermanence?: import('./coal-permanence').CoalPermanence;
  zeroExposureEvidence?: import('./zero-exposure-hold').ZeroExposureEvidence;
};
export function annex13DeclarationError(value: any): string | undefined {
  const d = value?.annex13Declaration;
  if (d === undefined) return;
  if (
    !d ||
    d.version !== 1 ||
    (d.productWaived !== undefined && typeof d.productWaived !== 'boolean') ||
    (d.productWaived === true && !!d.productId) ||
    typeof d.statement !== 'string' ||
    d.statement.length > 8000 ||
    typeof d.reviewed !== 'boolean' ||
    (d.context !== undefined &&
      (typeof d.context !== 'string' || d.context.length > 100000)) ||
    (d.productId !== undefined &&
      (typeof d.productId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(d.productId)))
  )
    return 'Caracterização técnica do Anexo 13 inválida.';
  const coalError = coalPermanenceShapeError(d.coalPermanence);
  if (coalError) return coalError;
  if (d.reviewed && ((!d.statement.trim() && !isCoalTstOccasionalNegative(value, d.coalPermanence?.exposure)) || !d.context))
    return 'Descreva e revise a caracterização técnica antes de concluir.';
}
const canonical = (x: any): any =>
  Array.isArray(x)
    ? x.map(canonical)
    : x && typeof x === 'object'
      ? Object.fromEntries(
          Object.keys(x)
            .sort()
            .map((k) => [k, canonical(x[k])]),
        )
      : x;
export function annex13DeclarationContext(risk: any, value: any) {
  return JSON.stringify(
    canonical({
      riskId: risk.id,
      name: risk.name,
      cas: risk.cas,
      review: risk.json?.nr15ChemicalReview,
      catalogue: risk.activities,
      realActivity: value.realActivity || '',
      activities: value.activities || [],
      statement: value.annex13Declaration?.statement || '',
      productId: value.annex13Declaration?.productId || null,
      ...(value.annex13Declaration?.productWaived === true && { productWaived: true }),
      ...(value.annex13Declaration?.coalPermanence && { coalPermanence: value.annex13Declaration.coalPermanence }),
      ...(value.annex13Declaration?.zeroExposureEvidence && { zeroExposureEvidence: value.annex13Declaration.zeroExposureEvidence }),
    }),
  );
}
/** Bibliographic notes are explanatory; identity, eligibility, degrees and the activity catalogue remain review-bound. */
function sameTechnicalDeclarationContext(saved: string | undefined, current: string) {
  if (saved === current) return true;
  if (!saved) return false;
  try {
    const normalize = (context: string) => {
      const value = JSON.parse(context);
      if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
      if (value.review && typeof value.review === 'object' && !Array.isArray(value.review)) {
        delete value.review.condition;
        delete value.review.sources;
      }
      return canonical(value);
    };
    const a = normalize(saved), b = normalize(current);
    return a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}
export function annex13DeclarationReviewed(risk: any, value: any) {
  return (
    validDeclaredSelection(risk, value) &&
    !annex13DeclarationError(value) &&
    value?.annex13Declaration?.reviewed === true &&
    sameTechnicalDeclarationContext(value.annex13Declaration.context, annex13DeclarationContext(risk, value))
  );
}

function validDeclaredSelection(risk: any, value: any) {
  if (
    typeof value?.realActivity !== 'string' ||
    !value.realActivity.trim() ||
    !Array.isArray(value.activities) ||
    !Array.isArray(risk.activities)
  )
    return false;
  const selected = (value.activities || []).filter(
    (a: any) => a?.activityType === 'INSALUBRIDADE',
  );
  return (
    selected.length > 0 &&
    selected.every((s: any) =>
      (risk.activities || []).some(
        (a: any) =>
          a?.activityType === s.activityType &&
          (['MIN', 'MED', 'MAX'].includes(a.grauInsalubridade) ||
            (risk.type === 'QUI' &&
              risk.json?.nr15ChemicalReview?.annex === '13' &&
              risk.json?.nr15ChemicalReview?.status === 'ZERO_EXPOSURE' &&
              !a.grauInsalubridade && !s.grauInsalubridade)) &&
          (!s.grauInsalubridade ||
            s.grauInsalubridade === a.grauInsalubridade) &&
          (a.description === s.description ||
            (a.normativeCode && a.normativeCode === s.normativeCode)) &&
          (a.subActivities?.length
            ? a.subActivities.some(
                (sub: any) => sub?.description === s.subActivity,
              )
            : !s.subActivity),
      ),
    )
  );
}
