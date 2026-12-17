import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useId, useState } from 'react';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, ButtonBase, Collapse, Tooltip, Typography } from '@mui/material';

import { INDICATOR_QUALITY_LEGEND_ITEMS } from '../../helpers/form-indicator-quality.util';

/**
 * Legenda explicativa da aba Indicadores (FRPS): faixas de percentual alinhadas
 * à interpretação visual já usada pelo sistema (score 0–1 → percentual arredondado).
 */
export const IndicatorsQualityLegend = ({ mode = 'indicators' }: { mode?: 'indicators' | 'charts' }) => {
  const isCharts = mode === 'charts';
  const [expanded, setExpanded] = useState(false);
  const explanationId = useId();

  return (
    <Box
      sx={{
        px: 0,
        py: { xs: 5, sm: 6 },
        backgroundColor: 'transparent',
        border: 0,
        boxShadow: 'none',
      }}
    >
      <ButtonBase
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-controls={explanationId}
        sx={{
          display: 'flex',
          width: '100%',
          justifyContent: 'flex-start',
          gap: 4,
          mb: 4,
          textAlign: 'left',
          borderRadius: 1,
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 4,
          },
        }}
      >
        <ChevronRightIcon
          fontSize="small"
          sx={{
            color: 'text.primary',
            mr: 4,
            transform: expanded ? 'rotate(90deg)' : 'none',
          }}
        />
        <Box sx={{ width: 36, height: 36, flexShrink: 0, display: 'flex', alignItems: 'center', color: 'text.primary' }}>
          <TuneOutlinedIcon sx={{ fontSize: 30 }} />
        </Box>
        <Typography variant="subtitle2" color="text.primary" fontWeight={600} fontSize={22}>
          {isCharts ? 'Como ler as respostas e as cores' : 'Como ler a pontuação dos indicadores'}
        </Typography>
      </ButtonBase>

      <Collapse in={!isCharts || expanded}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ lineHeight: 1.6, fontSize: 16 }}
          mb={2}
        >
          {isCharts
            ? 'O percentual mostra a participação de cada alternativa no total de respostas do gráfico. Exemplo: 30% em uma alternativa negativa significa que ela recebeu 30% das respostas; não é uma pontuação de qualidade.'
            : 'O percentual do indicador expressa uma pontuação normalizada de 0 a 100, calculada a partir dos valores das respostas. Exemplo: 30% equivale a 30 pontos, na faixa negativa; não significa que 30% das pessoas responderam negativamente.'}
        </Typography>
      </Collapse>
      <Collapse in={expanded} id={explanationId}>
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ lineHeight: 1.6, fontSize: 16, mb: 4 }}
        >
          {isCharts
            ? 'Nas perguntas avaliativas com valores de 1 a 5, as cores vão de muito negativo a muito positivo. O texto de cada alternativa informa a resposta representada. Nos gráficos de identificação, as cores apenas distinguem categorias, sem avaliar qualidade. Em questões de múltipla seleção, o total considera as alternativas selecionadas, e não o número de pessoas.'
            : 'Quanto maior a pontuação, mais favorável é o resultado. As faixas abaixo classificam a pontuação de cada pergunta, dimensão ou escala. Na distribuição geral, as quantidades e os percentuais mostram quantos indicadores estão em cada faixa, no nível selecionado; não são percentuais de respondentes.'}
        </Typography>
      </Collapse>
      <Collapse in={isCharts || expanded}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'stretch',
            gap: { xs: 2, sm: 3 },
            rowGap: 2,
          }}
        >
          {INDICATOR_QUALITY_LEGEND_ITEMS.map((item) => (
            <Box
              key={item.name}
              sx={{
                flex: '1 1 100px',
                minWidth: { xs: 'calc(50% - 8px)', sm: 100 },
                maxWidth: { sm: 160, md: 'none' },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 0.5,
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 14,
                    height: 14,
                    borderRadius: '4px',
                    flexShrink: 0,
                    backgroundColor: item.color,
                    boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)',
                  }}
                />
                <Typography
                  variant="caption"
                  fontSize={16}
                  fontWeight={600}
                  color="text.primary"
                >
                  {item.name}
                </Typography>
              </Box>
              <Typography
                variant="caption"
                fontSize={16}
                color="text.secondary"
                display="block"
              >
                {isCharts ? 'Categoria da resposta' : item.rangeLabel.replace('%', ' pontos')}
              </Typography>
            </Box>
          ))}
        </Box>
      </Collapse>
      {!expanded && !isCharts && (
        <Box
          role="group"
          aria-label="Pontuação do indicador: de 0 a 100 pontos, da condição mais crítica à mais favorável"
        >
          <Box
            aria-hidden
            sx={{
              width: '100%',
              height: 14,
              borderRadius: 999,
              background:
                'linear-gradient(90deg, #F44336 0%, #E87525 25%, #E3D800 50%, #96BC3D 75%, #229B61 100%)',
              boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
            }}
          />
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 4,
              mt: 2,
            }}
          >
            {[
              {
                text: '0 pontos · Mais crítico',
                emoji: '😟',
                label: 'Condição mais crítica',
              },
              {
                text: '100 pontos · Mais favorável',
                emoji: '😊',
                label: 'Condição mais favorável',
              },
            ].map((endpoint, index) => (
              <Tooltip
                key={endpoint.text}
                arrow
                placement="top"
                describeChild
                title={
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Box
                      component="span"
                      role="img"
                      aria-label={endpoint.label}
                      sx={{ display: 'block', fontSize: 52, lineHeight: 1.2 }}
                    >
                      {endpoint.emoji}
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2, fontWeight: 600 }}>
                      {endpoint.label}
                    </Typography>
                  </Box>
                }
                componentsProps={{
                  tooltip: { sx: { maxWidth: 260, p: 3, borderRadius: 2 } },
                }}
              >
                <Typography
                  component="span"
                  tabIndex={0}
                  color="text.primary"
                  sx={{
                    fontSize: '13px',
                    fontWeight: 700,
                    textAlign: index === 0 ? 'left' : 'right',
                    cursor: 'help',
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 3,
                    },
                  }}
                >
                  {endpoint.text}
                </Typography>
              </Tooltip>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};
