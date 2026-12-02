import { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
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
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('list');
  const [questionId, setQuestionId] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [includeSectors, setIncludeSectors] = useState(false);
  const isCustom =
    value === 'grouped_hierarchy_group' ||
    value === 'grouped_sector_hierarchy_group';
  const start = () => {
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
    setOpen(true);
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
      <Box sx={{ position: 'relative', width: '100%' }}>
        <Typography
          id="organize-participants-label"
          component="span"
          sx={{
            position: 'absolute',
            top: '-9px',
            left: '14px',
            px: '5px',
            bgcolor: 'background.paper',
            color: 'text.secondary',
            fontSize: 12,
            lineHeight: '18px',
            zIndex: 1,
          }}
        >
          Organizar visualização
        </Typography>
        <Button
          fullWidth
          aria-labelledby="organize-participants-label organize-participants-value"
          variant="outlined"
          onClick={start}
          startIcon={<TuneIcon />}
          sx={{
            borderRadius: '999px',
            height: 38,
            minHeight: 38,
            py: 0,
            textTransform: 'none',
            color: 'text.primary',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            justifyContent: 'flex-start',
            px: 6,
          }}
        >
          <Box sx={{ textAlign: 'left', minWidth: 0 }}>
            <Typography
              id="organize-participants-value"
              component="span"
              sx={{
                display: 'block',
                color: 'text.primary',
                fontSize: 14,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {questionGrouping?.value
                ? `Por pergunta: ${questionGrouping.options.find((q) => q.id === questionGrouping.value)?.label || 'Pergunta'}`
                : getParticipantsViewModeSelectLabel(value, labels)}
            </Typography>
          </Box>
        </Button>
      </Box>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
        sx={{
          '& .MuiDialog-paper': { borderRadius: '24px', color: 'text.primary' },
          '& .MuiDialogTitle-root, & .MuiFormControlLabel-label': {
            color: 'text.primary',
          },
          '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
        }}
      >
        <DialogTitle>Organizar visualização</DialogTitle>
        <DialogContent>
          {questionGrouping && (
            <RadioGroup
              value={mode}
              onChange={(event) => setMode(event.target.value)}
            >
              <FormControlLabel
                value="hierarchy"
                control={<Radio />}
                label="Por estrutura"
              />
              <FormControlLabel
                value="question"
                control={<Radio />}
                label="Por pergunta do formulário"
                disabled={!questionGrouping.options.length}
              />
            </RadioGroup>
          )}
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
          {!hierarchyOnly && (
            <RadioGroup
              value={mode}
              onChange={(event) => setMode(event.target.value)}
            >
              <FormControlLabel
                value="list"
                control={<Radio />}
                label="Lista detalhada"
              />
              <FormControlLabel
                value="hierarchy"
                control={<Radio />}
                label="Níveis hierárquicos"
              />
            </RadioGroup>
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
          {!hierarchyOnly && (
            <RadioGroup
              value={mode}
              onChange={(event) => setMode(event.target.value)}
            >
              <FormControlLabel
                value="custom"
                control={<Radio />}
                label="Agrupamentos de setores"
              />
            </RadioGroup>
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
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 6 }}>
          <Button
            onClick={() => setOpen(false)}
            sx={{ color: 'text.secondary' }}
          >
            Cancelar
          </Button>
          <Button
            variant="outlined"
            disabled={!valid}
            onClick={() => {
              if (mode === 'question' && valid) {
                questionGrouping?.onChange(questionId);
                setOpen(false);
                return;
              }
              if (isParticipantsViewMode(candidate)) {
                questionGrouping?.onChange('');
                onChange(candidate);
                setOpen(false);
              }
            }}
          >
            Aplicar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
