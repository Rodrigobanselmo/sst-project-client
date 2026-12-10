import type { IGho } from 'core/interfaces/api/IGho';
import { stringNormalize } from 'core/utils/strings/stringNormalize';
import {
  getRiskToolByRiskGhoName,
  isGhoInRiskToolByRiskView,
  isGhoInSelectedWorkspace,
} from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/components/RiskToolViews/RiskToolByRiskView/build-risk-tool-by-risk-rows.util';

/** Catalogue selection must include elements that have no risk link yet. */
export function selectableRiskOrigins(
  ghos: IGho[],
  target: string | null,
  workspaceId: string,
  search = '',
) {
  return ghos
    .filter(
      (g) =>
        g.status === 'ACTIVE' &&
        !!target &&
        isGhoInRiskToolByRiskView(g, target) &&
        isGhoInSelectedWorkspace(g, workspaceId),
    )
    .map((g) => ({ ...g, name: getRiskToolByRiskGhoName(g) }))
    .filter((g) => stringNormalize(g.name).includes(stringNormalize(search)))
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR', {
        sensitivity: 'base',
        numeric: true,
      }),
    );
}
