import { useId, useState } from 'react';
import { Box, Menu, MenuItem, Tooltip } from '@mui/material';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  CharacterizationHistoryPortal,
  useCharacterizationRecord,
} from 'components/organisms/main/CompanyFlow/CharacterizationRecordContext';
import { useSstAccess } from './access';
import { HistoryView } from './HistoryView';
import { StructuralArchivedButton } from './StructuralArchivedButton';
import { StructuralRevisionDialog } from './StructuralRevisionDialog';
import type { StructuralTarget } from './structural-review-model';

export function StructuralSourceActions(
  props: Parameters<typeof StructuralSourceActionsContent>[0],
) {
  return (
    <StructuralSourceActionsContent
      key={`${props.companyId}:${props.target.table}:${props.target.id}`}
      {...props}
    />
  );
}

function StructuralSourceActionsContent({
  companyId,
  target,
  disabled = false,
  onChanged,
  compact = false,
  navigation = false,
}: {
  compact?: boolean;
  /** Record pages use the navigation outlet; dialogs always stay in their own header. */
  navigation?: boolean;
  companyId: string;
  target: StructuralTarget;
  disabled?: boolean;
  onChanged?: () => void;
}) {
  const textOnly = Boolean(
    useCharacterizationRecord()?.compactPreview && navigation,
  );
  const access = useSstAccess();
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<'history' | 'review' | 'archived' | null>(
    null,
  );
  if (!access.canReadStructure(target.table) || !companyId || !target.id)
    return null;
  const select = (value: typeof mode) => {
    setAnchor(null);
    setMode(value);
  };
  const trigger = (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        minWidth: 0,
        maxWidth: '100%',
        py: navigation ? 0 : 1,
      }}
    >
      <Tooltip
        title={
          disabled
            ? 'Salve ou desfaça as alterações antes de revisar os períodos deste cadastro.'
            : 'Períodos, participações e cadastros encerrados'
        }
      >
        <span style={{ maxWidth: '100%' }}>
          <SActionButton
            type="button"
            appearance="glass"
            size={compact ? 'small' : 'medium'}
            disabled={disabled}
            startIcon={<HistoryOutlinedIcon />}
            endIcon={textOnly ? undefined : <KeyboardArrowDownRoundedIcon />}
            aria-haspopup="menu"
            aria-controls={anchor ? id : undefined}
            aria-expanded={!!anchor}
            onClick={(event) => {
              event.stopPropagation();
              setAnchor(event.currentTarget);
            }}
            sx={{
              maxWidth: '100%',
              borderRadius: '999px',
              fontSize: 11,
              minHeight: 32,
              textAlign: 'left',
              ...(textOnly && {
                '&&, &&:hover, &&:active': {
                  border: 0,
                  background: 'transparent',
                  boxShadow: 'none',
                  backdropFilter: 'none',
                  color: 'text.primary',
                },
                px: 0,
              }),
            }}
          >
            Histórico e revisão do cadastro — eSocial
          </SActionButton>
        </span>
      </Tooltip>
    </Box>
  );
  return (
    <>
      {navigation ? (
        <CharacterizationHistoryPortal>{trigger}</CharacterizationHistoryPortal>
      ) : (
        trigger
      )}
      <Menu
        PaperProps={{
          sx: {
            borderRadius: '16px',
            maxWidth: 'calc(100vw - 24px)',
            '& .MuiMenuItem-root': { whiteSpace: 'normal', fontSize: 12 },
          },
        }}
        id={id}
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {access.canRead && (
          <MenuItem disabled={disabled} onClick={() => select('history')}>
            Consultar períodos deste cadastro
          </MenuItem>
        )}
        {access.canUpdateStructure(target.table) && (
          <MenuItem disabled={disabled} onClick={() => select('review')}>
            {access.canConfigure
              ? 'Revisar dados e participações'
              : 'Revisar encerramento'}
          </MenuItem>
        )}
        <MenuItem disabled={disabled} onClick={() => select('archived')}>
          Consultar cadastros encerrados
        </MenuItem>
      </Menu>
      {mode === 'history' && (
        <HistoryView
          companyId={companyId}
          table={target.table}
          id={target.id}
          onClose={() => setMode(null)}
        />
      )}
      {mode === 'review' && (
        <StructuralRevisionDialog
          companyId={companyId}
          target={target}
          action={access.canConfigure ? 'METADATA' : 'ARCHIVE'}
          onClose={() => setMode(null)}
          onApplied={() => {
            setMode(null);
            onChanged?.();
          }}
        />
      )}
      {mode === 'archived' && (
        <StructuralArchivedButton
          companyId={companyId}
          table={target.table}
          compact={compact}
          open
          onClose={() => setMode(null)}
          hideTrigger
        />
      )}
    </>
  );
}
