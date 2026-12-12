import { parseLimitSpecifications } from 'core/utils/limit-specifications';
import {
  defaultToleranceStatus,
  parseToleranceProfile,
} from 'core/utils/risk-tolerance-profile';
import { Box, Link, MenuItem, TextField, Typography } from '@mui/material';
import { IUseAddRisk } from '../../hooks/useAddRisk';
import { OccupationalLimitSearchButton } from '../RiskQuiContent/OccupationalLimitSearchButton';
import { RiskChemicalLimits } from '../RiskQuiContent/RiskChemicalLimits';
import { RiskEditorBlock } from './RiskEditorBlock';

const limitFields = [
  'nr15lt',
  'twa',
  'stel',
  'acgihCeiling',
  'nioshRel',
  'nioshStel',
  'nioshCeiling',
  'ipvs',
  'oshaPel',
  'oshaStel',
  'oshaCeiling',
  'aihaWeel',
  'aihaWeelStel',
  'aihaWeelCeiling',
] as const;

export function RiskToleranceLimits(props: IUseAddRisk) {
  const { riskData, type, watch, setValue } = props;
  const values = watch();
  const profile = parseToleranceProfile(riskData.json?.toleranceLimits);
  const hasCriteria = Boolean(profile?.criteria.length);
  const hasLimits =
    hasCriteria ||
    Object.values(
      parseLimitSpecifications(
        values.limitSpecifications ?? riskData.json?.limitSpecifications,
      )?.fields ?? {},
    ).some(
      (spec) =>
        spec &&
        spec.values.some((value) => value.value.trim() && value.unit.trim()),
    ) ||
    limitFields.some(
      (field) => String(values[field] ?? riskData[field] ?? '').trim() !== '',
    );
  const status = hasLimits
    ? 'REGISTERED'
    : (values.toleranceLimitsStatus ??
          riskData.json?.toleranceLimitsStatus ??
          defaultToleranceStatus(type)) === 'NOT_APPLICABLE'
      ? 'NOT_APPLICABLE'
      : 'NOT_INFORMED';

  return (
    <RiskEditorBlock
      title="Limites de tolerância"
      dividerBefore
      toolbar={
        type === 'QUI' && !props.isCatalogReadOnly ? (
          <OccupationalLimitSearchButton
            riskData={riskData}
            setRiskData={props.setRiskData}
            setValue={setValue}
            getValues={props.getValues}
            watch={watch}
            disabled={status === 'NOT_APPLICABLE'}
          />
        ) : undefined
      }
    >
      <Box sx={{ maxWidth: 440 }}>
        <TextField
          select
          disabled={props.isCatalogReadOnly}
          fullWidth
          size="small"
          label="Situação dos limites"
          InputLabelProps={{ shrink: true }}
          value={status}
          onChange={(event) => {
            const nextStatus = event.target.value;
            setValue('toleranceLimitsStatus', nextStatus, {
              shouldDirty: true,
            });
          }}
          helperText={
            hasLimits
              ? hasCriteria
                ? 'Critério de referência cadastrado no catálogo. A avaliação do posto deve considerar as condições de aplicação.'
                : 'Há limites preenchidos. Para marcar como não aplicável, revise e remova os valores primeiro.'
              : undefined
          }
        >
          <MenuItem value={hasLimits ? 'REGISTERED' : 'NOT_INFORMED'}>
            {hasCriteria
              ? 'Critério cadastrado'
              : hasLimits
                ? 'Limite cadastrado'
                : 'Não informado'}
          </MenuItem>
          <MenuItem value="NOT_APPLICABLE" disabled={hasLimits}>
            Não aplicável
          </MenuItem>
        </TextField>
      </Box>
      {status === 'NOT_APPLICABLE' ? (
        <Typography color="text.secondary" sx={{ mt: 6 }}>
          {profile?.reason ||
            'Não aplicável como limite quantitativo. A avaliação qualitativa e a prevenção continuam necessárias.'}
        </Typography>
      ) : hasCriteria ? (
        <Box sx={{ mt: 8 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 8,
            }}
          >
            {profile!.criteria.map((criterion) => (
              <Box key={criterion.parameter} sx={{ minWidth: 0 }}>
                <Typography variant="body2" color="text.secondary">
                  {criterion.parameter}
                </Typography>
                <Typography sx={{ fontWeight: 600, mt: 1 }}>
                  {criterion.value}
                </Typography>
                <Link
                  href={criterion.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ display: 'inline-block', mt: 2, fontSize: 13 }}
                >
                  {criterion.reference}
                </Link>
                {criterion.conditions && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 2 }}
                  >
                    {criterion.conditions}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
          {profile?.note && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 6 }}>
              {profile.note}
            </Typography>
          )}
        </Box>
      ) : type === 'QUI' ? (
        <RiskChemicalLimits {...props} />
      ) : (
        <Typography color="text.secondary" sx={{ mt: 6 }}>
          Limites de tolerância não informados para este agente.
        </Typography>
      )}
    </RiskEditorBlock>
  );
}
