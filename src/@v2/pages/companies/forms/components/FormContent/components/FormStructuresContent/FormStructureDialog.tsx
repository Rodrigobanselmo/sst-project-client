import { FormDetailSurface } from '../../../FormDetailSurface';
import Close from '@mui/icons-material/Close';
import Add from '@mui/icons-material/Add';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import {
  Box,
  Chip,
  IconButton,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FormStructureInput } from '@v2/services/forms/form-structures/form-structures.service';
import { useEffect, useState } from 'react';
import { v4 } from 'uuid';

const newDimension = () => ({ id: v4(), name: '' });
const newScale = () => ({ id: v4(), name: '', dimensions: [newDimension()] });

export function FormStructureDialog({
  inline = false,
  onDirtyChange,
  initial,
  readOnly = false,
  busy = false,
  submitLabel = 'Salvar estrutura',
  onClose,
  onSubmit,
}: {
  inline?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  initial?: FormStructureInput;
  readOnly?: boolean;
  busy?: boolean;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (input: FormStructureInput) => void;
}) {
  const [draft, setDraft] = useState<FormStructureInput>(
    () => initial ?? { name: '', scales: [newScale()] },
  );

  const dirty =
    !readOnly &&
    JSON.stringify(draft) !==
      JSON.stringify(initial ?? { name: '', scales: [] });
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const valid =
    draft.name.trim() &&
    draft.scales.every(
      (scale) =>
        scale.name.trim() && scale.dimensions.every(({ name }) => name.trim()),
    );
  const editScale = (
    id: string,
    edit: (
      scale: FormStructureInput['scales'][number],
    ) => FormStructureInput['scales'][number],
  ) =>
    setDraft((current) => ({
      ...current,
      scales: current.scales.map((scale) =>
        scale.id === id ? edit(scale) : scale,
      ),
    }));

  return (
    <FormDetailSurface
      inline={inline}
      open
      fullWidth
      maxWidth="md"
      onClose={busy ? undefined : onClose}
      aria-labelledby="form-structure-title"
      PaperProps={{
        sx: {
          ...hierarchyEditorFieldsSx,
          borderRadius: '28px',
          backgroundImage: 'none',
          color: 'text.primary',
        },
      }}
    >
      <DialogTitle
        id="form-structure-title"
        sx={{
          color: readOnly ? 'text.secondary' : 'text.primary',
          fontSize: readOnly ? 14 : undefined,
          pr: 28,
          py: 10,
        }}
      >
        {readOnly
          ? 'Estrutura de escalas e dimensões'
          : initial
            ? 'Editar estrutura'
            : 'Nova estrutura'}
      </DialogTitle>
      {(!inline || !readOnly) && (
        <IconButton
          aria-label={inline ? 'Voltar às estruturas' : 'Fechar modal'}
          disabled={busy}
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8, color: 'text.primary' }}
        >
          <Close />
        </IconButton>
      )}
      <DialogContent dividers={!readOnly} sx={{ p: { xs: 8, sm: 12 } }}>
        {readOnly ? (
          <Stack gap={8}>
            <Box
              sx={{
                p: { xs: 8, md: 12 },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '24px',
                bgcolor: 'background.paper',
              }}
            >
              <Stack
                direction="row"
                gap={3}
                useFlexGap
                flexWrap="wrap"
                sx={{ mb: 6 }}
              >
                <Chip
                  size="small"
                  variant="outlined"
                  label={`${draft.scales.length} escalas`}
                />
                <Chip
                  size="small"
                  variant="outlined"
                  label={`${draft.scales.reduce((total, scale) => total + scale.dimensions.length, 0)} dimensões`}
                />
              </Stack>
              <Typography
                component="h1"
                color="text.primary"
                sx={{
                  fontSize: { xs: 22, md: 28 },
                  lineHeight: 1.45,
                  fontWeight: 600,
                  overflowWrap: 'anywhere',
                }}
              >
                {draft.name}
              </Typography>
            </Box>
            <Typography
              component="h2"
              color="text.primary"
              sx={{ fontSize: 18, fontWeight: 600 }}
            >
              Escalas e dimensões
            </Typography>
            {draft.scales.map((scale, scaleIndex) => (
              <Box
                key={scale.id}
                component="section"
                sx={{
                  p: { xs: 8, md: 10 },
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '24px',
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 4 }}
                >
                  Escala {scaleIndex + 1}
                </Typography>
                <Typography
                  component="h3"
                  color="text.primary"
                  sx={{
                    fontSize: { xs: 20, md: 24 },
                    fontWeight: 700,
                    lineHeight: 1.45,
                    mb: 8,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {scale.name}
                </Typography>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={4}
                  sx={{ mb: 6 }}
                >
                  <Typography color="text.primary" sx={{ fontWeight: 600 }}>
                    Dimensões da escala
                  </Typography>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={scale.dimensions.length}
                  />
                </Stack>
                <Box
                  component="ol"
                  sx={{
                    m: 0,
                    p: 0,
                    listStyle: 'none',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '24px',
                    overflow: 'hidden',
                  }}
                >
                  {scale.dimensions.map((dimension, dimensionIndex) => (
                    <Stack
                      component="li"
                      key={dimension.id}
                      direction="row"
                      alignItems="center"
                      gap={6}
                      sx={{
                        px: { xs: 6, md: 8 },
                        py: 6,
                        borderBottom:
                          dimensionIndex < scale.dimensions.length - 1
                            ? '1px solid'
                            : 0,
                        borderColor: 'divider',
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          width: 28,
                          height: 28,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          fontSize: 12,
                          color: 'text.secondary',
                        }}
                      >
                        {dimensionIndex + 1}
                      </Box>
                      <Typography
                        color="text.primary"
                        sx={{ overflowWrap: 'anywhere', minWidth: 0 }}
                      >
                        {dimension.name}
                      </Typography>
                    </Stack>
                  ))}
                </Box>
              </Box>
            ))}
          </Stack>
        ) : (
          <Stack gap={5}>
            <TextField
              fullWidth
              size="small"
              label="Nome da estrutura"
              value={draft.name}
              inputProps={{ maxLength: 160, readOnly: readOnly || busy }}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
            />
            {draft.scales.map((scale, scaleIndex) => (
              <Stack
                key={scale.id}
                gap={3}
                sx={{
                  p: { xs: 6, sm: 8 },
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '24px',
                }}
              >
                <Stack direction={{ xs: 'column', sm: 'row' }} gap={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label={`Escala ${scaleIndex + 1}`}
                    value={scale.name}
                    inputProps={{ maxLength: 160, readOnly: readOnly || busy }}
                    onChange={(event) =>
                      editScale(scale.id, (current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                  />
                  {!readOnly && (
                    <SActionButton
                      disabled={busy || draft.scales.length === 1}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          scales: draft.scales.filter(
                            ({ id }) => id !== scale.id,
                          ),
                        })
                      }
                    >
                      Remover
                    </SActionButton>
                  )}
                </Stack>
                <Box sx={{ pl: { xs: 0, sm: 5 } }}>
                  <Typography variant="caption" color="text.secondary">
                    Dimensões da escala
                  </Typography>
                  <Stack gap={3} mt={2}>
                    {scale.dimensions.map((dimension, dimensionIndex) => (
                      <Stack
                        key={dimension.id}
                        direction={{ xs: 'column', sm: 'row' }}
                        gap={4}
                      >
                        <TextField
                          fullWidth
                          size="small"
                          label={`Dimensão ${dimensionIndex + 1}`}
                          value={dimension.name}
                          inputProps={{
                            maxLength: 160,
                            readOnly: readOnly || busy,
                          }}
                          onChange={(event) =>
                            editScale(scale.id, (current) => ({
                              ...current,
                              dimensions: current.dimensions.map((item) =>
                                item.id === dimension.id
                                  ? { ...item, name: event.target.value }
                                  : item,
                              ),
                            }))
                          }
                        />
                        {!readOnly && (
                          <SActionButton
                            disabled={busy || scale.dimensions.length === 1}
                            onClick={() =>
                              editScale(scale.id, (current) => ({
                                ...current,
                                dimensions: current.dimensions.filter(
                                  ({ id }) => id !== dimension.id,
                                ),
                              }))
                            }
                          >
                            Remover
                          </SActionButton>
                        )}
                      </Stack>
                    ))}
                    {!readOnly && (
                      <SActionButton
                        startIcon={<Add />}
                        sx={{ alignSelf: 'flex-start' }}
                        disabled={busy || scale.dimensions.length >= 100}
                        onClick={() =>
                          editScale(scale.id, (current) => ({
                            ...current,
                            dimensions: [...current.dimensions, newDimension()],
                          }))
                        }
                      >
                        Adicionar dimensão
                      </SActionButton>
                    )}
                  </Stack>
                </Box>
              </Stack>
            ))}
            {!readOnly && (
              <SActionButton
                startIcon={<Add />}
                sx={{ alignSelf: 'flex-start' }}
                disabled={busy || draft.scales.length >= 100}
                onClick={() =>
                  setDraft({ ...draft, scales: [...draft.scales, newScale()] })
                }
              >
                Adicionar escala
              </SActionButton>
            )}
          </Stack>
        )}
      </DialogContent>
      <SModalButtons sx={{ p: '16px' }} mt={0}>
        <SActionButton
          appearance={readOnly && !inline ? 'glass' : 'brand-light'}
          disabled={busy}
          onClick={onClose}
        >
          {readOnly ? (inline ? 'Voltar às estruturas' : 'Fechar') : 'Cancelar'}
        </SActionButton>
        {!readOnly && (
          <SActionButton
            appearance="brand-heavy"
            disabled={!valid}
            loading={busy}
            onClick={() => onSubmit(draft)}
          >
            {submitLabel}
          </SActionButton>
        )}
      </SModalButtons>
    </FormDetailSurface>
  );
}
