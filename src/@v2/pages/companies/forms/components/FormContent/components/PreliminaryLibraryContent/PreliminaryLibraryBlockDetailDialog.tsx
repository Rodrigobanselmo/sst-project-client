import { FormDetailSurface } from '../../../FormDetailSurface';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { FormIdentifierTypeEnum } from '@v2/models/form/enums/form-identifier-type.enum';
import { FormIdentifierTypeTranslate } from '@v2/models/form/translations/form-identifier-type.translation';
import { FormPreliminaryLibraryBlockDetailApi } from '@v2/services/forms/form-preliminary-library/types/form-preliminary-library-api.types';
import {
  translatePreliminaryLibraryCategory,
  translatePreliminaryLibraryQuestionType,
} from './preliminary-library-labels';
import {
  Box,
  Chip,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

export const PreliminaryLibraryBlockDetailDialog = ({
  inline = false,
  open,
  onClose,
  block,
  isLoading,
}: {
  inline?: boolean;
  open: boolean;
  onClose: () => void;
  block: FormPreliminaryLibraryBlockDetailApi | undefined;
  isLoading: boolean;
}) => {
  const originLabel = block?.system ? 'Sistema' : 'Empresa';

  const sortedItems = block?.items
    ? [...block.items].sort((a, b) => a.order - b.order)
    : [];

  return (
    <FormDetailSurface
      inline={inline}
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle sx={{ color: 'text.secondary', fontSize: 14, pb: 4 }}>
        Bloco da biblioteca
      </DialogTitle>
      <DialogContent>
        {isLoading && <Typography color="text.primary">Carregando…</Typography>}
        {!isLoading && !block && (
          <Typography color="error">
            Não foi possível carregar o item.
          </Typography>
        )}
        {!isLoading && block && (
          <Stack gap={8} sx={{ pt: 2 }}>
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
                <Chip size="small" variant="outlined" label={originLabel} />
                <Chip
                  size="small"
                  variant="outlined"
                  label={`${sortedItems.length} perguntas`}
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
                {block.name}
              </Typography>
              {block.description && (
                <Typography
                  color="text.secondary"
                  sx={{ mt: 6, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}
                >
                  {block.description}
                </Typography>
              )}
            </Box>
            <Stack direction="row" alignItems="center" gap={4}>
              <Typography
                component="h2"
                color="text.primary"
                sx={{ fontSize: 18, fontWeight: 600 }}
              >
                Perguntas do bloco
              </Typography>
              <Chip
                size="small"
                variant="outlined"
                label={sortedItems.length}
              />
            </Stack>
            {sortedItems.length === 0 && (
              <Typography color="text.secondary">
                Nenhuma pergunta no bloco.
              </Typography>
            )}
            {sortedItems.map((item, idx) => {
              const q = item.library_question;
              if (!q) return null;
              return (
                <Box
                  key={item.id}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '24px',
                    p: { xs: 8, md: 10 },
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Pergunta {idx + 1}
                  </Typography>
                  <Stack gap={6}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={3}
                      flexWrap="wrap"
                    >
                      <Chip
                        size="small"
                        variant="outlined"
                        label={q.system ? 'Sistema' : 'Empresa'}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        label={translatePreliminaryLibraryCategory(q.category)}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        label={translatePreliminaryLibraryQuestionType(
                          q.question_type,
                        )}
                      />
                    </Stack>
                    <Typography
                      component="h3"
                      color="text.primary"
                      sx={{
                        fontSize: { xs: 20, md: 24 },
                        fontWeight: 600,
                        lineHeight: 1.45,
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {q.question_text}
                    </Typography>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' },
                        gap: 6,
                      }}
                    >
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Nome interno
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.primary"
                          sx={{ mt: 2, fontWeight: 600 }}
                        >
                          {q.name}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Tipo de identificador
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.primary"
                          sx={{ mt: 2, fontWeight: 600 }}
                        >
                          {FormIdentifierTypeTranslate[
                            q.identifier_type as FormIdentifierTypeEnum
                          ] ?? q.identifier_type}
                        </Typography>
                      </Box>
                    </Box>
                    {q.accept_other ? (
                      <Typography color="text.primary" variant="caption">
                        Aceita &quot;Outro&quot;: Sim
                      </Typography>
                    ) : null}
                    {q.options?.length > 0 && (
                      <Box>
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={4}
                          sx={{ mb: 6 }}
                        >
                          <Typography
                            color="text.primary"
                            sx={{ fontWeight: 600 }}
                          >
                            Opções de resposta
                          </Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={q.options.length}
                          />
                        </Stack>
                        <Box
                          sx={{
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: '24px',
                            overflow: 'hidden',
                          }}
                        >
                          <Table
                            size="small"
                            sx={{
                              backgroundColor: 'transparent',
                              '& thead tr, & thead th': {
                                backgroundColor: 'background.paper',
                              },
                              '& tbody, & tbody tr, & tbody td': {
                                backgroundColor: 'transparent',
                              },
                              '& th': {
                                color: 'text.secondary',
                                fontWeight: 600,
                              },
                              '& th, & td': { py: 6, px: { xs: 5, md: 8 } },
                              '& tbody tr:last-child td': { borderBottom: 0 },
                              '& td': { color: 'text.primary' },
                            }}
                          >
                            <TableHead>
                              <TableRow>
                                <TableCell width={90}>Ordem</TableCell>
                                <TableCell>Resposta</TableCell>
                                <TableCell align="right">Valor</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {[...q.options]
                                .sort((a, b) => a.order - b.order)
                                .map((opt) => (
                                  <TableRow key={opt.id}>
                                    <TableCell>{opt.order}</TableCell>
                                    <TableCell>{opt.text}</TableCell>
                                    <TableCell align="right">
                                      {opt.value ?? '—'}
                                    </TableCell>
                                  </TableRow>
                                ))}
                            </TableBody>
                          </Table>
                        </Box>
                      </Box>
                    )}
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </DialogContent>
      <SModalButtons sx={{ p: '16px' }} mt={0}>
        <SActionButton
          appearance={inline ? 'brand-light' : 'glass'}
          onClick={onClose}
        >
          {inline ? 'Voltar à biblioteca' : 'Fechar'}
        </SActionButton>
      </SModalButtons>
    </FormDetailSurface>
  );
};
