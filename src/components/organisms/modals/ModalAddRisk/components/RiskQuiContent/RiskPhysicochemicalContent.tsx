import { hostedNioshSource } from 'core/utils/hosted-niosh-sources';
import { Box, Link, TextField, Typography } from '@mui/material';
import { InputForm } from 'components/molecules/form/input';
import {
  parsePhysicochemicalProperties,
  PHYSICOCHEMICAL_FIELDS,
  PhysicochemicalKey,
} from 'core/utils/physicochemical-properties';
import { IUseAddRisk } from '../../hooks/useAddRisk';

export function RiskPhysicochemicalContent({
  riskData,
  watch,
  setValue,
  control,
  getValues,
  isCatalogReadOnly,
}: IUseAddRisk) {
  const properties = parsePhysicochemicalProperties(
    watch('physicochemicalProperties') ??
      riskData.json?.physicochemicalProperties,
  );
  const update = (key: PhysicochemicalKey, value: string) => {
    const current = parsePhysicochemicalProperties(
      getValues('physicochemicalProperties') ??
        riskData.json?.physicochemicalProperties,
    ) ?? { version: 1 as const, fields: {} };
    setValue(
      'physicochemicalProperties',
      {
        ...current,
        fields: {
          ...current.fields,
          [key]: { ...current.fields[key], value, edited: true },
        },
      },
      { shouldDirty: true, shouldValidate: true },
    );
  };
  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: 'repeat(2,minmax(0,1fr))',
            xl: 'repeat(3,minmax(0,1fr))',
          },
          gap: 10,
        }}
      >
        {(Object.keys(PHYSICOCHEMICAL_FIELDS) as PhysicochemicalKey[]).map(
          (key) => {
            const property = properties?.fields[key];
            const legacy =
              key === 'boilingPoint'
                ? 'pe'
                : key === 'vaporPressure'
                  ? 'pv'
                  : null;
            const sourceField = property?.entries?.[0]?.sourceField;
            const helper =
              ['physicalDescription', 'flammabilityClassification'].includes(
                key,
              ) && property?.value
                ? 'Fonte NIOSH; original disponível para conferência.'
                : property?.status === 'VARIANT_REVIEW_REQUIRED'
                  ? 'As variantes da fonte têm dados diferentes; confira os originais.'
                  : property?.entries?.some(
                        (e) => e.originalValue && e.originalValue !== '?',
                      )
                    ? `Original NIOSH: ${property.entries
                        .map((e) => e.originalValue)
                        .filter(Boolean)
                        .join(
                          ' / ',
                        )}${sourceField === 'Freezing Point' ? ' · ponto de congelamento.' : ''}`
                    : property
                      ? 'Não informado na fonte.'
                      : undefined;
            return (
              <Box
                key={key}
                sx={{
                  minWidth: 0,
                  ...([
                    'physicalDescription',
                    'flammabilityClassification',
                  ].includes(key) && { gridColumn: '1 / -1' }),
                }}
              >
                {legacy ? (
                  <InputForm
                    labelPosition="center"
                    name={legacy}
                    control={control}
                    setValue={setValue}
                    defaultValue={riskData[legacy]}
                    label={PHYSICOCHEMICAL_FIELDS[key]}
                    InputLabelProps={{ shrink: true }}
                    helperText={helper}
                    multiline
                    minRows={1}
                    maxRows={4}
                    size="small"
                  />
                ) : (
                  <TextField
                    fullWidth
                    label={PHYSICOCHEMICAL_FIELDS[key]}
                    value={property?.value ?? ''}
                    onChange={(e) => update(key, e.target.value)}
                    disabled={isCatalogReadOnly}
                    InputLabelProps={{ shrink: true }}
                    helperText={helper}
                    multiline
                    minRows={1}
                    maxRows={4}
                    size="small"
                  />
                )}
              </Box>
            );
          },
        )}
      </Box>
      {properties && (
        <Box component="details" sx={{ mt: 7, color: 'text.primary' }}>
          <Typography
            component="summary"
            sx={{ cursor: 'pointer', fontSize: 13, color: 'text.primary' }}
          >
            Conferir dados físico-químicos originais
          </Typography>
          <Box
            sx={{
              pl: { xs: 6, md: 8 },
              mt: 4,
              display: 'grid',
              gap: 4,
              minWidth: 0,
            }}
          >
            {(Object.keys(PHYSICOCHEMICAL_FIELDS) as PhysicochemicalKey[]).map(
              (key) => {
                const entries = properties.fields[key]?.entries;
                if (!entries?.length)
                  return (
                    <Typography
                      key={key}
                      sx={{
                        fontSize: 13,
                        color: 'text.secondary',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      <Box
                        component="span"
                        sx={{ fontWeight: 600, color: 'text.primary' }}
                      >
                        {PHYSICOCHEMICAL_FIELDS[key]}:{' '}
                      </Box>
                      Não informado na fonte.
                    </Typography>
                  );
                return entries.map((entry, index) => (
                  <Box
                    key={`${key}-${index}`}
                    sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                  >
                    <Typography
                      sx={{
                        fontSize: 13,
                        whiteSpace: 'pre-wrap',
                        color: 'text.secondary',
                      }}
                    >
                      <Box
                        component="span"
                        sx={{ fontWeight: 600, color: 'text.primary' }}
                      >
                        {PHYSICOCHEMICAL_FIELDS[key]}:{' '}
                      </Box>
                      {entry.originalValue ?? 'Não informado na fonte.'}
                    </Typography>
                    <Link
                      href={hostedNioshSource(
                        entry.sourceUrl,
                        entry.sourceField,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ display: 'block', fontSize: 13, lineHeight: 1.4 }}
                    >
                      Fonte NIOSH — {entry.sourceField}
                    </Link>
                  </Box>
                ));
              },
            )}
          </Box>
        </Box>
      )}
    </>
  );
}
