import { OccupationalRiskLevelTranslation } from '@v2/models/security/translations/ocupational-risk-level.translation';
import {
  AcceptedSystemRiskMatrixPresentation,
  resolveSystemOccupationalChipColors,
} from '@v2/services/security/risk-matrix/presentation/system-risk-matrix-presentation.util';
import {
  hasCustomMatrixSnapshot,
  resolveDisplayedOccupationalChipColorsFromHex,
  resolvePinnedCustomClassificationColor,
} from 'core/utils/helpers/matriz';
import { OccupationalRiskTagProps } from '../components/OccupationalRiskTag/OccupationalRiskTag.types';

// A etiqueta e o arco devem respeitar a mesma apresentação SYSTEM ou CUSTOM fixada.
export function resolveActionPlanRiskAppearance(
  props: OccupationalRiskTagProps,
  presentation: AcceptedSystemRiskMatrixPresentation | null,
) {
  if (hasCustomMatrixSnapshot(props)) {
    const colors = resolveDisplayedOccupationalChipColorsFromHex(
      resolvePinnedCustomClassificationColor({
        ...props,
        liveColor: props.classificationPresentationColor,
        snapshotColor: props.resolvedColor,
      }),
    ) ?? { bgcolor: 'grey.200', color: 'text.secondary' };
    return {
      ...colors,
      label: props.resolvedLabel?.trim() ? props.resolvedLabel : '--',
      borderColor: colors.bgcolor,
    };
  }
  const colors = resolveSystemOccupationalChipColors(
    props.level,
    presentation,
    'action-plan-tag',
  );
  return {
    ...colors,
    label: OccupationalRiskLevelTranslation[props.level],
    borderColor: props.level === 0 ? 'grey.300' : colors.bgcolor,
  };
}
