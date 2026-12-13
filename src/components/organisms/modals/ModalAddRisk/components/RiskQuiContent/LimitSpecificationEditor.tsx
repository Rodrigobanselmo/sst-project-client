import { hostedNioshSource } from 'core/utils/hosted-niosh-sources';
import { ReactNode } from 'react';
import { Box, Link, MenuItem, TextField, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  emptyLimitSpecification,
  completeLimitValue,
  FRACTIONS,
  LimitField,
  Fraction,
  LimitSpecification,
  parseLimitSpecifications,
} from 'core/utils/limit-specifications';
import { IUseAddRisk } from '../../hooks/useAddRisk';

export function LimitSpecificationEditor({
  field,
  label,
  editor,
  children,
}: {
  field: LimitField;
  label: string;
  editor: IUseAddRisk;
  children: ReactNode;
}) {
  const {
    riskData,
    watch,
    setValue,
    getValues,
    getFieldState,
    isCatalogReadOnly,
  } = editor;
  const draft = watch('limitSpecifications');
  const specs = parseLimitSpecifications(
    draft ?? riskData.json?.limitSpecifications,
  ) ?? { version: 1 as const, fields: {} };
  const spec = specs.fields[field] ?? emptyLimitSpecification();
  const update = (next: LimitSpecification) => {
    const current = parseLimitSpecifications(
      getValues('limitSpecifications') ?? riskData.json?.limitSpecifications,
    ) ?? { version: 1 as const, fields: {} };
    setValue(
      'limitSpecifications',
      { ...current, fields: { ...current.fields, [field]: next } },
      { shouldDirty: true, shouldValidate: true },
    );
  };
  const primary = String(watch(field) ?? riskData[field] ?? '').trim();
  const primaryVisible = Boolean(primary) || !spec.values.length;
  const fraction = (
    value: Fraction,
    onChange: (v: Fraction) => void,
    labelText = 'Fração / forma de exposição',
  ) => (
    <TextField
      select
      fullWidth
      size="small"
      label={labelText}
      value={value}
      disabled={isCatalogReadOnly}
      InputLabelProps={{ shrink: true }}
      onChange={(e) => onChange(e.target.value as Fraction)}
    >
      {Object.entries(FRACTIONS).map(([code, name]) => (
        <MenuItem key={code} value={code}>
          {name}
        </MenuItem>
      ))}
    </TextField>
  );
  const add = () =>
    update({
      ...spec,
      values: [
        ...spec.values,
        {
          value: '',
          unit: String(watch('unit') ?? riskData.unit ?? ''),
          fraction: 'UNSPECIFIED',
          notes: '',
        },
      ],
    });
  return (
    <Box sx={{ minWidth: 0 }}>
      {primaryVisible ? (
        <>
          {children}
          <Box mt={6}>
            {fraction(spec.fraction, (v) => update({ ...spec, fraction: v }))}
          </Box>
        </>
      ) : (
        <Typography sx={{ fontWeight: 600, fontSize: 14, mb: 6 }}>
          {label} — valores por fração / forma de exposição
        </Typography>
      )}
      {spec.values.map((row, index) => {
        const change = (patch: Partial<typeof row>) => {
          const next = { ...row, ...patch };
          if (
            ['value', 'unit', 'fraction'].some(
              (key) =>
                key in patch &&
                patch[key as keyof typeof patch] !==
                  row[key as keyof typeof row],
            )
          ) {
            delete next.sourceUrl;
            delete next.originalText;
          }
          update({
            ...spec,
            values: spec.values.map((v, i) => (i === index ? next : v)),
          });
        };
        return (
          <Box key={index} sx={{ mt: 8, minWidth: 0 }}>
            {primaryVisible && (
              <Typography sx={{ fontSize: 13, mb: 5, color: 'text.secondary' }}>
                Valor específico por fração / forma de exposição {index + 1}
              </Typography>
            )}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'minmax(0,1fr)',
                  sm: 'minmax(0,1fr) minmax(0,1fr)',
                },
                gap: 6,
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="Valor"
                InputLabelProps={{ shrink: true }}
                value={row.value}
                disabled={isCatalogReadOnly}
                onChange={(e) => change({ value: e.target.value })}
              />
              <TextField
                fullWidth
                size="small"
                label="Unidade"
                InputLabelProps={{ shrink: true }}
                value={row.unit}
                disabled={isCatalogReadOnly}
                onChange={(e) => change({ unit: e.target.value })}
              />
            </Box>
            <Box mt={6}>
              {fraction(
                row.fraction,
                (v) => change({ fraction: v }),
                `Fração / forma do valor ${index + 1}`,
              )}
            </Box>
            {row.notes && (
              <Box component="details" sx={{ mt: 5 }}>
                <Typography
                  component="summary"
                  sx={{ cursor: 'pointer', fontSize: 12 }}
                >
                  Condições e ressalvas da fonte
                </Typography>
                <Typography
                  sx={{ fontSize: 12, mt: 4, whiteSpace: 'pre-line' }}
                >
                  {row.notes}
                </Typography>
              </Box>
            )}
            {row.sourceUrl && (
              <Link
                href={hostedNioshSource(row.sourceUrl, 'Exposure Limits')}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'block', mt: 3, fontSize: 12 }}
              >
                Fonte NIOSH Pocket Guide
              </Link>
            )}
            {!isCatalogReadOnly && (
              <SActionButton
                size="small"
                onClick={() =>
                  update({
                    ...spec,
                    values: spec.values.filter((_, i) => i !== index),
                  })
                }
                sx={{ mt: 3 }}
              >
                Remover este valor
              </SActionButton>
            )}
          </Box>
        );
      })}
      {!isCatalogReadOnly && spec.values.length < 20 && (
        <Box component="details" sx={{ mt: 5 }}>
          <Typography
            component="summary"
            sx={{ cursor: 'pointer', fontSize: 12, color: 'text.secondary' }}
          >
            Adicionar valor por fração / forma
          </Typography>
          <SActionButton size="small" onClick={add} sx={{ mt: 4 }}>
            Adicionar valor específico
          </SActionButton>
        </Box>
      )}
      {getFieldState('limitSpecifications').error &&
        spec.values.some((row) => !completeLimitValue(row)) && (
          <Typography color="error.main" sx={{ fontSize: 12, mt: 4 }}>
            {getFieldState('limitSpecifications').error?.message}
          </Typography>
        )}
    </Box>
  );
}
