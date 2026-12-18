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
          position: 'relative',
          '&&': { borderRadius: '0 !important', borderTop: '0 !important' },
          '&::before': {
            content: expanded ? '""' : 'none',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            borderRadius: 0,
            backgroundColor: 'text.secondary',
            pointerEvents: 'none',
          },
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

      <Collapse in={expanded}>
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
      <Collapse in={true}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'stretch',
            gap: { xs: 2, sm: 3 },
            rowGap: 2,
            mt: 8,
            mb: 4,
          }}
        >
          {INDICATOR_QUALITY_LEGEND_ITEMS.map((item) => (
            <Box
              key={item.name}
              sx={{
                flex: '1 1 180px',
                minWidth: { xs: 'calc(50% - 8px)', sm: 100 },
                maxWidth: 'none',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  gap: 5,
                  mb: 2,
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: '100%',
                    height: 18,
                    borderRadius: '4px',
                    flexShrink: 0,
                    backgroundColor: item.color,
                    boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)',
                  }}
                />
                <Typography
                  variant="caption"
                  fontSize={22}
                  fontWeight={600}
                  color="text.primary"
                >
                  {item.name}
                </Typography>
              </Box>
              {(isCharts || expanded) && (
                <Typography
                variant="caption"
                fontSize={20}
                color="text.primary"
                display="block"
              >
                  {isCharts ? 'Categoria da resposta' : item.rangeLabel.replace('%', ' pontos')}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Collapse>

      {!isCharts && expanded && (
        <Box
          role="group"
          aria-label="Pontuação do indicador: de 0 a 100 pontos, da condição mais crítica à mais favorável"
        >
          <Box
            aria-hidden
            sx={{
              width: '100%',
              height: 18,
              borderRadius: '4px',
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
                text: 'Mais crítico',
                emoji: '😟',
                label: 'Condição mais crítica',
              },
              {
                text: 'Mais favorável',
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
                    <Typography variant="body2" color="text.primary" sx={{ mt: 2, fontWeight: 600 }}>
                      {endpoint.label}
                    </Typography>
                  </Box>
                }
                componentsProps={{
                  tooltip: { sx: { maxWidth: 260, p: 3, borderRadius: 2, backgroundColor: 'background.paper', color: 'text.primary', border: '1px solid', borderColor: 'divider' } },
                  arrow: { sx: { color: 'background.paper' } },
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
