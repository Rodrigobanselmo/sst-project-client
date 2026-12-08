import { FormDetailSurface } from '../../../FormDetailSurface';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { FormIdentifierTypeEnum } from '@v2/models/form/enums/form-identifier-type.enum';
import { FormIdentifierTypeTranslate } from '@v2/models/form/translations/form-identifier-type.translation';
import { FormPreliminaryLibraryQuestionListItemApi } from '@v2/services/forms/form-preliminary-library/types/form-preliminary-library-api.types';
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
import { ReactNode } from 'react';

function MetaInline({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="dt"
        variant="body2"
        color="text.secondary"
        sx={{ mb: 2 }}
      >
        {label}
      </Typography>
      <Typography
        component="dd"
        variant="body2"
        color="text.primary"
        sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}
      >
        {children}
      </Typography>
    </Box>
  );
}

export const PreliminaryLibraryQuestionDetailDialog = ({
  inline = false,
  open,
  onClose,
  question,
  isLoading,
}: {
  inline?: boolean;
  open: boolean;
  onClose: () => void;
  question: FormPreliminaryLibraryQuestionListItemApi | undefined;
  isLoading: boolean;
}) => {
  const originLabel = question?.system ? 'Sistema' : 'Empresa';

  return (
    <FormDetailSurface
      inline={inline}
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle sx={{ color: 'text.secondary', fontSize: 14, pb: 4 }}>
        Pergunta da biblioteca
      </DialogTitle>
      <DialogContent>
        {isLoading && <Typography color="text.primary">Carregando…</Typography>}
        {!isLoading && !question && (
          <Typography color="error">
            Não foi possível carregar o item.
          </Typography>
        )}
        {!isLoading && question && (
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
                  label={translatePreliminaryLibraryCategory(question.category)}
                />
                <Chip
                  size="small"
                  variant="outlined"
                  label={translatePreliminaryLibraryQuestionType(
                    question.question_type,
                  )}
                />
              </Stack>
              <Typography
                component="h1"
                color="text.primary"
                sx={{
                  fontSize: { xs: 22, md: 28 },
                  lineHeight: 1.45,
                  fontWeight: 600,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                {question.question_text}
              </Typography>
            </Box>
            <Box
              component="section"
              aria-label="Informações da pergunta"
              sx={{
                p: { xs: 8, md: 10 },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '24px',
              }}
            >
              <Typography
                component="h2"
                color="text.primary"
                sx={{ fontSize: 16, fontWeight: 600, mb: 8 }}
              >
                Informações da pergunta
              </Typography>
              <Box
                component="dl"
                sx={{
                  m: 0,
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' },
                  gap: 8,
                }}
              >
                <MetaInline label="Nome interno">{question.name}</MetaInline>
                <MetaInline label="Tipo de identificador">
                  {FormIdentifierTypeTranslate[
                    question.identifier_type as FormIdentifierTypeEnum
                  ] ?? question.identifier_type}
                </MetaInline>
                <MetaInline label='Aceita a opção "Outro"'>
                  {question.accept_other ? 'Sim' : 'Não'}
                </MetaInline>
              </Box>
            </Box>
            {question.options?.length > 0 && (
              <Box component="section" aria-label="Opções de resposta">
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={4}
                  sx={{ mb: 6 }}
                >
                  <Typography
                    component="h2"
                    color="text.primary"
                    sx={{ fontWeight: 600, fontSize: 18 }}
                  >
                    Opções de resposta
                  </Typography>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={question.options.length}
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
                      '& th': { color: 'text.secondary', fontWeight: 600 },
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
                      {[...question.options]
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
