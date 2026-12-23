import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SToolbarSeparator } from '@v2/components/atoms/SToolbarBar/SToolbarSeparator';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Alert,
  Box,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';
import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import { api } from 'core/services/apiClient';
import { useQueryClient } from '@tanstack/react-query';
import { examRiskRuleQueryKeys } from '@v2/services/medicine/exam-risk-rule/hooks/exam-risk-rule.query-keys';
import type { ICompanyExamRiskCoverageExamSummary as Exam } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';
import { examRiskBulkSelectionIcons } from './ExamRiskBulkSelection';
import {
  buildLibraryParameterPatch,
  changesBiologicalPeriodicity,
  confirmBiologicalPeriodicityDeviation,
} from './exam-risk-library-parameter.util';
import {
  inlineParameterLabels,
  type InlineParameterGroup,
  type InlineParameterDraft,
} from './exam-risk-inline-parameter.util';

const Context = createContext<{
  selected: string[];
  toggle: (id: string) => void;
  disabled: boolean;
} | null>(null);
export function ExamRiskLibraryBulkCheckbox({ exam }: { exam: Exam }) {
  const bulk = useContext(Context);
  const id = exam.recommendationSource?.ruleExamId;
  if (!bulk || !id || !exam.config) return null;
  return (
    <Tooltip title="Selecionar este vínculo para editar em lote">
      <Checkbox
        {...examRiskBulkSelectionIcons}
        size="small"
        disabled={bulk.disabled}
        checked={bulk.selected.includes(id)}
        onChange={() => bulk.toggle(id)}
        inputProps={{
          'aria-label': `Selecionar recomendação da Biblioteca — ${exam.examName}`,
        }}
      />
    </Tooltip>
  );
}
const groups: InlineParameterGroup[] = [
  'validityInMonths',
  'sex',
  'age',
  'considerBetweenDays',
  'minRiskDegree',
  'minRiskDegreeQuantity',
];
export function ExamRiskLibraryBulkSelection({
  exams,
  onSaved,
  children,
  toolbarActions,
  toolbarFilters,
  companySelection,
  onSelectionActive,
}: {
  exams: Exam[];
  onSaved: () => Promise<void>;
  children: ReactNode;
  toolbarActions?: ReactNode;
  toolbarFilters?: ReactNode;
  onSelectionActive?: (active: boolean) => void;
  companySelection?: {
    count: number;
    available: number;
    pending: boolean;
    selectAll: () => void;
    clear: () => void;
    edit: () => void;
  };
}) {
  const { isMasterAdmin } = useAuthShow();
  const cache = useQueryClient();
  const eligible = [
    ...new Map(
      exams
        .filter((e) => e.recommendationSource && e.config)
        .map((e) => [e.recommendationSource!.ruleExamId, e]),
    ).values(),
  ];
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [group, setGroup] = useState<InlineParameterGroup>('validityInMonths');
  const [value, setValue] = useState('');
  const [endAge, setEndAge] = useState('');
  const [error, setError] = useState('');
  const busy = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const version = eligible
    .map(
      (e) =>
        `${e.recommendationSource!.ruleExamId}:${e.recommendationSource!.ruleUpdatedAt}:${e.recommendationSource!.itemUpdatedAt}`,
    )
    .sort()
    .join('|');
  useEffect(() => {
    setSelected([]);
    setOpen(false);
  }, [version]);
  const chosen = eligible.filter((e) =>
    selected.includes(e.recommendationSource!.ruleExamId),
  );
  useEffect(() => {
    onSelectionActive?.(chosen.length > 0 || pending);
  }, [chosen.length, pending, onSelectionActive]);
  useEffect(
    () => () => {
      onSelectionActive?.(false);
    },
    [onSelectionActive],
  );
  const companyBusy = companySelection?.pending === true;
  const companyCount = companySelection?.count ?? 0;
  const selectedCount = chosen.length || companyCount;
  const editSelected = () => {
    if (pending || companyBusy) return;
    if (chosen.length) {
      setError('');
      setGroup('validityInMonths');
      setValue('');
      setEndAge('');
      setOpen(true);
    } else if (companyCount) companySelection?.edit();
  };
  const save = async () => {
    if (busy.current || !isMasterAdmin || !chosen.length) return;
    setError('');
    try {
      const draft: InlineParameterDraft =
        group === 'sex'
          ? { isMale: value !== 'female', isFemale: value !== 'male' }
          : group === 'age'
            ? { fromAge: value, toAge: endAge }
            : { [group]: value };
      if (!value.trim())
        throw new Error(
          'Informe o valor que será aplicado aos itens selecionados.',
        );
      const items = chosen.map((exam) => {
        const source = exam.recommendationSource!;
        const patch = buildLibraryParameterPatch(group, draft, exam.config!);
        return {
          ruleId: source.ruleId,
          ruleExamId: source.ruleExamId,
          expectedRuleUpdatedAt: source.ruleUpdatedAt,
          expectedItemUpdatedAt: source.itemUpdatedAt,
          group,
          patch,
          confirmBiologicalPeriodicityDeviation: changesBiologicalPeriodicity(
            exam.config!,
            patch,
          ),
        };
      });
      if (
        items.some((i) => i.confirmBiologicalPeriodicityDeviation) &&
        !confirmBiologicalPeriodicityDeviation()
      )
        return;
      busy.current = true;
      setPending(true);
      await api.post('/v2/master/exam-risk-rules/bulk-item-parameters', {
        items,
      });
      if (active.current) {
        setOpen(false);
        setSelected([]);
      }
      try {
        await cache.invalidateQueries({
          queryKey: examRiskRuleQueryKeys.all(),
        });
        await onSaved();
      } catch {
        if (active.current)
          setError(
            'Lote salvo. Atualize a página para recarregar a comparação.',
          );
      }
    } catch (cause: any) {
      if (active.current)
        setError(
          cause?.response?.data?.message?.toString() ||
            cause?.message ||
            'Não foi possível salvar o lote.',
        );
    } finally {
      busy.current = false;
      if (active.current) setPending(false);
    }
  };
  return (
    <Context.Provider
      value={
        isMasterAdmin
          ? {
              selected,
              disabled: pending || companyBusy || companyCount > 0,
              toggle: (id) => {
                if (companyCount || companyBusy || pending) return;
                setSelected((old) =>
                  old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
                );
              },
            }
          : null
      }
    >
      {(isMasterAdmin || companySelection || toolbarActions || toolbarFilters) && (
        <SToolbarBar
          role="toolbar"
          aria-label="Ações dos exames"
          sx={{
            mt: 12,
            mb: 6,
            color: 'text.primary',
            gap: 4,
            '& button': { whiteSpace: 'nowrap' },
          }}
        >
          {toolbarFilters && <>{toolbarFilters}<SToolbarSeparator /></>}
          {isMasterAdmin && (
            <SActionButton
              appearance="command"
              startIcon={
                chosen.length && chosen.length === eligible.length
                  ? examRiskBulkSelectionIcons.checkedIcon
                  : examRiskBulkSelectionIcons.icon
              }
              title="Selecionar as recomendações da Biblioteca carregadas nos riscos expandidos. Não inclui o catálogo inteiro."
              disabled={
                !eligible.length || companyCount > 0 || companyBusy || pending
              }
              onClick={() =>
                setSelected(
                  eligible.map((e) => e.recommendationSource!.ruleExamId),
                )
              }
            >
              Selecionar da Biblioteca
            </SActionButton>
          )}
          {companySelection && (
            <SActionButton
              appearance="command"
              startIcon={
                companyCount && companyCount === companySelection.available
                  ? examRiskBulkSelectionIcons.checkedIcon
                  : examRiskBulkSelectionIcons.icon
              }
              title="Selecionar os vínculos próprios da empresa visíveis e carregados. Não inclui registros ainda não carregados."
              disabled={
                !companySelection.available ||
                chosen.length > 0 ||
                pending ||
                companyBusy
              }
              onClick={() => companySelection.selectAll()}
            >
              Selecionar da empresa
            </SActionButton>
          )}
          <SToolbarSeparator />
          <SActionButton
            appearance="command"
            startIcon={<EditOutlinedIcon />}
            disabled={!selectedCount || pending || companyBusy}
            onClick={editSelected}
          >
            Editar em lote
          </SActionButton>
          <SActionButton
            appearance="command"
            startIcon={<ClearAllIcon />}
            disabled={!selectedCount || pending || companyBusy}
            onClick={() => {
              setSelected([]);
              companySelection?.clear();
            }}
          >
            Limpar seleção
          </SActionButton>
          {selectedCount > 0 && (
            <Typography variant="body2" color="text.primary" role="status">
              {selectedCount} selecionado(s) —{' '}
              {chosen.length ? 'Biblioteca' : 'Empresa'}
            </Typography>
          )}
          {toolbarActions && (
            <>
              <SToolbarSeparator />
              {toolbarActions}
            </>
          )}
        </SToolbarBar>
      )}
      {error && (
        <Alert severity="warning" role="status">
          {error}
        </Alert>
      )}
      {children}
      <Dialog
        open={Boolean(isMasterAdmin && open)}
        onClose={pending ? undefined : () => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: roundedModalSurfaceSx }}
      >
        <DialogTitle>Editar Biblioteca em lote</DialogTitle>
        <DialogContent>
          <Typography mb={8}>
            {chosen.length} recomendação(ões) selecionada(s) nos riscos
            expandidos. Somente o parâmetro escolhido será alterado no padrão do
            sistema. Os vínculos já adotados pelas empresas serão preservados.
            As regras da Biblioteca podem ser reutilizadas por outros riscos e
            empresas.
          </Typography>
          <Box display="flex" flexDirection="column" gap={10} pt={4}>
            <TextField
              select
              label="Parâmetro"
              value={group}
              disabled={pending}
              onChange={(e) => {
                setGroup(e.target.value as InlineParameterGroup);
                setValue('');
                setEndAge('');
              }}
            >
              {groups.map((g) => (
                <MenuItem key={g} value={g}>
                  {inlineParameterLabels[g]}
                </MenuItem>
              ))}
            </TextField>
            {group === 'sex' ? (
              <TextField
                select
                label="Sexo"
                value={value}
                disabled={pending}
                onChange={(e) => setValue(e.target.value)}
              >
                {[
                  ['both', 'Ambos'],
                  ['male', 'Masculino'],
                  ['female', 'Feminino'],
                ].map(([v, l]) => (
                  <MenuItem key={v} value={v}>
                    {l}
                  </MenuItem>
                ))}
              </TextField>
            ) : (
              <TextField
                label={
                  group === 'age'
                    ? 'Idade inicial'
                    : inlineParameterLabels[group]
                }
                value={value}
                disabled={pending}
                onChange={(e) => setValue(e.target.value)}
                inputProps={{ inputMode: 'numeric' }}
                helperText={
                  group === 'validityInMonths'
                    ? 'Informe a periodicidade em meses; nenhum valor é presumido.'
                    : undefined
                }
              />
            )}
            {group === 'age' && (
              <TextField
                label="Idade final (opcional)"
                value={endAge}
                disabled={pending}
                onChange={(e) => setEndAge(e.target.value)}
                inputProps={{ inputMode: 'numeric' }}
              />
            )}
          </Box>
        </DialogContent>
        <SModalButtons buttons={[]}>
          <SActionButton
            appearance="brand-light"
            disabled={pending}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </SActionButton>
          <SActionButton
            appearance="brand-heavy"
            loading={pending}
            disabled={!chosen.length || !value.trim()}
            onClick={() => void save()}
          >
            Salvar na Biblioteca
          </SActionButton>
        </SModalButtons>
      </Dialog>
    </Context.Provider>
  );
}
