import { contextualExamEntries } from './risk-exams.util';
export { examOccurrenceKey, hasSpecificExams } from './risk-exams.util';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { ModalEnum } from 'core/enums/modal.enums';
import CloseIcon from '@mui/icons-material/Close';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
} from '@mui/material';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import SIconButton from 'components/atoms/SIconButton';
import STooltip from 'components/atoms/STooltip';

type Entry = {
  fallback?: boolean;
  revision?: unknown;
  key: string;
  label: string;
  specific: boolean;
  content: () => React.ReactNode;
};
const Context = createContext<{
  entries: Entry[];
  register: (token: string, entry: Entry) => () => void;
  open: (key?: string) => void;
} | null>(null);
export function RiskExamsProvider({ children }: { children: React.ReactNode }) {
  const examEditorOpen = useAppSelector((state) =>
    state.modal.currentModal.some(
      (modal) => modal.name === ModalEnum.EXAM_RISK_DATA,
    ),
  );
  const [records, setRecords] = useState(new Map<string, Entry>());
  const [selection, setSelection] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const register = useCallback((token: string, entry: Entry) => {
    setRecords((old) => new Map(old).set(token, entry));
    return () =>
      setRecords((old) => {
        const next = new Map(old);
        next.delete(token);
        return next;
      });
  }, []);
  const entries = useMemo(
    () => contextualExamEntries(records.values()),
    [records],
  );
  const open = useCallback((key?: string) => {
    setSelection(key || null);
    setOpened(true);
  }, []);
  const selected = entries.find((entry) => entry.key === selection);
  const close = () => {
    setOpened(false);
    setSelection(null);
  };
  return (
    <Context.Provider value={{ entries, register, open }}>
      {children}
      <Dialog
        open={opened && !examEditorOpen}
        keepMounted
        onClose={close}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: '28px' } }}
      >
        <DialogTitle
          sx={{ pr: 24, color: 'text.main', fontSize: 18, fontWeight: 400 }}
        >
          <SIconButton
            aria-label="Fechar exames"
            onClick={close}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </SIconButton>
          {selected
            ? `Exames · ${selected.label}`
            : 'Exames · selecione o risco'}
        </DialogTitle>
        <DialogContent>
          {selected ? (
            selected.content()
          ) : (
            <List aria-label="Riscos do contexto">
              {entries.map((entry) => (
                <ListItemButton
                  key={entry.key}
                  onClick={() => setSelection(entry.key)}
                >
                  <ListItemText
                    primaryTypographyProps={{ color: 'text.main' }}
                    secondaryTypographyProps={{ color: 'text.secondary' }}
                    primary={entry.label}
                    secondary={
                      entry.specific
                        ? 'Configuração específica de exames'
                        : undefined
                    }
                  />
                </ListItemButton>
              ))}
              {!entries.length && (
                <ListItemText
                  primaryTypographyProps={{ color: 'text.main' }}
                  primary="Não há riscos neste contexto."
                />
              )}
            </List>
          )}
          <SModalButtons
            buttons={[
              ...(selected
                ? [{ text: 'Voltar', onClick: () => setSelection(null) }]
                : []),
              { text: 'Fechar', onClick: close },
            ]}
          />
        </DialogContent>
      </Dialog>
    </Context.Provider>
  );
}

export function useRegisterRiskExams(entry: Entry, enabled = true) {
  const ctx = useContext(Context);
  const register = ctx?.register;
  const token = useId();
  const latest = useRef(entry);
  useLayoutEffect(() => {
    latest.current = entry;
  });
  useEffect(() => {
    if (!enabled || !entry.key || !register) return;
    return register(token, {
      fallback: entry.fallback,
      key: entry.key,
      label: entry.label,
      specific: entry.specific,
      content: () => latest.current.content(),
    });
  }, [
    enabled,
    register,
    token,
    entry.key,
    entry.label,
    entry.specific,
    entry.fallback,
    entry.revision,
  ]);
}
export function RiskExamsToolbarButton() {
  const ctx = useContext(Context);
  if (!ctx) return null;
  return (
    <SActionButton
      appearance="command"
      startIcon={<MedicalServicesOutlinedIcon />}
      onClick={() => ctx.open()}
      disabled={!ctx.entries.length}
    >
      Exames +
    </SActionButton>
  );
}
export function RiskSpecificExamsIcon({
  occurrenceKey,
}: {
  occurrenceKey: string;
}) {
  const ctx = useContext(Context);
  if (
    !ctx?.entries.some((entry) => entry.key === occurrenceKey && entry.specific)
  )
    return null;
  return (
    <STooltip title="Configuração específica de exames">
      <Box component="span">
        <SIconButton
          size="small"
          aria-label="Configuração específica de exames"
          onClick={(event) => {
            event.stopPropagation();
            ctx.open(occurrenceKey);
          }}
        >
          <MedicalServicesOutlinedIcon sx={{ fontSize: 18 }} />
        </SIconButton>
      </Box>
    </STooltip>
  );
}

export function RiskExamRegistration({ entry }: { entry: Entry }) {
  useRegisterRiskExams(entry);
  return null;
}
