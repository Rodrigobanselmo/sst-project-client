import {
  CharacterizationHistoryOutlet,
  useCharacterizationRecord,
  useLocalRecordActions,
} from './CharacterizationRecordContext';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import ExitToAppOutlined from '@mui/icons-material/ExitToAppOutlined';
import CloseRounded from '@mui/icons-material/CloseRounded';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import {
  SActionButton,
  SActionButtonProps,
} from '@v2/components/atoms/SActionButton/SActionButton';
import { Tooltip } from '@mui/material';
import {
  createContext,
  ReactNode,
  useContext,
  useState,
  useEffect,
} from 'react';
import { useWizard } from 'react-use-wizard';
import { createPortal } from 'react-dom';
import { Box } from '@mui/material';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';

const RiskEditorActionsContext = createContext<{
  auxiliaryTarget: HTMLDivElement | null;
  setAuxiliaryTarget: (target: HTMLDivElement | null) => void;
  compactActive: boolean;
  setCompactActive: (active: boolean) => void;
  target: HTMLDivElement | null;
  setTarget: (target: HTMLDivElement | null) => void;
} | null>(null);

/** Keep native submit actions inside the editor form, beside the active risk tools. */
export function RiskEditorActionsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [auxiliaryTarget, setAuxiliaryTarget] = useState<HTMLDivElement | null>(
    null,
  );
  const [compactActive, setCompactActive] = useState(false);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return (
    <RiskEditorActionsContext.Provider
      value={{
        target,
        setTarget,
        compactActive,
        setCompactActive,
        auxiliaryTarget,
        setAuxiliaryTarget,
      }}
    >
      {children}
    </RiskEditorActionsContext.Provider>
  );
}

export function RiskEditorPageActions({ children }: { children: ReactNode }) {
  const context = useContext(RiskEditorActionsContext);
  const horizontalPreview = useLocalRecordActions();
  return context?.target ? (
    createPortal(
      <>
        {horizontalPreview && <CharacterizationHistoryOutlet actions />}
        {children}
      </>,
      context.target,
    )
  ) : (
    <SToolbarBar
      sx={{
        width: '100%',
        mt: 4,
        mb: 4,
      }}
    >
      <Box
        ref={context?.setAuxiliaryTarget}
        sx={{ flex: '1 1 auto', minWidth: 0 }}
      />
      {horizontalPreview && <CharacterizationHistoryOutlet actions />}
      {children}
    </SToolbarBar>
  );
}

export function RiskEditorActionsOutlet() {
  const { setTarget: registerTarget } =
    useContext(RiskEditorActionsContext) ?? {};
  const horizontalPreview = useLocalRecordActions();
  if (!registerTarget) return null;
  return (
    <Box
      ref={registerTarget}
      sx={{
        ml: 'auto',
        minWidth: 0,
        maxWidth: '100%',
        position: 'relative',
        '&:not(:empty)': { pl: { xs: 0, sm: 4 } },
        '&:not(:empty)::before': {
          content: '""',
          display: { xs: 'none', sm: 'block' },
          position: 'absolute',
          left: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: '1px',
          height: 24,
          bgcolor: 'text.secondary',
        },
        ...(horizontalPreview && {
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          '& > *': { gap: '8px' },
          flexWrap: 'nowrap',
        }),
      }}
    />
  );
}

