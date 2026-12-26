import { annex13DeclarationContext, annex13DeclarationReviewed } from './annex13-declaration';
import { CoalPermanence, isCoalAnnex13Operation } from './coal-permanence';

/** Selecting a criterion explicitly adopts it for the current frequency, never re-adopts an edited scenario. */
export function coalDiagnosticChoice(risk: any, row: any, mode: CoalPermanence['mode'], professional?: Partial<CoalPermanence>) {
  if (!isCoalAnnex13Operation(row.activities, risk) || !['NR15_LITERAL', 'TST', 'PROFESSIONAL'].includes(mode))
    throw new Error('Critério de carvão inválido.');
  if (!annex13DeclarationReviewed(risk, row.activities))
    throw new Error('Revise a atividade e a caracterização técnica em “Revisar avaliação do Anexo 13” antes de adotar o critério.');
  if (!['HP', 'HI', 'O'].includes(row.exposure))
    throw new Error('Caracterize a frequência da exposição antes de adotar o critério.');
  const activities = {
    ...row.activities,
    annex13Declaration: {
      ...row.activities.annex13Declaration,
      coalPermanence: { ...row.activities.annex13Declaration.coalPermanence, ...professional, mode, exposure: row.exposure },
      reviewed: true,
    },
  };
  delete activities.annex13ReviewAudit;
  activities.annex13Declaration.context = annex13DeclarationContext(risk, activities);
  return activities;
}
