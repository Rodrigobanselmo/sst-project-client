import Restore from '@mui/icons-material/Restore';
import FormatAlignLeft from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenter from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRight from '@mui/icons-material/FormatAlignRight';
import FormatAlignJustify from '@mui/icons-material/FormatAlignJustify';
import VerticalAlignTop from '@mui/icons-material/VerticalAlignTop';
import VerticalAlignCenter from '@mui/icons-material/VerticalAlignCenter';
import VerticalAlignBottom from '@mui/icons-material/VerticalAlignBottom';
import {
  Divider,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { RiskInventoryColumnSetting } from '@v2/services/security/risk-inventory/risk-inventory.types';

export type InventoryAlignment = Pick<
  RiskInventoryColumnSetting,
  | 'alignment'
  | 'headerAlignment'
  | 'verticalAlignment'
  | 'headerVerticalAlignment'
>;

const horizontalOptions = [
  ['LEFT', 'À esquerda', FormatAlignLeft],
  ['CENTER', 'Centralizado', FormatAlignCenter],
  ['RIGHT', 'À direita', FormatAlignRight],
  ['JUSTIFY', 'Justificado', FormatAlignJustify],
] as const;
const verticalOptions = [
  ['TOP', 'Topo', VerticalAlignTop],
  ['CENTER', 'Meio', VerticalAlignCenter],
  ['BOTTOM', 'Base', VerticalAlignBottom],
] as const;

export function InventoryAlignmentControls({
  label,
  value,
  onChange,
  stackOnMobile = false,
}: {
  stackOnMobile?: boolean;
  label: string;
  value: InventoryAlignment;
  onChange: (value: InventoryAlignment) => void;
}) {
  return (
    <Stack
      direction={stackOnMobile ? { xs: 'column', sm: 'row' } : 'row'}
      divider={
        <Divider
          orientation="vertical"
          flexItem
          sx={
            stackOnMobile ? { display: { xs: 'none', sm: 'block' } } : undefined
          }
        />
      }
      sx={{
        gap: 6,
        alignItems: stackOnMobile
          ? { xs: 'flex-start', sm: 'center' }
          : 'center',
        overflowX: 'auto',
        py: 1,
      }}
    >
      {(['header', 'content'] as const).map((part) => {
        const horizontal = part === 'header' ? 'headerAlignment' : 'alignment';
        const vertical =
          part === 'header' ? 'headerVerticalAlignment' : 'verticalAlignment';
        const name = part === 'header' ? 'Título' : 'Conteúdo';
        return (
          <Stack
            key={part}
            direction="row"
            sx={{ gap: 3, alignItems: 'center', flexShrink: 0 }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 400, color: 'text.primary' }}
            >
              {name}
            </Typography>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={value[horizontal] ?? 'DEFAULT'}
              aria-label={`Alinhamento do ${name.toLowerCase()}: ${label}`}
              onChange={(_, next) =>
                next &&
                onChange({
                  ...value,
                  [horizontal]: next === 'DEFAULT' ? undefined : next,
                })
              }
              sx={alignmentButtonsSx}
            >
              <ToggleButton
                value="DEFAULT"
                aria-label={`Restaurar alinhamento do ${name.toLowerCase()}: ${label}`}
              >
                <Tooltip
                  arrow
                  title={`Restaurar o alinhamento original do ${name.toLowerCase()} desta coluna. A posição na célula permanece como está.`}
                >
                  <Restore sx={{ fontSize: 18 }} />
                </Tooltip>
              </ToggleButton>
              {horizontalOptions.map(([key, text, Icon]) => (
                <ToggleButton
                  key={key}
                  value={key}
                  aria-label={`${name}: ${text} — ${label}`}
                >
                  <Tooltip arrow title={text}>
                    <Icon sx={{ fontSize: 18 }} />
                  </Tooltip>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={value[vertical] ?? 'DEFAULT'}
              aria-label={`Posição do ${name.toLowerCase()} na célula: ${label}`}
              onChange={(_, next) =>
                next &&
                onChange({
                  ...value,
                  [vertical]: next === 'DEFAULT' ? undefined : next,
                })
              }
              sx={alignmentButtonsSx}
            >
              <ToggleButton
                value="DEFAULT"
                aria-label={`Restaurar posição do ${name.toLowerCase()}: ${label}`}
              >
                <Tooltip
                  arrow
                  title={`Restaurar a posição original do ${name.toLowerCase()} na célula. O alinhamento do texto permanece como está.`}
                >
                  <Restore sx={{ fontSize: 18 }} />
                </Tooltip>
              </ToggleButton>
              {verticalOptions.map(([key, text, Icon]) => (
                <ToggleButton
                  key={key}
                  value={key}
                  aria-label={`${name}: ${text} — ${label}`}
                >
                  <Tooltip arrow title={text}>
                    <Icon sx={{ fontSize: 18 }} />
                  </Tooltip>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Stack>
        );
      })}
    </Stack>
  );
}

const alignmentButtonsSx = {
  borderRadius: '999px',
  '& .MuiToggleButton-root': {
    color: 'text.primary',
    borderColor: 'divider',
    p: '4px',
    width: 28,
    height: 28,
    textTransform: 'none',
    '&.Mui-selected': {
      color: 'primary.contrastText',
      bgcolor: 'primary.main',
      '&:hover': { bgcolor: 'primary.main' },
    },
    '&:first-of-type': { borderRadius: '999px 0 0 999px' },
    '&:last-of-type': { borderRadius: '0 999px 999px 0' },
  },
};
