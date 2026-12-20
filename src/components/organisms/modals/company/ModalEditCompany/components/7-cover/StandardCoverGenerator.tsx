import { useEffect, useState } from 'react';
import { Box, Alert, TextField } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SText from 'components/atoms/SText';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import {
  CoverCutout,
  coverTitleColor,
  standardCoverFile,
  standardCoverLayout,
  standardCoverSvg,
  validCoverColor,
} from './standard-cover';

export function StandardCoverGenerator({
  companyId,
  companyName,
  logoUrl,
  onApply,
}: {
  companyId: string;
  companyName: string;
  logoUrl?: string;
  onApply: (
    file: File,
    values: ReturnType<typeof standardCoverLayout> & { titleColor: string },
  ) => void;
}) {
  const [colors, setColors] = useState<string[]>([]);
  const [color, setColor] = useState('#FFFFFF');
  const [cutout, setCutout] = useState<CoverCutout>('alternating');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(
        `${ApiRoutesEnum.DOCUMENT_COVER.replace(':companyId', companyId)}/suggested-colors`,
      )
      .then(({ data }) => {
        if (!active) return;
        setColors(data.colors);
        if (data.colors.length) setColor(data.colors[0]);
      })
      .catch(() => {
        if (active)
          setError(
            'Não foi possível sugerir cores da logomarca. Você pode escolher uma cor abaixo.',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [companyId]);
  const valid = validCoverColor(color);
  const layout = standardCoverLayout(cutout);
  const apply = async () => {
    setApplying(true);
    setError('');
    try {
      onApply(await standardCoverFile(color, cutout), {
        ...layout,
        titleColor: coverTitleColor(color),
      });
    } catch {
      setError('Não foi possível criar a imagem da capa. Tente novamente.');
    } finally {
      setApplying(false);
    }
  };
  const download = async () => {
    setApplying(true);
    try {
      const file = await standardCoverFile(color, cutout);
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'capa-padrao.png';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Não foi possível baixar a imagem da capa.');
    } finally {
      setApplying(false);
    }
  };
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 260px' },
        gap: 8,
        width: '100%',
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <SText component="h3" fontSize={16}>
          Criar capa com a marca da empresa
        </SText>
        <SText fontSize={13} color="text.secondary" sx={{ my: 4 }}>
          Escolha a cor de fundo e a posição dos recortes brancos.
        </SText>
        {error && (
          <Alert severity="info" sx={{ mb: 6 }}>
            {error}
          </Alert>
        )}
        {loading ? (
          <SText>Identificando cores da logomarca…</SText>
        ) : (
          <>
            <SText fontSize={13}>
              {colors.length
                ? 'Cores encontradas na logomarca'
                : 'Escolha uma cor para a capa'}
            </SText>
            <Box
              role="group"
              aria-label="Cores da logomarca"
              sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, my: 4 }}
            >
              {colors.map((item, index) => (
                <SActionButton
                  key={item}
                  appearance="glass"
                  aria-pressed={color.toUpperCase() === item}
                  onClick={() => setColor(item)}
                  startIcon={
                    <Box
                      component="span"
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        bgcolor: item,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    />
                  }
                >
                  {item}
                  {index === 0 ? ' · Sugerida' : ''}
                </SActionButton>
              ))}
            </Box>
          </>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, my: 6 }}>
          <Box
            component="input"
            type="color"
            aria-label="Escolher cor de fundo"
            value={valid ? color : '#FFFFFF'}
            onChange={(e) => setColor(e.target.value.toUpperCase())}
            sx={{
              width: 44,
              height: 40,
              border: 0,
              background: 'transparent',
              cursor: 'pointer',
            }}
          />
          <TextField
            label="Cor de fundo"
            size="small"
            value={color}
            onChange={(e) => setColor(e.target.value.toUpperCase())}
            error={!valid}
            helperText={!valid ? 'Use #RRGGBB' : undefined}
            inputProps={{ maxLength: 7 }}
          />
        </Box>
        <SText fontSize={13}>Recortes brancos</SText>
        <Box
          role="group"
          aria-label="Posição dos recortes"
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, my: 4 }}
        >
          {(
            [
              ['alternating', 'Alternados'],
              ['left', 'À esquerda'],
              ['right', 'À direita'],
            ] as const
          ).map(([value, label]) => (
            <SActionButton
              key={value}
              appearance={cutout === value ? 'brand-light' : 'glass'}
              aria-pressed={cutout === value}
              onClick={() => setCutout(value)}
            >
              {label}
            </SActionButton>
          ))}
        </Box>
        <SText fontSize={12} color="text.secondary" sx={{ my: 6 }}>
          A capa será aplicada ao formulário. Use Salvar para confirmar as
          alterações da empresa.
        </SText>
        <SActionButton
          appearance="brand-light"
          disabled={!valid || loading}
          loading={applying}
          onClick={apply}
        >
          Usar esta capa
        </SActionButton>
        <SActionButton
          appearance="glass"
          disabled={!valid || loading || applying}
          onClick={download}
          sx={{ ml: 4 }}
        >
          Baixar imagem
        </SActionButton>
      </Box>
      {valid && (
        <Box
          aria-label="Prévia da capa padrão"
          sx={{
            position: 'relative',
            width: '100%',
            maxWidth: 260,
            aspectRatio: '790 / 1125',
            color: '#000',
            boxShadow: 2,
            overflow: 'hidden',
            bgcolor: '#fff',
          }}
        >
          <Box
            component="img"
            alt="Fundo da capa padrão"
            src={`data:image/svg+xml,${encodeURIComponent(standardCoverSvg(color, cutout))}`}
            sx={{ width: '100%', height: '100%' }}
          />
          {logoUrl && (
            <Box
              component="img"
              alt="Logomarca da empresa na capa"
              src={logoUrl}
              sx={{
                position: 'absolute',
                left: `${layout.logoX / 7.9}%`,
                top: `${layout.logoY / 11.25}%`,
                width: `${layout.maxLogoWidth / 7.9}%`,
                height: `${layout.maxLogoHeight / 11.25}%`,
                objectFit: 'contain',
              }}
            />
          )}
          <Box
            sx={{
              position: 'absolute',
              left: '13%',
              top: '27.5%',
              width: '62%',
              color: `#${coverTitleColor(color)}`,
              fontSize: 12,
              fontWeight: 700,
              lineHeight: 1.4,
            }}
          >
            PROGRAMA DE GERENCIAMENTO DE RISCOS
          </Box>
          <Box
            sx={{
              position: 'absolute',
              left: `${layout.companyX / 7.9}%`,
              top: `${layout.companyY / 11.25}%`,
              width: '65%',
              color: '#000',
              fontSize: 8,
              lineHeight: 1.4,
            }}
          >
            {companyName}
          </Box>
        </Box>
      )}
    </Box>
  );
}
