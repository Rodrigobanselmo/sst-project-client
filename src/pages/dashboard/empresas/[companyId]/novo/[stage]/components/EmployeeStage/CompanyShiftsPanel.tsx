import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { FC, useState } from 'react';
import SEditIcon from 'assets/icons/SEditIcon';

import { Box, MenuItem, TextField } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SText from 'components/atoms/SText';

import {
  COMPANY_SHIFT_DURATION_CHANGE_WARNING,
  COMPANY_SHIFT_PRESETS,
} from 'core/constants/company-shift-presets.constant';
import {
  didCompanyShiftDurationChange,
  durationMinutesFromInput,
  findCompanyShiftPreset,
} from 'core/constants/company-shift-presets.util';
import { useMutUpsertCompanyShift } from 'core/services/hooks/mutations/manager/useMutUpsertCompanyShift';
import {
  CompanyShift,
  useQueryCompanyShifts,
} from 'core/services/hooks/queries/useQueryCompanyShifts';

type Draft = {
  id?: number;
  name: string;
  description: string;
  duration: string;
  originalDurationMinutes?: number | null;
};

const emptyDraft = (): Draft => ({ name: '', description: '', duration: '' });

export type CompanyShiftsPanelProps = {
  /** Título do bloco. Default: Turnos da empresa. */
  title?: string;
};

export const CompanyShiftsPanel: FC<CompanyShiftsPanelProps> = ({
  title = 'Turnos da empresa',
}) => {
  const { data: shifts } = useQueryCompanyShifts();
  const save = useMutUpsertCompanyShift();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [presetId, setPresetId] = useState('');
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);

  const isEditing = Boolean(draft.id);

  const resetForm = () => {
    setDraft(emptyDraft());
    setPresetId('');
    setError('');
  };

  const startEdit = (shift: CompanyShift) => {
    setExpanded(true);
    setError('');
    setPresetId('');
    setDraft({
      id: shift.id,
      name: shift.name,
      description: shift.description || '',
      duration: shift.durationMinutes ? String(shift.durationMinutes) : '',
      originalDurationMinutes: shift.durationMinutes ?? null,
    });
  };

  const applyPreset = (id: string) => {
    setPresetId(id);
    const preset = findCompanyShiftPreset(id);
    if (!preset) return;
    setError('');
    setDraft((current) => ({
      ...current,
      id: undefined,
      originalDurationMinutes: undefined,
      name: preset.name,
      description: preset.description,
      duration: String(preset.durationMinutes),
    }));
  };

  const onSave = async () => {
    const name = draft.name.trim();
    if (!name) {
      setError('Informe o nome do turno.');
      return;
    }
    const durationMinutes = durationMinutesFromInput(draft.duration);
    if (durationMinutes === undefined) {
      setError('A duração deve ser um inteiro positivo, em minutos.');
      return;
    }

    if (
      isEditing &&
      didCompanyShiftDurationChange(
        draft.originalDurationMinutes,
        durationMinutes,
      )
    ) {
      const confirmed = window.confirm(COMPANY_SHIFT_DURATION_CHANGE_WARNING);
      if (!confirmed) return;
    }

    setError('');
    await save.mutateAsync({
      id: draft.id,
      name,
      description: draft.description.trim() || null,
      durationMinutes,
    });
    resetForm();
  };

  return (
    <Box
      mb={4}
      p={0}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: '999px',
          boxShadow: 'none',
          backgroundColor: 'background.paper',
        },
        '& .MuiOutlinedInput-notchedOutline': { borderRadius: '999px' },
        '& button': { borderRadius: '999px', boxShadow: 'none' },
      }}
    >
      <RiskEditorSection
        title={title}
        expanded={expanded}
        onExpandedChange={setExpanded}
        toolbar={
          <Box
            sx={{
              display: 'flex',
              flexDirection: expanded ? 'column' : 'row',
              flexWrap: 'wrap',
              alignItems: expanded ? 'stretch' : 'center',
              gap: 4,
            }}
          >
            {expanded && (
              <SText fontSize={12} color="text.secondary" mb={2}>
                Duração da jornada em minutos. Deixe em branco quando a jornada
                ainda não estiver estruturada.
              </SText>
            )}
            {shifts.map((shift) => (
              <Box
                key={shift.id}
                display="flex"
                gap={2}
                alignItems="center"
                mb={expanded ? 1 : 0}
              >
                <SText fontSize={14} sx={{ minWidth: 160 }}>
                  {shift.name}
                </SText>
                <SText fontSize={13} color="text.secondary">
                  {shift.durationMinutes
                    ? `${shift.durationMinutes} minutos`
                    : 'Jornada não estruturada'}
                </SText>
                <SActionButton
                  size="small"
                  onClick={() => startEdit(shift)}
                  aria-label={`Editar jornada ${shift.name}`}
                  title="Editar jornada"
                  sx={{ minWidth: 32, width: 32, height: 32, p: 0 }}
                >
                  <SEditIcon sx={{ fontSize: 20 }} />
                </SActionButton>
              </Box>
            ))}
            {!expanded && shifts.length === 0 && (
              <SText fontSize={13} color="text.secondary">
                Nenhum turno cadastrado
              </SText>
            )}
            <Box
              display={expanded ? 'flex' : 'none'}
              flexWrap="wrap"
              gap={2}
              mt={expanded ? 2 : 0}
              alignItems="flex-start"
            >
              {!isEditing ? (
                <TextField
                  select
                  size="small"
                  label="Usar modelo"
                  value={presetId}
                  onChange={(event) => applyPreset(event.target.value)}
                  sx={{
                    minWidth: 140,
                    width: expanded ? 280 : 170,
                    '& .MuiFormHelperText-root': { color: 'text.secondary' },
                  }}
                  helperText={
                    expanded
                      ? 'Opcional. Preenche os campos; nada é salvo até confirmar.'
                      : undefined
                  }
                >
                  <MenuItem value="">
                    <em>Nenhum</em>
                  </MenuItem>
                  {COMPANY_SHIFT_PRESETS.map((preset) => (
                    <MenuItem key={preset.id} value={preset.id}>
                      {preset.name}
                    </MenuItem>
                  ))}
                </TextField>
              ) : null}
              <TextField
                size="small"
                label="Nome do turno"
                value={draft.name}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                sx={{ minWidth: 140, width: expanded ? 200 : 160 }}
              />
              <TextField
                size="small"
                label="Descrição"
                value={draft.description}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                sx={{ minWidth: 100, flex: expanded ? 1 : '1 1 100px' }}
              />
              <TextField
                size="small"
                label="Duração da jornada (minutos)"
                sx={{ width: expanded ? 240 : 210 }}
                value={draft.duration}
                inputProps={{ inputMode: 'numeric' }}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    duration: event.target.value,
                  }))
                }
              />
              <SActionButton
                appearance="brand-heavy"
                onClick={onSave}
                loading={save.isLoading}
              >
                {isEditing ? 'Atualizar turno' : 'Adicionar turno'}
              </SActionButton>
              {isEditing ? (
                <SActionButton appearance="brand-light" onClick={resetForm}>
                  Cancelar edição
                </SActionButton>
              ) : null}
            </Box>
            {expanded && error ? (
              <SText fontSize={12} color="error.main" mt={1}>
                {error}
              </SText>
            ) : null}
          </Box>
        }
      />
    </Box>
  );
};
