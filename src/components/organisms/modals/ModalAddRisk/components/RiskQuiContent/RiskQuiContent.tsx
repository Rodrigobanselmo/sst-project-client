import { hostedNioshSource } from 'core/utils/hosted-niosh-sources';
import React, { FC } from 'react';

import { Box, Link, Typography } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SInput } from 'components/atoms/SInput';
import { InputForm } from 'components/molecules/form/input';

import { getRiskRespiratoryRecommendations } from './risk-respiratory-recommendations.util';

import { IUseAddRisk } from '../../hooks/useAddRisk';

export const RiskQuiContent: FC<{ children?: any } & IUseAddRisk> = ({
  riskData,
  control,
  setValue,
}) => {
  const recommendations = getRiskRespiratoryRecommendations(riskData.json);
  const hasVariants = recommendations.length > 1;
  const translated =
    recommendations.length > 0 &&
    recommendations.every((item) => item.translated);
  const recommendationText = recommendations
    .map((item, index) =>
      hasVariants ? `Variante ${index + 1}\n${item.text}` : item.text,
    )
    .join('\n\n');
  const originalText = recommendations
    .map((item, index) =>
      hasVariants
        ? `Variante ${index + 1} — ${item.name}\n${item.originalText}`
        : item.originalText,
    )
    .join('\n\n');

  return (
    <>
      <SFlex mt={8}>
        <Box>
          <InputForm
            labelPosition="center"
            setValue={setValue}
            defaultValue={riskData.breather}
            label="Respirador/Filtro"
            control={control}
            placeholder={'...'}
            name="breather"
            size="small"
          />
        </Box>
        <Box>
          <InputForm
            labelPosition="center"
            setValue={setValue}
            defaultValue={riskData.fraction}
            label="Fração"
            control={control}
            placeholder={'...'}
            name="fraction"
            size="small"
          />
        </Box>
      </SFlex>
      <Box mt={8}>
        <InputForm
          labelPosition="center"
          setValue={setValue}
          defaultValue={riskData.coments}
          label="Guia da 3M"
          InputLabelProps={{ shrink: true }}
          multiline
          minRows={3}
          control={control}
          placeholder="Informações do guia da 3M..."
          name="coments"
          size="small"
        />
      </Box>
      <Box mt={10} sx={{ minWidth: 0 }}>
        <SInput
          fullWidth
          labelPosition="center"
          label="Recomendações respiratórias — NIOSH/OSHA"
          InputLabelProps={{ shrink: true }}
          InputProps={{ readOnly: true }}
          multiline
          minRows={recommendationText ? 6 : 2}
          maxRows={18}
          value={recommendationText}
          placeholder="Não há recomendações NIOSH/OSHA importadas para este agente."
          size="small"
          helperText={
            recommendationText
              ? `${translated ? 'Tradução em português; original em inglês disponível abaixo.' : 'Texto original em inglês; tradução não disponível para esta versão.'} ${hasVariants ? 'Há variantes na fonte; confirme a aplicável ao agente antes de utilizar no PPR.' : 'Referência para avaliação no PPR.'}`
              : undefined
          }
        />
        {recommendations.some((item) => item.translated) && (
          <Box component="details" sx={{ mt: 5 }}>
            <Typography
              component="summary"
              sx={{ cursor: 'pointer', color: 'text.primary', fontSize: 13 }}
            >
              Conferir original em inglês
            </Typography>
            <Box mt={8}>
              <SInput
                fullWidth
                labelPosition="center"
                label="Original em inglês — NIOSH/OSHA"
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: true }}
                multiline
                minRows={6}
                maxRows={18}
                value={originalText}
                size="small"
              />
            </Box>
          </Box>
        )}
        {recommendations.map(
          (item, index) =>
            item.url && (
              <Link
                key={`${item.url}-${index}`}
                href={hostedNioshSource(item.url, 'Respirator Recommendations')}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: 'block',
                  mt: 3,
                  fontSize: 13,
                  overflowWrap: 'anywhere',
                }}
              >
                {hasVariants
                  ? `Fonte NIOSH: ${item.name}`
                  : 'Consultar fonte no NIOSH Pocket Guide'}
              </Link>
            ),
        )}
      </Box>
    </>
  );
};
