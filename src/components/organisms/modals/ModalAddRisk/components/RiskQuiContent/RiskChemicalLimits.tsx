import { hostedNioshSource } from 'core/utils/hosted-niosh-sources';
import {
  Box,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from '@mui/material';
import { SInput } from 'components/atoms/SInput';
import {
  getExposureLimitEvidence,
  getExposureLimitHelper,
} from './risk-exposure-limit-evidence.util';
import SFlex from 'components/atoms/SFlex';
import { InputForm } from 'components/molecules/form/input';
import { extractRiskFactorIpvsMeta } from 'core/utils/extract-risk-factor-ipvs-meta.util';
import { LimitSpecificationEditor } from './LimitSpecificationEditor';
import { NioshAdditionalFields } from './NioshAdditionalFields';
import { IUseAddRisk } from '../../hooks/useAddRisk';

const limitRowSx = {
  flexWrap: 'wrap',
  gap: 8,
  '& > div': { flex: '1 1 220px', minWidth: 0, maxWidth: '100%' },
} as const;

const limitHelperTeto = 'utilizar "T" para indicar TETO';

export function RiskChemicalLimits(editor: IUseAddRisk) {
  const { riskData, control, setValue, watch } = editor;
  const evidence = getExposureLimitEvidence(riskData.json);
  const values = watch();
  const limitHelper = (
    field:
      | 'nioshRel'
      | 'nioshStel'
      | 'nioshCeiling'
      | 'oshaPel'
      | 'oshaStel'
      | 'oshaCeiling',
  ) =>
    getExposureLimitHelper(
      evidence,
      field,
      values[field] ?? riskData[field],
      values.unit ?? riskData.unit,
    );
  const ipvsMeta = extractRiskFactorIpvsMeta(riskData.json);
  const ipvsUnitLabel = ipvsMeta?.unit || '';
  return (
    <>
      <Typography
        color="text.primary"
        variant="subtitle2"
        sx={{ mt: 8, mb: 4, fontWeight: 400 }}
      >
        Limites NR-15
      </Typography>
      <SFlex mt={4} sx={limitRowSx}>
        <Box>
          <LimitSpecificationEditor
            field="nr15lt"
            label="NR-15 LT"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.nr15lt}
              label="NR-15 LT"
              control={control}
              placeholder={'valor...'}
              name="nr15lt"
              size="small"
              helperText={limitHelperTeto}
            />
          </LimitSpecificationEditor>
        </Box>
      </SFlex>

      <Typography
        color="text.primary"
        variant="subtitle2"
        sx={{ mt: 8, mb: 4, fontWeight: 400 }}
      >
        Limites ACGIH
      </Typography>
      <SFlex mt={4} sx={limitRowSx}>
        <Box>
          <LimitSpecificationEditor
            field="twa"
            label="ACGIH TWA"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.twa}
              label="ACGIH TWA"
              control={control}
              placeholder={'valor...'}
              name="twa"
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="stel"
            label="ACGIH STEL"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.stel}
              label="ACGIH STEL"
              control={control}
              placeholder={'valor...'}
              name="stel"
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="acgihCeiling"
            label="ACGIH Ceiling"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.acgihCeiling}
              label="ACGIH Ceiling"
              control={control}
              placeholder={'valor...'}
              name="acgihCeiling"
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
      </SFlex>

      <Typography
        color="text.primary"
        variant="subtitle2"
        sx={{ mt: 8, mb: 4, fontWeight: 400 }}
      >
        Limites NIOSH
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mb: 1 }}
      >
        A pesquisa de limites preenche apenas campos vazios (NIOSH/OSHA/IPVS).
        ACGIH, NR-15 e AIHA não são pesquisados automaticamente.
      </Typography>
      <SFlex mt={4} sx={limitRowSx}>
        <Box>
          <LimitSpecificationEditor
            field="nioshRel"
            label="NIOSH REL — TWA"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.nioshRel}
              label="NIOSH REL — TWA"
              control={control}
              placeholder={'valor...'}
              name="nioshRel"
              helperText={limitHelper('nioshRel')}
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="nioshStel"
            label="NIOSH STEL"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.nioshStel}
              label="NIOSH STEL"
              control={control}
              placeholder={'valor...'}
              name="nioshStel"
              helperText={limitHelper('nioshStel')}
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="nioshCeiling"
            label="NIOSH Ceiling"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.nioshCeiling}
              label="NIOSH Ceiling"
              control={control}
              placeholder={'valor...'}
              name="nioshCeiling"
              helperText={limitHelper('nioshCeiling')}
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
      </SFlex>
      <SFlex mt={4} gap={8} alignItems="flex-start" sx={limitRowSx}>
        <Box flex={1}>
          <InputForm
            labelPosition="center"
            setValue={setValue}
            defaultValue={riskData.ipvs}
            label="NIOSH IDLH / IPVS"
            control={control}
            placeholder={'valor...'}
            name="ipvs"
            size="small"
            InputProps={
              ipvsUnitLabel
                ? {
                    endAdornment: (
                      <InputAdornment position="end">
                        {ipvsUnitLabel}
                      </InputAdornment>
                    ),
                  }
                : undefined
            }
            helperText={
              ipvsUnitLabel && riskData.unit && riskData.unit !== ipvsUnitLabel
                ? `Unidade dos OELs: ${riskData.unit}`
                : undefined
            }
          />
        </Box>
        {ipvsMeta?.reference ? (
          <Box width={220}>
            <TextField
              label="Referência"
              value={ipvsMeta.reference}
              size="small"
              fullWidth
              InputProps={{ readOnly: true }}
              helperText={ipvsMeta.origin || undefined}
            />
          </Box>
        ) : null}
      </SFlex>

      <NioshAdditionalFields riskData={riskData} group="idlh" />
      <Typography
        color="text.primary"
        variant="subtitle2"
        sx={{ mt: 8, mb: 4, fontWeight: 400 }}
      >
        Limites OSHA
      </Typography>
      <SFlex mt={4} sx={limitRowSx}>
        <Box>
          <LimitSpecificationEditor
            field="oshaPel"
            label="OSHA PEL — TWA"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.oshaPel}
              label="OSHA PEL — TWA"
              control={control}
              placeholder={'valor...'}
              name="oshaPel"
              helperText={limitHelper('oshaPel')}
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="oshaStel"
            label="OSHA STEL"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.oshaStel}
              label="OSHA STEL"
              control={control}
              placeholder={'valor...'}
              name="oshaStel"
              helperText={limitHelper('oshaStel')}
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="oshaCeiling"
            label="OSHA Ceiling"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.oshaCeiling}
              label="OSHA Ceiling"
              control={control}
              placeholder={'valor...'}
              name="oshaCeiling"
              helperText={limitHelper('oshaCeiling')}
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
      </SFlex>

      {evidence && (
        <Box mt={8} sx={{ minWidth: 0 }}>
          {evidence.reviewRequired && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Há expressões da fonte que exigem revisão de unidade, fração ou
              condição. Consulte os limites originais abaixo.
            </Typography>
          )}
          <Box component="details">
            <Typography
              component="summary"
              sx={{ cursor: 'pointer', fontSize: 13, color: 'text.primary' }}
            >
              Conferir limites originais — NIOSH/OSHA
            </Typography>
            {evidence.entries.map((entry, index) => (
              <Box key={index} mt={8}>
                <SInput
                  fullWidth
                  labelPosition="center"
                  label={
                    evidence.entries.length > 1
                      ? `Limites da fonte — variante ${index + 1}`
                      : 'Limites da fonte — NIOSH/OSHA'
                  }
                  InputLabelProps={{ shrink: true }}
                  InputProps={{ readOnly: true }}
                  multiline
                  minRows={4}
                  maxRows={16}
                  value={entry.text}
                  size="small"
                />
                {entry.url && (
                  <Link
                    href={hostedNioshSource(entry.url, 'Exposure Limits')}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: 'block', mt: 3, fontSize: 13 }}
                  >
                    Consultar fonte no NIOSH Pocket Guide
                  </Link>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      )}
      <Typography
        color="text.primary"
        variant="subtitle2"
        sx={{ mt: 8, mb: 4, fontWeight: 400 }}
      >
        Limites AIHA
      </Typography>
      <SFlex mt={4} sx={limitRowSx}>
        <Box>
          <LimitSpecificationEditor
            field="aihaWeel"
            label="AIHA WEEL"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.aihaWeel}
              label="AIHA WEEL"
              control={control}
              placeholder={'valor...'}
              name="aihaWeel"
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="aihaWeelStel"
            label="AIHA WEEL-STEL"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.aihaWeelStel}
              label="AIHA WEEL-STEL"
              control={control}
              placeholder={'valor...'}
              name="aihaWeelStel"
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
        <Box>
          <LimitSpecificationEditor
            field="aihaWeelCeiling"
            label="AIHA WEEL-C"
            editor={editor}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              defaultValue={riskData.aihaWeelCeiling}
              label="AIHA WEEL-C"
              control={control}
              placeholder={'valor...'}
              name="aihaWeelCeiling"
              size="small"
            />
          </LimitSpecificationEditor>
        </Box>
      </SFlex>
    </>
  );
}
