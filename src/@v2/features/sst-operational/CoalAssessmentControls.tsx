import { InsalubridadeSumulasLabel } from './InsalubridadeSumulasLabel';
import { useState } from 'react';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { FormControlLabel, MenuItem, TextField, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import { CoalPermanence } from 'core/utils/coal-permanence';

/** Same placement and radio presentation as the Annex 14 conclusion criterion. */
export function CoalAssessmentControls({ mode, disabled, onChange, policy, degree, onProfessionalChange, draft = false, section = 'all' }: {
  section?: 'all' | 'choice' | 'position';
  mode?: CoalPermanence['mode'];
  policy?: CoalPermanence;
  degree?: 'MIN' | 'MED' | 'MAX';
  onProfessionalChange?: (patch: Partial<CoalPermanence>) => void;
  draft?: boolean;
  disabled?: boolean;
  onChange: (mode: CoalPermanence['mode']) => void;
}) {
  return <Stack spacing={2}>
    {section !== 'position' && <>
    <Typography color="text.primary" sx={{ fontWeight: 400 }}>Critério da conclusão — permanência do carvão</Typography>
    <RadioGroup row aria-label="Critério da conclusão — permanência do carvão" value={mode || ''}
      onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}
      onChange={(_, next) => { if (next === 'NR15_LITERAL' || next === 'TST' || next === 'PROFESSIONAL') onChange(next); }}>
      {[
        { value: 'NR15_LITERAL', label: 'Leitura estrita da NR-15' },
        { value: 'TST', label: 'Considerar Súmula 47 do TST (intermitência)' },
        { value: 'PROFESSIONAL', label: 'Posicionamento técnico próprio' },
      ].map(choice => <FormControlLabel key={choice.value} {...choice} label={choice.value === 'TST' ? <InsalubridadeSumulasLabel /> : choice.label} disabled={disabled}
        sx={{ m: 0, mr: 4, '& .MuiFormControlLabel-label': { fontSize: 12, color: 'text.primary' } }}
        control={<Radio size="small" />} />)}
    </RadioGroup>
    </>}
    {section !== 'choice' && mode === 'PROFESSIONAL' && <ProfessionalFields key={draft ? 'draft' : JSON.stringify(policy)} policy={policy} degree={degree} disabled={disabled} draft={draft} onChange={onProfessionalChange} />}
  </Stack>;
}

function ProfessionalFields({ policy, degree, disabled, draft, onChange }: {
  policy?: CoalPermanence; degree?: 'MIN' | 'MED' | 'MAX'; disabled?: boolean; draft: boolean;
  onChange?: (patch: Partial<CoalPermanence>) => void;
}) {
  const [fields, setFields] = useState({professionalResult:policy?.professionalResult, professionalBasis:policy?.professionalBasis || '', professionalConclusion:policy?.professionalConclusion || ''});
  const change = (patch: Partial<CoalPermanence>) => { const next = {...fields,...patch}; setFields(next); if (draft) onChange?.(next); };
  return <Stack spacing={4}>
    <Typography variant="body2" color="text.secondary">Defina e fundamente o posicionamento técnico. O grau deve corresponder à operação normativa examinada. A classificação do risco ocupacional não determina, por si só, a insalubridade.</Typography>
    <TextField select fullWidth size="small" label="Resultado técnico" value={fields.professionalResult || ''} disabled={disabled}
      onChange={e => change({professionalResult:e.target.value as CoalPermanence['professionalResult']})}>
      {degree && <MenuItem value={degree}>Insalubridade em grau {({MIN:'mínimo (10%)',MED:'médio (20%)',MAX:'máximo (40%)'})[degree]}</MenuItem>}
      <MenuItem value="NONE">Não caracterizada</MenuItem>
    </TextField>
    <TextField fullWidth multiline minRows={2} size="small" required label="Fundamentação técnica" value={fields.professionalBasis} disabled={disabled} inputProps={{maxLength:8000}} onChange={e => change({professionalBasis:e.target.value})} />
    <TextField fullWidth multiline minRows={2} size="small" required label="Conclusão técnica" value={fields.professionalConclusion} disabled={disabled} inputProps={{maxLength:8000}} onChange={e => change({professionalConclusion:e.target.value})} />
    {!draft && <SActionButton appearance="brand-heavy" sx={{alignSelf:'flex-start'}} disabled={disabled || !onChange || !fields.professionalResult || !fields.professionalBasis.trim() || !fields.professionalConclusion.trim()} onClick={() => onChange?.(fields)}>Salvar posicionamento técnico</SActionButton>}
  </Stack>;
}
