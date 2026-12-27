import AddIcon from '@mui/icons-material/Add';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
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
  weekly: string;
  originalWeeklyMinutes?: number | null;
  originalDurationMinutes?: number | null;
};

const emptyDraft = (): Draft => ({ name: '', description: '', duration: '', weekly: '' });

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

  const isEditing = Boolean(draft.id);

  const resetForm = () => {
    setDraft(emptyDraft());
    setPresetId('');
    setError('');
  };

  const startEdit = (shift: CompanyShift) => {
    setError('');
    setPresetId('');
    setDraft({
      id: shift.id,
      name: shift.name,
      description: shift.description || '',
      duration: shift.durationMinutes ? String(shift.durationMinutes) : '',
      originalDurationMinutes: shift.durationMinutes ?? null,
      weekly: shift.weeklyMinutes ? String(shift.weeklyMinutes/60) : '',
      originalWeeklyMinutes: shift.weeklyMinutes ?? null,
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
      weekly: '',
    }));
  };

  const onSave = async () => {
    const name = draft.name.trim();
    if (!name) {
      setError('Informe o nome do turno.');
      return;
    }
    const durationMinutes = durationMinutesFromInput(draft.duration);
    const weeklyNumber=Number(draft.weekly.replace(',', '.'));
    const weeklyMinutes=draft.weekly.trim()?Math.round(weeklyNumber*60):null;
    if(draft.weekly.trim()&&(!Number.isFinite(weeklyNumber)||!weeklyMinutes||weeklyMinutes<1||weeklyMinutes>=10080||(durationMinutes && weeklyMinutes<durationMinutes))){setError('Confira a carga semanal em horas.');return;}
    if (durationMinutes === undefined) {
      setError('A duração deve ser um inteiro positivo, em minutos.');
      return;
    }

    if (
      isEditing &&
      (didCompanyShiftDurationChange(
        draft.originalDurationMinutes,
        durationMinutes,
      ) || draft.originalWeeklyMinutes!==weeklyMinutes)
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
      weeklyMinutes,
    });
    resetForm();
  };

  return (
    <Box component="section" aria-label={title} mb={12}>
      <SText component="h2" fontSize={14} fontWeight={400} color="text.primary" mb={4}>
        {title}
      </SText>
      <SText fontSize={12} color="text.secondary" mb={4}>
        Duração diária em minutos e carga semanal em horas. Deixe em branco quando a jornada ainda
        não estiver estruturada.
      </SText>
      <Box display="flex" flexDirection="column" gap={4}>
        {shifts.map((shift) => (
          <Box key={shift.id} display="flex" gap={2} alignItems="center" mb={1}>
            <SText fontSize={14} sx={{ minWidth: 160 }}>
              {shift.name}
            </SText>
            <SText fontSize={13} color="text.secondary">
              {shift.durationMinutes
                ? `${shift.durationMinutes} min/dia · ${shift.weeklyMinutes ? shift.weeklyMinutes/60+' h/semana' : 'sem carga semanal'}`
                : 'Jornada não estruturada'}
            </SText>
            <SActionButton
              appearance="glass"
              size="small"
              startIcon={<SEditIcon />}
              onClick={() => startEdit(shift)}
              aria-label={`Editar jornada ${shift.name}`}
              title="Editar jornada"
            >
              Editar
            </SActionButton>
          </Box>
        ))}
        {shifts.length === 0 && (
          <SText fontSize={13} color="text.secondary">
            Nenhum turno cadastrado
          </SText>
        )}
        <Box
          display="flex"
          flexWrap="wrap"
          gap={6}
          mt={2}
          alignItems="flex-start"
        >
          {!isEditing ? (
            <TextField
              variant="standard"
              InputLabelProps={{ shrink: true }}
              select
              size="small"
              label="Usar modelo"
              value={presetId}
              onChange={(event) => applyPreset(event.target.value)}
              sx={{
                minWidth: 140,
                width: { xs: '100%', sm: 250 },
                '& .MuiFormHelperText-root': { color: 'text.secondary' },
              }}
              helperText="Opcional. Preenche os campos; nada é salvo até confirmar."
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
            variant="standard"
            InputLabelProps={{ shrink: true }}
            size="small"
            label="Nome do turno"
            value={draft.name}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                name: event.target.value,
              }))
            }
            sx={{ minWidth: 180, flex: '1 1 200px' }}
          />
          <TextField
            variant="standard"
            InputLabelProps={{ shrink: true }}
            size="small"
            label="Descrição"
            value={draft.description}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            sx={{ minWidth: 200, flex: '2 1 280px' }}
          />
          <TextField
            variant="standard"
            InputLabelProps={{ shrink: true }}
            size="small"
            label="Duração diária (minutos)"
            sx={{ width: { xs: '100%', sm: 240 } }}
            value={draft.duration}
            inputProps={{ inputMode: 'numeric' }}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                duration: event.target.value,
              }))
            }
          />
          <TextField variant="standard" InputLabelProps={{shrink:true}} size="small" label="Carga semanal (horas)" value={draft.weekly} inputProps={{inputMode:'decimal'}} onChange={e=>setDraft(current=>({...current,weekly:e.target.value}))} helperText="Informe a carga efetiva do ciclo; não é inferida do nome da escala." sx={{width:{xs:'100%',sm:240},'& .MuiFormHelperText-root':{color:'text.secondary'}}}/>
          <SActionButton
            appearance="glass"
            startIcon={isEditing ? <SaveOutlinedIcon /> : <AddIcon />}
            sx={{ mt: 6 }}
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
        {error ? (
          <SText fontSize={12} color="error.main" mt={1}>
            {error}
          </SText>
        ) : null}
      </Box>
    </Box>
  );
};
