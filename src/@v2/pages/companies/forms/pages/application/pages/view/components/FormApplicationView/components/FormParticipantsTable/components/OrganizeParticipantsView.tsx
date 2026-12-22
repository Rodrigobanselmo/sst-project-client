import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useState } from 'react';
import {
  Box,
  Checkbox,
  Popover,
  MenuItem,
  MenuList,
  FormControlLabel,
  Typography,
  TextField,
  Autocomplete,
} from '@mui/material';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TuneIcon from '@mui/icons-material/Tune';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { HierarchyTypeEnum } from '@v2/models/security/enums/hierarchy-type.enum';
import { resolveFormHierarchyTypeLabel } from '@v2/models/form/helpers/form-hierarchy-type-presentation.util';
import {
  getParticipantsViewModeSelectLabel,
  isParticipantsViewMode,
  type ParticipantsViewMode,
} from '@v2/models/form/helpers/form-participants-hierarchy-grouping.config';

const levels = [
  { id: 'establishment', label: 'Estabelecimento' },
  { id: 'directory', type: HierarchyTypeEnum.DIRECTORY },
  { id: 'management', type: HierarchyTypeEnum.MANAGEMENT },
  { id: 'sector', type: HierarchyTypeEnum.SECTOR },
  { id: 'subsector', type: HierarchyTypeEnum.SUB_SECTOR },
];

