import { InsalubridadeSumulasLabel } from './InsalubridadeSumulasLabel';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  FormControlLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  BiologicalConditions,
  BiologicalExposure,
  biologicalAllowedDegrees,
  biologicalProfessionalGuidance,
  biologicalProfessionalDiverges,
  biologicalProfessionalTextSuggestion,
} from 'core/utils/biological-annex14';

/** Same fields and saved contract in the conclusion and in the guided editor. */
export function BiologicalAssessmentControls({
  conditions,
  risk,
  row,
  exposure,
  sanitary,
  disabled,
  onConditionsChange: persistConditions,
  onExposureChange,
  showExposure = false,
}: {
  conditions: BiologicalConditions;
  risk: { id: string; type?: string; grauInsalubridade?: string | null };
  row: any;
  exposure: BiologicalExposure | undefined;
  sanitary: boolean;
  disabled?: boolean;
  showExposure?: boolean;
  onConditionsChange: (conditions: BiologicalConditions) => void;
  onExposureChange: (exposure: BiologicalExposure) => void;
}) {
  const onConditionsChange = (next: BiologicalConditions) =>
    persistConditions({
      ...next,
      professionalReview: { version: 1, accepted: false, context: '' },
    });
  const guidance = biologicalProfessionalGuidance(risk, row);
  const diverges = biologicalProfessionalDiverges(
    risk,
    row,
    conditions.professionalResult,
  );
  const degrees = biologicalAllowedDegrees(risk);
  const suggestion = biologicalProfessionalTextSuggestion(
    risk,
    row,
    conditions,
  );
  const withSuggestedText = (next: BiologicalConditions) => {
    const draft = biologicalProfessionalTextSuggestion(risk, row, next);
    return {
      ...next,
      ...(!next.professionalBasis?.trim()
        ? { professionalBasis: draft.basis }
        : {}),
      ...(!next.professionalConclusion?.trim()
        ? { professionalConclusion: draft.conclusion }
        : {}),
    };
  };
  const invalidResult =
    !!conditions.professionalResult &&
    conditions.professionalResult !== 'NONE' &&
    !degrees.includes(conditions.professionalResult);
  const options = (
    label: string,
    value: string,
    choices: { value: string; label: string }[],
    change: (value: string) => void,
  ) => (
    <Stack spacing={2}>
      <Typography color="text.primary" sx={{ fontWeight: 400 }}>
        {label}
      </Typography>
      <RadioGroup
        row
        aria-label={label}
        value={value}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
        onChange={(_, next) => change(next)}
      >
        {choices.map((choice) => (
          <FormControlLabel
            key={choice.value}
            {...choice}
            label={choice.value === 'TST' ? <InsalubridadeSumulasLabel epi /> : choice.label}
            disabled={disabled}
            sx={{
              m: 0,
              mr: 4,
              '& .MuiFormControlLabel-label': {
                fontSize: 12,
                color: 'text.primary',
              },
            }}
            control={<Radio size="small" />}
          />
        ))}
      </RadioGroup>
    </Stack>
  );
  return (
    <Stack spacing={8}>
      {options(
        'Critério da conclusão — habitualidade e EPI',
        conditions.conclusionMode || '',
        [
          { value: 'NR15_LITERAL', label: 'Leitura estrita da NR-15' },
          {
            value: 'TST',
            label:
              'Considerar Súmula 47 do TST (intermitência) e Súmulas 80 e 289 (EPI)',
          },
          { value: 'PROFESSIONAL', label: 'Posicionamento técnico próprio' },
        ],
        (conclusionMode) => {
          const next: BiologicalConditions = {
            ...conditions,
            conclusionMode:
              conclusionMode as BiologicalConditions['conclusionMode'],
            ...(conclusionMode === 'PROFESSIONAL' &&
            !conditions.professionalResult &&
            guidance.suggested
              ? { professionalResult: guidance.suggested }
              : {}),
          };
          onConditionsChange(
            conclusionMode === 'PROFESSIONAL' ? withSuggestedText(next) : next,
          );
        },
      )}
      {sanitary &&
        options(
          'Critério para sanitários — Súmula 448, II',
          (conditions.conclusionMode === 'PROFESSIONAL'
            ? conditions.professionalSanitaryInterpretation
            : conditions.interpretation) || '',
          [
            { value: 'TST_448_II', label: 'Considerar Súmula 448, II, do TST' },
            {
              value:
                conditions.conclusionMode === 'PROFESSIONAL'
                  ? 'WITHOUT_448'
                  : 'NR15_LITERAL',
              label: 'Não considerar a extensão da Súmula 448, II',
            },
          ],
          (value) =>
            onConditionsChange(
              conditions.conclusionMode === 'PROFESSIONAL'
                ? withSuggestedText({
                    ...conditions,
                    professionalSanitaryInterpretation:
                      value as BiologicalConditions['professionalSanitaryInterpretation'],
                  })
                : {
                    ...conditions,
                    interpretation:
                      value as BiologicalConditions['interpretation'],
                  },
            ),
        )}
      {conditions.conclusionMode === 'PROFESSIONAL' && (
        <>
          <Typography variant="body2" color="text.secondary">
            {guidance.suggested === 'NONE'
              ? 'Risco ocupacional baixo ou muito baixo: sugere-se não caracterizada.'
              : guidance.suggested
                ? 'Risco ocupacional alto ou muito alto: sugere-se insalubridade no grau permitido pelo cadastro do agente.'
                : guidance.level === 3
                  ? 'Risco ocupacional moderado: sem sugestão automática. Defina e fundamente o posicionamento técnico.'
                  : 'Sem orientação automática para esta classificação. Defina e fundamente o posicionamento técnico.'}{' '}
            A orientação não substitui as condições do enquadramento nem a
            análise de neutralização.
          </Typography>
          {diverges && (
            <Typography variant="body2" color="warning.main" role="alert">
              Revise a coerência entre a avaliação do risco ocupacional e o
              posicionamento técnico e fundamente a divergência.
            </Typography>
          )}
          <TextField
            select
            fullWidth
            size="small"
            label="Resultado técnico"
            disabled={disabled}
            value={invalidResult ? '' : conditions.professionalResult || ''}
            error={invalidResult}
            helperText={
              invalidResult
                ? 'O resultado registrado é incompatível com o cadastro do agente. Revise o posicionamento técnico.'
                : 'Graus disponíveis conforme o cadastro e o enquadramento normativo do agente.'
            }
            onChange={(e) =>
              onConditionsChange(
                withSuggestedText({
                  ...conditions,
                  professionalResult: e.target
                    .value as BiologicalConditions['professionalResult'],
                }),
              )
            }
          >
            {degrees.includes('MED') && (
              <MenuItem value="MED">Insalubridade em grau médio (20%)</MenuItem>
            )}
            {degrees.includes('MAX') && (
              <MenuItem value="MAX">
                Insalubridade em grau máximo (40%)
              </MenuItem>
            )}
            <MenuItem value="NONE">Não caracterizada</MenuItem>
          </TextField>
          <Typography
            variant="body2"
            color={suggestion.warning ? 'warning.main' : 'text.secondary'}
            role={suggestion.warning ? 'status' : undefined}
          >
            {suggestion.warning ||
              'Sugestão de texto baseada no enquadramento. Revise a fundamentação e a conclusão antes de confirmar o posicionamento técnico.'}
          </Typography>
          <SActionButton
            disabled={disabled || !suggestion.basis}
            onClick={() =>
              onConditionsChange({
                ...conditions,
                professionalBasis: suggestion.basis,
                professionalConclusion: suggestion.conclusion,
              })
            }
          >
            {conditions.professionalBasis?.trim() ||
            conditions.professionalConclusion?.trim()
              ? 'Substituir textos pela sugestão atual'
              : 'Preencher com sugestão'}
          </SActionButton>
          <Typography variant="caption" color="text.secondary">
            Os campos abaixo são livres e editáveis, mesmo sem sugestão. A
            sugestão só substitui um texto preenchido ao clicar no botão acima.
            Após mudar um critério, revise os textos já redigidos.
          </Typography>
          {(
            [
              'professionalBasis',
              'professionalConclusion',
              ...(diverges ? ['professionalDivergenceBasis' as const] : []),
            ] as const
          ).map((field) => (
            <TextField
              key={field + (showExposure ? 'draft' : conditions[field] || '')}
              fullWidth
              multiline
              minRows={2}
              size="small"
              required={field === 'professionalDivergenceBasis'}
              error={
                field === 'professionalDivergenceBasis' &&
                !conditions[field]?.trim()
              }
              label={
                field === 'professionalDivergenceBasis'
                  ? 'Justificativa da divergência em relação ao risco ocupacional'
                  : field === 'professionalBasis'
                    ? 'Fundamentação técnica própria'
                    : 'Conclusão técnica própria'
              }
              disabled={disabled}
              {...(showExposure
                ? { value: conditions[field] || '' }
                : { defaultValue: conditions[field] || '' })}
              inputProps={{ maxLength: 8000 }}
              onChange={
                showExposure
                  ? (e) =>
                      onConditionsChange({
                        ...conditions,
                        [field]: e.target.value,
                      })
                  : undefined
              }
              onBlur={(e) =>
                onConditionsChange({ ...conditions, [field]: e.target.value })
              }
            />
          ))}
        </>
      )}
      {showExposure && (
        <TextField
          select
          fullWidth
          size="small"
          label="Habitualidade da exposição"
          disabled={disabled}
          value={exposure || ''}
          onChange={(e) =>
            onExposureChange((e.target.value || null) as BiologicalExposure)
          }
        >
          <MenuItem value="">Não informada</MenuItem>
          <MenuItem value="HP">Habitual/Permanente</MenuItem>
          <MenuItem value="O">Ocasional</MenuItem>
          <MenuItem value="HI">Habitual/Intermitente</MenuItem>
        </TextField>
      )}
    </Stack>
  );
}
