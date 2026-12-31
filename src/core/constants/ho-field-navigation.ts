export const HO_FIELD_GROUPS = [
  { id: 'fisicos', label: 'Agentes físicos' },
  { id: 'quimicos', label: 'Agentes químicos' },
] as const;

export const HO_FIELD_PHYSICAL_AGENTS = [
  { id: 'ruido', label: 'Ruído' },
  { id: 'calor', label: 'Calor' },
  { id: 'vibracoes', label: 'Vibrações' },
] as const;

export function readHoFieldPath(value: string | string[] | undefined) {
  const parts = Array.isArray(value) ? value : value ? [value] : [];
  const group = HO_FIELD_GROUPS.find((item) => item.id === parts[0]);
  const agent =
    group?.id === 'fisicos'
      ? HO_FIELD_PHYSICAL_AGENTS.find((item) => item.id === parts[1])
      : undefined;
  return { group, agent };
}