export function OrganizeParticipantsView({
  value,
  onChange,
  showEstablishment,
  hierarchyOnly = false,
  sectorResponses = false,
  questionGrouping,
}: {
  value: ParticipantsViewMode;
  onChange: (mode: ParticipantsViewMode) => void;
  showEstablishment: boolean;
  hierarchyOnly?: boolean;
  sectorResponses?: boolean;
  questionGrouping?: {
    value: string;
    options: { id: string; label: string }[];
    onChange: (id: string) => void;
  };
}) {
  const labels = useHierarchyTypeLabels();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [mode, setMode] = useState('list');
  const [questionId, setQuestionId] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [includeSectors, setIncludeSectors] = useState(false);
  const isCustom =
    value === 'grouped_hierarchy_group' ||
    value === 'grouped_sector_hierarchy_group';
  const start = (element: HTMLElement) => {
    setQuestionId(
      questionGrouping?.value ||
        questionId ||
        questionGrouping?.options[0]?.id ||
        '',
    );
    setMode(
      questionGrouping?.value
        ? 'question'
        : hierarchyOnly
          ? 'hierarchy'
          : value === 'list'
            ? 'list'
            : isCustom
              ? 'custom'
              : 'hierarchy',
    );
    setSelected(
      value === 'grouped'
        ? ['sector']
        : value
            .replace('grouped_', '')
            .replace('sub_sector', 'subsector')
            .split('_'),
    );
    setIncludeSectors(value === 'grouped_sector_hierarchy_group');
    setEditing(false);
    setAnchor(element);
  };
  const slug = levels
    .filter(
      (level) =>
        selected.includes(level.id) &&
        (level.id !== 'establishment' || showEstablishment),
    )
    .map((level) => (level.id === 'subsector' ? 'sub_sector' : level.id))
    .join('_');
  const candidate =
    mode === 'list'
      ? 'list'
      : mode === 'custom'
        ? includeSectors
          ? 'grouped_sector_hierarchy_group'
          : 'grouped_hierarchy_group'
        : slug === 'sector'
          ? 'grouped'
          : `grouped_${slug}`;
  const valid =
    mode === 'question'
      ? !!questionGrouping?.options.some((q) => q.id === questionId)
      : isParticipantsViewMode(candidate);
  return (
    <>
      <SActionButton
        appearance="command"
        size="small"
        aria-label="Organizar visualização dos participantes"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => start(event.currentTarget)}
        startIcon={<TuneIcon />}
        endIcon={<ArrowDropDownIcon />}
        sx={{ '&&&&': { borderRadius: '4px !important' } }}
      >
        {questionGrouping?.value
          ? `Por pergunta: ${questionGrouping.options.find((q) => q.id === questionGrouping.value)?.label || 'Pergunta'}`
          : getParticipantsViewModeSelectLabel(value, labels)}
      </SActionButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 360, maxWidth: 'calc(100vw - 24px)', maxHeight: '70vh', color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' }, '& .MuiMenuItem-root': { color: 'text.primary' } } }}
      >
        {!editing ? <MenuList autoFocusItem aria-label="Organizar visualização" sx={{ py: 2 }}>
          {!hierarchyOnly && <MenuItem selected={value === 'list'} onClick={() => { questionGrouping?.onChange(''); onChange('list'); setAnchor(null); }}>Lista detalhada</MenuItem>}
          <MenuItem onClick={() => { setMode('hierarchy'); setEditing(true); }}>Níveis hierárquicos</MenuItem>
          {!hierarchyOnly && <MenuItem onClick={() => { setMode('custom'); setEditing(true); }}>Agrupamentos de setores</MenuItem>}
          {questionGrouping && <MenuItem disabled={!questionGrouping.options.length} onClick={() => { setMode('question'); setEditing(true); }}>Por pergunta do formulário</MenuItem>}
        </MenuList> : <>
        <Typography sx={{ px: 6, pt: 6, fontSize: 16, color: 'text.primary' }}>
          {mode === 'hierarchy' ? 'Níveis hierárquicos' : mode === 'custom' ? 'Agrupamentos de setores' : 'Por pergunta do formulário'}
        </Typography>
        <Box sx={{ px: 6, py: 6 }}>

          {mode === 'question' && questionGrouping && (
            <Autocomplete
              options={questionGrouping.options}
              value={
                questionGrouping.options.find(
                  (question) => question.id === questionId,
                ) ?? null
              }
              getOptionLabel={(question) => question.label}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(_, question) => setQuestionId(question?.id ?? '')}
              noOptionsText="Nenhuma pergunta encontrada"
              ListboxProps={{
                sx: {
                  maxHeight: 280,
                  '& .MuiAutocomplete-option': {
                    overflowWrap: 'anywhere',
                    whiteSpace: 'normal',
                  },
                },
              }}
              sx={{
                mt: 4,
                '& .MuiOutlinedInput-root': { borderRadius: '24px' },
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Pergunta do formulário"
                  size="small"
                />
              )}
            />
          )}
          {mode === 'hierarchy' && (
            <Box sx={{ pl: 6, display: 'flex', flexDirection: 'column' }}>
              <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
                Ative os níveis que deseja exibir. A ordem da hierarquia é
                mantida automaticamente.
              </Typography>
              {levels
                .filter(
                  (level) =>
                    (level.id !== 'establishment' || showEstablishment) &&
                    (!sectorResponses ||
                      [
                        'establishment',
                        'directory',
                        'management',
                        'sector',
                      ].includes(level.id)),
                )
                .map((level) => (
                  <FormControlLabel
                    key={level.id}
                    label={
                      level.label ??
                      resolveFormHierarchyTypeLabel(level.type!, labels)
                    }
                    control={
                      <Checkbox
                        icon={<RadioButtonUncheckedIcon />}
                        checkedIcon={<CheckCircleIcon />}
                        checked={selected.includes(level.id)}
                        onChange={(_, checked) =>
                          setSelected((previous) =>
                            checked
                              ? [...previous, level.id]
                              : previous.filter((id) => id !== level.id),
                          )
                        }
                      />
                    }
                  />
                ))}
            </Box>
          )}
          {!hierarchyOnly && mode === 'custom' && (
            <FormControlLabel
              sx={{ ml: 6 }}
              label="Exibir setores dentro dos agrupamentos"
              control={
                <Checkbox
                  icon={<RadioButtonUncheckedIcon />}
                  checkedIcon={<CheckCircleIcon />}
                  checked={includeSectors}
                  onChange={(_, checked) => setIncludeSectors(checked)}
                />
              }
            />
          )}
        </Box>
        <SModalButtons mt={0} sx={{ px: 6, pb: 6 }}>
          <SActionButton appearance="brand-light"
            onClick={() => setEditing(false)}
          >
            Voltar
          </SActionButton>
          <SActionButton
            appearance="brand-heavy"
            disabled={!valid}
            onClick={() => {
              if (mode === 'question' && valid) {
                questionGrouping?.onChange(questionId);
                setAnchor(null);
                return;
              }
              if (isParticipantsViewMode(candidate)) {
                questionGrouping?.onChange('');
                onChange(candidate);
                setAnchor(null);
              }
            }}
          >
            Aplicar
          </SActionButton>
        </SModalButtons>
        </>}
      </Popover>
    </>
  );
}
