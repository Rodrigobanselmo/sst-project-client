import Close from '@mui/icons-material/Close';
import Add from '@mui/icons-material/Add';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import {
  Box,
  IconButton,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FormStructureInput } from '@v2/services/forms/form-structures/form-structures.service';
import { useState } from 'react';
import { v4 } from 'uuid';

const newDimension = () => ({ id: v4(), name: '' });
const newScale = () => ({ id: v4(), name: '', dimensions: [newDimension()] });

export function FormStructureDialog({
  initial,
  readOnly = false,
  busy = false,
  submitLabel = 'Salvar estrutura',
  onClose,
  onSubmit,
}: {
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
    <Dialog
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
          '& .MuiTypography-root': { color: 'text.primary' },
        },
      }}
    >
      <DialogTitle
        id="form-structure-title"
        sx={{ color: 'text.primary', pr: 28, py: 10 }}
      >
        {readOnly
          ? 'Estrutura de escalas e dimensões'
          : initial
            ? 'Editar estrutura'
            : 'Nova estrutura'}
      </DialogTitle>
      <IconButton
        aria-label="Fechar modal"
        disabled={busy}
        onClick={onClose}
        sx={{ position: 'absolute', right: 8, top: 8, color: 'text.primary' }}
      >
        <Close />
      </IconButton>
      <DialogContent dividers sx={{ p: { xs: 8, sm: 12 } }}>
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
      </DialogContent>
      <SModalButtons sx={{ p: '16px' }} mt={0}>
        <SActionButton
          appearance={readOnly ? 'glass' : 'brand-light'}
          disabled={busy}
          onClick={onClose}
        >
          {readOnly ? 'Fechar' : 'Cancelar'}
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
    </Dialog>
  );
}
