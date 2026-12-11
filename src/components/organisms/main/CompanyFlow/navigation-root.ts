/** Use the same trail as the Central de navegação catalogue, never the leaf. */
export function resolveNavigationRoot(destination?: {
  section: string;
  trail: readonly string[];
}) {
  if (!destination) return undefined;
  // The company section groups independent modules; each module is a root.
  return destination.section === 'companyManagement'
    ? (destination.trail[1] ?? destination.trail[0])
    : destination.trail[0];
}
