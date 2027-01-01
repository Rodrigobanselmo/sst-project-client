import React from 'react';
import {
  Alert,
  Box,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';
import type { calculateHeat } from 'core/utils/heat-assessment';
import { heatAttention } from './heat-review';
import { HeatResultSummary, reviewStamp } from './HeatResultSummary';
export function HeatProfessionalReview({
  data,
  setData,
  result: r,
  select,
  technical,
  technicalAllowed,
  legalAllowed,
  legalPending,
  readOnly,
}: Pick<IUseModalQuantity, 'data' | 'setData'> & {
  result: ReturnType<typeof calculateHeat>;
  select: (step: number, id: string) => void;
  technical: boolean;
  technicalAllowed: boolean;
  legalAllowed: boolean;
  legalPending: boolean;
  readOnly: boolean;
}) {
  const a = data.heatAssessment!;
  const prior = data.professionalReview;
  const original = data.heatOriginalMeasurement;
  const alerts = heatAttention(a, r);
  const state = (checked: boolean, pending: boolean, saved: boolean) =>
    checked
      ? pending
        ? 'Marcada para salvar'
        : 'Confirmada'
      : saved
        ? 'Retirada ao salvar'
        : 'Não confirmada';
  const changed =
    prior?.notes !== undefined
      ? prior.notes !== data.heatProfessionalNotes
      : !!data.heatProfessionalNotes;
  return (
    <Stack spacing={5}>
      <Box
        sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}
        role="status"
      >
        <Typography fontWeight={700}>
          Revisão técnica ·{' '}
          {state(
            technical,
            data.heatTechnicalAction === 'CONFIRM',
            !!prior?.audit,
          )}
        </Typography>
        {technical &&
          data.heatTechnicalAction === 'KEEP' &&
          reviewStamp(data, prior?.audit) && (
            <Typography variant="body2">
              {reviewStamp(data, prior?.audit)}
            </Typography>
          )}
        <Typography fontWeight={700}>
          Adoção da conclusão da NR-15 ·{' '}
          {state(a.reviewed, legalPending, !!original?.heatReviewAudit)}
        </Typography>
        {a.reviewed && !legalPending && (
          <Typography variant="body2">
            {reviewStamp(data, original?.heatReviewAudit)}
          </Typography>
        )}
      </Box>
      <HeatResultSummary result={r} select={select} />
      {alerts.length > 0 && (
        <Alert severity="warning">
          <Typography fontWeight={700}>Pontos de atenção técnica</Typography>
          {alerts.map(({ message, id }) => (
            <Typography key={id + message}>{message}</Typography>
          ))}
          <SActionButton
            appearance="glass"
            onClick={() => select(3, 'pending')}
          >
            Consultar pontos de atenção em 4.1
          </SActionButton>
        </Alert>
      )}
      <HeatDeclarations {...{ data, setData, technical, technicalAllowed, legalAllowed, readOnly }} />
      <Box>
        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Observações do responsável técnico (opcional)"
          value={data.heatProfessionalNotes}
          inputProps={{ maxLength: 4000, readOnly }}
          helperText={
            readOnly
              ? undefined
              : 'Registre limitações e justificativas. Alterar estas observações exige nova confirmação técnica. ' +
                data.heatProfessionalNotes.length +
                ' / 4.000'
          }
          onChange={(e) => {
            const notes = e.target.value;
            setData((old) => ({
              ...old,
              heatProfessionalNotes: notes,
              heatTechnicalAction: old.professionalReview?.audit
                ? 'CLEAR'
                : 'KEEP',
            }));
          }}
        />
        {changed ? (
          <Typography variant="caption">Alterações ainda não salvas</Typography>
        ) : (
          prior?.notesAudit && (
            <Typography variant="caption">
              {reviewStamp(data, prior.notesAudit)}
            </Typography>
          )
        )}
      </Box>
      <Typography variant="body2">
        A revisão técnica não adota a conclusão da NR-15. É possível salvar a
        ficha sem confirmar as declarações. Confira os vínculos em 4.3 e
        formalize as decisões em 4.4. Vincular a ficha não transfere o resultado
        para a avaliação de risco.
      </Typography>
    </Stack>
  );
}

export function HeatDeclarations({
  data, setData, technical, technicalAllowed, legalAllowed, readOnly,
}: Pick<IUseModalQuantity, 'data' | 'setData'> & {
  technical: boolean;
  technicalAllowed: boolean;
  legalAllowed: boolean;
  readOnly: boolean;
}) {
  const a = data.heatAssessment!;
  return (
      <Box>
        <Typography variant="h6">
          <Box component="strong" sx={{ color: 'primary.main' }}>
            Declarações independentes
          </Box>
        </Typography>
        <FormControlLabel
          control={
            <SCircularCheckbox
              disabled={readOnly || (!technical && !technicalAllowed)}
              checked={technical}
              onChange={(e) => {
                const checked = e.target.checked;
                setData((old) => ({
                  ...old,
                  heatTechnicalAction: checked
                    ? 'CONFIRM'
                    : old.professionalReview?.audit
                      ? 'CLEAR'
                      : 'KEEP',
                }));
              }}
            />
          }
          label="Revisei a coleta, as condições de exposição, a memória de cálculo e os resultados da NR-9 e da NHO 06, incluindo os pontos de atenção aplicáveis."
        />
        <FormControlLabel
          control={
            <SCircularCheckbox
              disabled={readOnly || (!a.reviewed && !legalAllowed)}
              checked={a.reviewed}
              onChange={(e) => {
                const checked = e.target.checked;
                setData((old) => ({
                  ...old,
                  heatAssessment: {
                    ...old.heatAssessment!,
                    reviewed: checked,
                    nr15ReviewEdition: checked && a.clothing === 'POLYOLEFIN' ? 2017 : undefined,
                  },
                }));
              }}
            />
          }
          label="Revisei os elementos da avaliação e adoto a conclusão sobre insalubridade por calor do Anexo 3 da NR-15 para as condições examinadas."
        />
        {!technicalAllowed && (
          <Typography variant="body2">
            Confira as pendências da coleta e do contexto técnico em 4.1.
          </Typography>
        )}
        {!legalAllowed && (
          <Typography variant="body2">
            Confira a identificação, a data quando exigida e as pendências da
            NR-15 antes de adotar a conclusão.
          </Typography>
        )}
      </Box>
  );
}
