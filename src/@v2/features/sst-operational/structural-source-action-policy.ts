export type StructuralSourceMode = 'history' | 'review' | 'archived';
export function structuralSourceActionPolicy(
  serviceEnabled: boolean,
  permissions: {
    canReadHistory: boolean;
    canUpdate: boolean;
    canConfigure: boolean;
    canAccessReview?: boolean;
  },
) {
  const reviewScope = permissions.canAccessReview !== false;
  const items: { mode: StructuralSourceMode; label: string }[] = [];
  if (permissions.canReadHistory)
    items.push({ mode: 'history', label: 'Consultar períodos deste cadastro' });
  if (serviceEnabled && reviewScope && permissions.canUpdate)
    items.push({
      mode: 'review',
      label: permissions.canConfigure
        ? 'Revisar dados e participações'
        : 'Revisar encerramento',
    });
  items.push({ mode: 'archived', label: 'Consultar cadastros encerrados' });
  return {
    label:
      serviceEnabled && reviewScope
        ? 'Histórico e revisão do cadastro — eSocial'
        : 'Histórico do cadastro — consulta',
    tooltip:
      serviceEnabled && reviewScope
        ? 'Períodos, participações e cadastros encerrados'
        : 'Consultar períodos e cadastros encerrados, sem alterar os registros',
    consultationOnly: !serviceEnabled || !reviewScope,
    canReview: serviceEnabled && reviewScope && permissions.canUpdate,
    items,
  };
}
