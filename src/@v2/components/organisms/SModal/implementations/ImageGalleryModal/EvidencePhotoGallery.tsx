/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import {
  Box,
  ButtonBase,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import ViewStreamIcon from '@mui/icons-material/ViewStream';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { SModalPaper } from '../../components/SModalPaper/SModalPaper';
import { ModalKeyEnum, useModal } from '@v2/hooks/useModal';

type Photo = { id: string | number; url: string };
type Layout = 'horizontal' | 'vertical' | 'grid';

function PhotoViewer({ photo, index }: { photo: Photo; index: number }) {
  const [lens, setLens] = useState(false);
  const lensImage = useRef<HTMLImageElement>(null);
  return (
    <TransformWrapper
      key={String(photo.id)}
      minScale={1}
      maxScale={5}
      centerOnInit
      wheel={{ step: 0.12 }}
      disabled={lens}
    >
      {({ zoomIn, zoomOut, resetTransform }) => (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: '4px',
              justifyContent: 'flex-end',
              mb: '8px',
            }}
          >
            <Tooltip title="Diminuir zoom">
              <span>
                <IconButton
                  disabled={lens}
                  aria-label="Diminuir zoom"
                  onClick={() => zoomOut()}
                >
                  <ZoomOutIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Ampliar imagem">
              <span>
                <IconButton
                  disabled={lens}
                  aria-label="Ampliar imagem"
                  onClick={() => zoomIn()}
                >
                  <ZoomInIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Ajustar imagem à tela">
              <IconButton
                aria-label="Ajustar imagem à tela"
                onClick={() => {
                  resetTransform();
                  setLens(false);
                }}
              >
                <RestartAltIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Lupa ao passar o mouse">
              <IconButton
                aria-label="Lupa ao passar o mouse"
                aria-pressed={lens}
                onClick={() => {
                  resetTransform();
                  setLens(!lens);
                }}
                sx={{ color: lens ? 'primary.main' : 'text.secondary' }}
              >
                <CenterFocusStrongIcon />
              </IconButton>
            </Tooltip>
          </Box>
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              overflow: 'hidden',
              borderRadius: '16px',
              backgroundColor: 'background.default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '& .react-transform-wrapper': { width: '100%', height: '100%' },
              '& .react-transform-component': { width: '100%', height: '100%' },
            }}
          >
            {lens ? (
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                  cursor: 'zoom-in',
                }}
                onPointerMove={(event) => {
                  if (event.pointerType !== 'mouse' || !lensImage.current)
                    return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  lensImage.current.style.transformOrigin = `${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`;
                  lensImage.current.style.transform = 'scale(2.5)';
                }}
                onPointerLeave={() => {
                  if (lensImage.current)
                    lensImage.current.style.transform = 'scale(1)';
                }}
              >
                <img
                  ref={lensImage}
                  src={photo.url}
                  alt={`Evidência ${index + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    transition: 'transform 120ms ease',
                  }}
                />
              </Box>
            ) : (
              <TransformComponent
                wrapperStyle={{ width: '100%', height: '100%' }}
                contentStyle={{ width: '100%', height: '100%' }}
              >
                <img
                  src={photo.url}
                  alt={`Evidência ${index + 1}`}
                  draggable={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    cursor: 'grab',
                  }}
                />
              </TransformComponent>
            )}
          </Box>
        </Box>
      )}
    </TransformWrapper>
  );
}

export function EvidencePhotoGallery({
  images,
  startImageId,
  title = 'Galeria de evidências',
}: {
  images: Photo[];
  startImageId?: string | number;
  title?: string;
}) {
  const { closeModal } = useModal();
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      images.findIndex((photo) => photo.id === startImageId),
    ),
  );
  const [layout, setLayout] = useState<Layout>('horizontal');
  const [lastViewer, setLastViewer] = useState<Layout>('horizontal');
  const rail = useRef<HTMLDivElement>(null);
  const active = Math.min(index, Math.max(0, images.length - 1));
  const select = (next: number) => {
    setIndex(next);
    if (layout === 'grid') setLayout(lastViewer);
    requestAnimationFrame(() =>
      rail.current
        ?.querySelector(`[data-photo-index="${next}"]`)
        ?.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
          behavior: 'smooth',
        }),
    );
  };
  useEffect(() => {
    rail.current
      ?.querySelector(`[data-photo-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, layout]);
  const close = () => closeModal(ModalKeyEnum.ACTION_PLAN_VIEW_PHOTO_GALLERY);
  return (
    <SModalPaper
      role="dialog"
      aria-label={title}
      minWidthDesk="min(95vw, 1400px)"
      maxWidthDesk="min(95vw, 1400px)"
      sx={{
        width: 'min(95vw, 1400px)',
        height: '90vh',
        maxHeight: '90vh',
        borderRadius: '24px',
        p: { xs: '12px', sm: '20px' },
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        color: 'text.primary',
        border: '1px solid',
        borderColor: 'divider',
        '& .MuiIconButton-root': { color: 'text.secondary' },
        '& .MuiIconButton-root[aria-pressed="true"]': { color: 'primary.main' },
        '& .MuiIconButton-root.Mui-disabled': { color: 'text.disabled' },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <Box>
          <Typography
            color="text.primary"
            fontWeight={600}
            fontSize={{ xs: 16, sm: 20 }}
          >
            {title}
          </Typography>
          <Typography color="text.secondary" fontSize={12}>
            {images.length
              ? `${active + 1} de ${images.length} fotos`
              : 'Nenhuma foto disponível'}
          </Typography>
        </Box>
        <IconButton aria-label="Fechar galeria" onClick={close}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <ToggleButtonGroup
          size="small"
          exclusive
          value={layout}
          onChange={(_, next: Layout | null) => {
            if (next) {
              setLayout(next);
              if (next !== 'grid') setLastViewer(next);
            }
          }}
          aria-label="Visualização da galeria"
          sx={{
            '& .MuiToggleButton-root': {
              color: 'text.secondary',
              px: '12px',
              gap: '6px',
              textTransform: 'none',
              borderColor: 'divider',
            },
            '& .Mui-selected': { color: 'text.primary' },
            borderRadius: '999px',
            overflow: 'hidden',
          }}
        >
          <ToggleButton value="horizontal" aria-label="Miniaturas horizontais">
            <ViewColumnIcon fontSize="small" />
            <Box
              component="span"
              sx={{ display: { xs: 'none', sm: 'inline' } }}
            >
              Horizontal
            </Box>
          </ToggleButton>
          <ToggleButton value="vertical" aria-label="Miniaturas verticais">
            <ViewStreamIcon fontSize="small" />
            <Box
              component="span"
              sx={{ display: { xs: 'none', sm: 'inline' } }}
            >
              Vertical
            </Box>
          </ToggleButton>
          <ToggleButton value="grid" aria-label="Ver fotos em grade">
            <ViewModuleIcon fontSize="small" />
            <Box
              component="span"
              sx={{ display: { xs: 'none', sm: 'inline' } }}
            >
              Grade
            </Box>
          </ToggleButton>
        </ToggleButtonGroup>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            aria-label="Foto anterior"
            disabled={active === 0 || !images.length}
            onClick={() => select(active - 1)}
          >
            <ChevronLeftIcon />
          </IconButton>
          <IconButton
            aria-label="Próxima foto"
            disabled={active >= images.length - 1}
            onClick={() => select(active + 1)}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>
      <Box
        tabIndex={0}
        aria-label="Fotos da evidência. Use as setas para navegar."
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' && active < images.length - 1) {
            event.preventDefault();
            select(active + 1);
          }
          if (event.key === 'ArrowLeft' && active > 0) {
            event.preventDefault();
            select(active - 1);
          }
        }}
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: layout === 'vertical' ? 'row-reverse' : 'column',
          gap: '12px',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '2px',
            borderRadius: '16px',
          },
        }}
      >
        {layout === 'grid' ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(3, minmax(0, 1fr))',
                lg: 'repeat(4, minmax(0, 1fr))',
              },
              gap: '12px',
              width: '100%',
              overflowY: 'auto',
              alignContent: 'start',
            }}
          >
            {images.map((photo, i) => (
              <ButtonBase
                key={photo.id}
                onClick={() => select(i)}
                aria-label={`Ampliar foto ${i + 1}`}
                sx={{
                  position: 'relative',
                  aspectRatio: '4 / 3',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  backgroundColor: 'background.default',
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: '-2px',
                  },
                }}
              >
                <img
                  src={photo.url}
                  alt={`Miniatura ${i + 1}`}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
                <Box
                  component="span"
                  sx={{
                    position: 'absolute',
                    bottom: '6px',
                    left: '6px',
                    borderRadius: '999px',
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    px: '8px',
                    fontSize: 12,
                  }}
                >
                  {i + 1}
                </Box>
              </ButtonBase>
            ))}
          </Box>
        ) : (
          <>
            {images[active] && (
              <PhotoViewer
                key={String(images[active].id)}
                photo={images[active]}
                index={active}
              />
            )}
            <Box
              ref={rail}
              aria-label="Miniaturas das evidências"
              sx={{
                display: 'flex',
                flexDirection: layout === 'vertical' ? 'column' : 'row',
                gap: '8px',
                flexShrink: 0,
                overflow: 'auto',
                width:
                  layout === 'vertical' ? { xs: '64px', sm: '96px' } : '100%',
                height:
                  layout === 'vertical' ? '100%' : { xs: '64px', sm: '88px' },
                p: '3px',
              }}
            >
              {images.map((photo, i) => (
                <ButtonBase
                  data-photo-index={i}
                  key={photo.id}
                  onClick={() => select(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-pressed={i === active}
                  sx={{
                    flexShrink: 0,
                    width:
                      layout === 'vertical'
                        ? '100%'
                        : { xs: '72px', sm: '100px' },
                    height:
                      layout === 'vertical'
                        ? { xs: '64px', sm: '88px' }
                        : '100%',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: i === active ? 'primary.main' : 'divider',
                    bgcolor: 'background.default',
                    opacity: i === active ? 1 : 0.7,
                    '&:hover, &:focus-visible': {
                      opacity: 1,
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <img
                    src={photo.url}
                    alt={`Miniatura ${i + 1}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </ButtonBase>
              ))}
            </Box>
          </>
        )}
      </Box>
      <Typography fontSize={12} color="text.secondary">
        Clique nas miniaturas para trocar de foto. Use o zoom, o gesto de pinça
        ou a lupa para examinar detalhes.
      </Typography>
    </SModalPaper>
  );
}