export function RiskEditorRecordAction({
  command,
  pendingChanges = false,
  showLabel = false,
  children,
  ...props
}: SActionButtonProps & {
  command: 'save' | 'exit' | 'cancel' | 'delete';
  pendingChanges?: boolean;
  showLabel?: boolean;
}) {
  const context = useContext(RiskEditorActionsContext);
  const record = useCharacterizationRecord();
  const localActions = useLocalRecordActions();
  const labeledGsePreview = localActions && record?.kind === 'gse';
  if (showLabel || labeledGsePreview) {
    const Icon = {
      save: SaveOutlined,
      exit: ExitToAppOutlined,
      cancel: CloseRounded,
      delete: DeleteOutline,
    }[command];
    const explanation = {
      save: pendingChanges
        ? 'Salvar as alterações e continuar neste GSE.'
        : 'Nenhuma alteração pendente para salvar.',
      exit: pendingChanges
        ? 'Salvar as alterações e voltar à lista de GSEs.'
        : 'Nenhuma alteração pendente para salvar e sair.',
      cancel:
        'Fechar o GSE. Se houver alterações não salvas, será solicitada confirmação.',
      delete: 'Excluir este GSE. A exclusão exige confirmação.',
    }[command];
    const button = (
      <SActionButton
        {...props}
        {...(labeledGsePreview && {
          appearance: 'command' as const,
          disabled:
            props.disabled ||
            ((command === 'save' || command === 'exit') && !pendingChanges),
          style: {
            ...props.style,
            order: { delete: 0, save: 1, exit: 2, cancel: 3 }[command],
          },
        })}
        startIcon={<Icon sx={{ fontSize: 20 }} />}
        sx={[
          ...(Array.isArray(props.sx) ? props.sx : props.sx ? [props.sx] : []),
          ...(pendingChanges && (command === 'save' || command === 'exit')
            ? [
                {
                  '&&, &&:hover, &&:active': {
                    color: 'error.main',
                    ...(labeledGsePreview && {
                      backgroundColor: 'transparent',
                      backgroundImage: 'none',
                      borderColor: 'transparent',
                      boxShadow: 'none',
                    }),
                  },
                },
              ]
            : []),
        ]}
      >
        {labeledGsePreview && command === 'cancel' ? 'Fechar' : children}
      </SActionButton>
    );
    return labeledGsePreview ? (
      <Tooltip title={explanation}>
        <span
          style={{
            display: 'inline-flex',
            order: { delete: 0, save: 1, exit: 2, cancel: 3 }[command],
          }}
        >
          {button}
        </span>
      </Tooltip>
    ) : (
      button
    );
  }
  if (!context || (!context.target && !context.compactActive))
    return <SActionButton {...props}>{children}</SActionButton>;
  if (command === 'exit') return null;
  const Icon = {
    save: SaveOutlined,
    exit: ExitToAppOutlined,
    cancel: CloseRounded,
    delete: DeleteOutline,
  }[command];
  const label =
    command === 'cancel'
      ? 'Fechar'
      : typeof children === 'string'
        ? children
        : 'Salvar';
  return (
    <Tooltip title={label}>
      <span
        style={{
          display: 'inline-flex',
          order: { delete: 0, save: 1, exit: 2, cancel: 3 }[command],
        }}
      >
        <SActionButton
          {...props}
          appearance={command === 'delete' ? 'command' : 'brand-icon'}
          aria-label={label}
          style={{ ...props.style, width: 36, minWidth: 36, height: 36 }}
          sx={{
            p: 0,
            borderRadius: '50%',
            ...(command === 'save' &&
              pendingChanges && {
                '&&, &&:hover, &&:active': { color: 'error.main' },
              }),
          }}
        >
          <Icon sx={{ fontSize: 20 }} />
        </SActionButton>
      </span>
    </Tooltip>
  );
}

/** Apply icon actions only to the explicitly selected editor tabs. */
export function RiskEditorTabActionsScope({
  steps,
}: {
  steps: readonly number[];
}) {
  const { activeStep } = useWizard();
  const context = useContext(RiskEditorActionsContext);
  const setCompactActive = context?.setCompactActive;
  const compact = steps.includes(activeStep);
  useEffect(() => {
    setCompactActive?.(compact);
    return () => setCompactActive?.(false);
  }, [compact, setCompactActive]);
  return null;
}

export function RiskEditorAuxiliaryAction({
  children,
}: {
  children: ReactNode;
}) {
  const context = useContext(RiskEditorActionsContext);
  return context?.auxiliaryTarget ? (
    createPortal(children, context.auxiliaryTarget)
  ) : (
    <>{children}</>
  );
}
