import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import { ActionPlanBrowseViewEnum } from '@v2/models/security/enums/action-plan-browse-view.enum';

export function ActionPlanViewToggle({
  value,
  onChange,
}: {
  value: ActionPlanBrowseViewEnum;
  onChange: (view: ActionPlanBrowseViewEnum) => void;
}) {
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={value}
      onChange={(_, next: ActionPlanBrowseViewEnum | null) => {
        if (!next) return;
        onChange(next);
      }}
      aria-label="Visualização do plano de ação"
      sx={{
        flexShrink: 0,
        borderRadius: '999px',
        border: '1px solid',
        borderColor: 'divider',
        p: 1,
        gap: 1,
        '& .MuiToggleButtonGroup-grouped': {
          border: '1px solid transparent',
          borderRadius: '999px !important',
          margin: 0,
          minHeight: 30,
          px: 7,
          py: 2,
          textTransform: 'none',
          color: 'text.secondary',
          '&.Mui-selected': {
            color: 'text.primary',
            backgroundColor: 'action.selected',
            borderColor: 'primary.main',
            '&:hover': { backgroundColor: 'action.selected' },
          },
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover',
          },
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -2,
          },
        },
      }}
    >
      <ToggleButton value={ActionPlanBrowseViewEnum.LINKS}>
        Vínculos
      </ToggleButton>
      <ToggleButton value={ActionPlanBrowseViewEnum.GROUPED}>
        Ações
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
