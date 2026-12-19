import { FormLibraryNavigation } from '../../../FormLibraryNavigation';
import { useRouter } from 'next/router';
import { FormCatalogPicker } from '../../../FormCatalogPicker';
import { useFormCatalogSelection } from '../../../useFormCatalogSelection';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import Add from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SToolbarFilterSelect } from '@v2/components/atoms/SToolbarBar/SToolbarFilterSelect';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import { useFetchBrowseFormPreliminaryLibraryBlocks } from '@v2/services/forms/form-preliminary-library/browse-form-preliminary-library-blocks/hooks/useFetchBrowseFormPreliminaryLibraryBlocks';
import { useFetchBrowseFormPreliminaryLibraryQuestions } from '@v2/services/forms/form-preliminary-library/browse-form-preliminary-library-questions/hooks/useFetchBrowseFormPreliminaryLibraryQuestions';
import { useDeleteFormPreliminaryLibraryBlock } from '@v2/services/forms/form-preliminary-library/delete-form-preliminary-library-block/hooks/useDeleteFormPreliminaryLibraryBlock';
import { useDeleteFormPreliminaryLibraryQuestion } from '@v2/services/forms/form-preliminary-library/delete-form-preliminary-library-question/hooks/useDeleteFormPreliminaryLibraryQuestion';
import { useFetchReadFormPreliminaryLibraryBlock } from '@v2/services/forms/form-preliminary-library/read-form-preliminary-library-block/hooks/useFetchReadFormPreliminaryLibraryBlock';
import { useFetchReadFormPreliminaryLibraryQuestion } from '@v2/services/forms/form-preliminary-library/read-form-preliminary-library-question/hooks/useFetchReadFormPreliminaryLibraryQuestion';
import { FormPreliminaryLibraryCategoryApi } from '@v2/services/forms/form-preliminary-library/types/form-preliminary-library-api.types';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useAccess } from 'core/hooks/useAccess';
import { RoleEnum } from 'project/enum/roles.enums';
import { useMemo, useState } from 'react';
import { CreatePreliminaryLibraryBlockDialog } from './CreatePreliminaryLibraryBlockDialog';
import { CreatePreliminaryLibraryQuestionDialog } from './CreatePreliminaryLibraryQuestionDialog';
import { PreliminaryLibraryBlockDetailDialog } from './PreliminaryLibraryBlockDetailDialog';
import { PreliminaryLibraryQuestionDetailDialog } from './PreliminaryLibraryQuestionDetailDialog';
import {
  translatePreliminaryLibraryCategory,
  translatePreliminaryLibraryQuestionType,
} from './preliminary-library-labels';

const PAGE_SIZE = 20;

type ConfirmDeleteTarget = {
  kind: 'question' | 'block';
  id: string;
  name: string;
  isSystem: boolean;
};

export const PreliminaryLibraryContent = ({
  companyId,
}: {
  companyId: string;
}) => {
  const { isValidRoles } = useAccess();
  const canDeleteSystemItems = isValidRoles([RoleEnum.MASTER]);

  const { query } = useRouter();
  const innerTab =
    query.blockId || (!query.questionId && query.libraryView === 'blocks')
      ? 'blocks'
      : 'questions';
  const [questionPage, setQuestionPage] = useState(0);
  const [blockPage, setBlockPage] = useState(0);
  const [questionSearch, setQuestionSearch] = useState('');
  const [blockSearch, setBlockSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    FormPreliminaryLibraryCategoryApi | ''
  >('');

  const questionQuery = useMemo(
    () => ({
      companyId,
      page: questionPage + 1,
      limit: PAGE_SIZE,
      search: questionSearch.trim() || undefined,
      category:
        categoryFilter === ''
          ? undefined
          : (categoryFilter as FormPreliminaryLibraryCategoryApi),
    }),
    [companyId, questionPage, questionSearch, categoryFilter],
  );

  const blockQuery = useMemo(
    () => ({
      companyId,
      page: blockPage + 1,
      limit: PAGE_SIZE,
      search: blockSearch.trim() || undefined,
    }),
    [companyId, blockPage, blockSearch],
  );

  const { browseResult: questionsResult, isLoading: questionsLoading } =
    useFetchBrowseFormPreliminaryLibraryQuestions({
      ...questionQuery,
      enabled: innerTab === 'questions',
    });

  const { browseResult: blocksResult, isLoading: blocksLoading } =
    useFetchBrowseFormPreliminaryLibraryBlocks({
      ...blockQuery,
      enabled: innerTab === 'blocks',
    });

  const [questionDetailId, setQuestionDetailId] =
    useFormCatalogSelection('questionId');
  const [blockDetailId, setBlockDetailId] = useFormCatalogSelection('blockId');
  const [createQuestionOpen, setCreateQuestionOpen] = useState(false);
  const [createBlockOpen, setCreateBlockOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] =
    useState<ConfirmDeleteTarget | null>(null);

  const deleteQuestionMutation = useDeleteFormPreliminaryLibraryQuestion();
  const deleteBlockMutation = useDeleteFormPreliminaryLibraryBlock();
  const deleteBusy =
    deleteQuestionMutation.isPending || deleteBlockMutation.isPending;

  const { question: questionDetail, isLoading: questionDetailLoading } =
    useFetchReadFormPreliminaryLibraryQuestion({
      companyId,
      questionId: questionDetailId ?? '',
      enabled: !!questionDetailId,
    });

  const { block: blockDetail, isLoading: blockDetailLoading } =
    useFetchReadFormPreliminaryLibraryBlock({
      companyId,
      blockId: blockDetailId ?? '',
      enabled: !!blockDetailId,
    });

  const questionCount = questionsResult?.count ?? 0;
  const blockCount = blocksResult?.count ?? 0;

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    const { kind, id } = confirmDelete;
    if (kind === 'question') {
      deleteQuestionMutation.mutate(
        { companyId, questionId: id },
        {
          onSuccess: () => {
            setConfirmDelete(null);
            if (questionDetailId === id) setQuestionDetailId(null);
          },
        },
      );
    } else {
      deleteBlockMutation.mutate(
        { companyId, blockId: id },
        {
          onSuccess: () => {
            setConfirmDelete(null);
            if (blockDetailId === id) setBlockDetailId(null);
          },
        },
      );
    }
  };

  if (questionDetailId || blockDetailId) {
    const isQuestion = !!questionDetailId;
    const current = isQuestion ? questionDetail : blockDetail;
    const select = isQuestion ? setQuestionDetailId : setBlockDetailId;
    return (
      <>
        <FormLibraryNavigation companyId={companyId}>
          <FormCatalogPicker
            companyId={companyId}
            kind={isQuestion ? 'question' : 'block'}
            label={
              isQuestion ? 'Pergunta da biblioteca' : 'Bloco da biblioteca'
            }
            current={{
              id: questionDetailId || blockDetailId || '',
              name: current?.name || 'Carregando…',
            }}
            onChange={select}
          />
        </FormLibraryNavigation>
        {isQuestion ? (
          <PreliminaryLibraryQuestionDetailDialog
            inline
            open
            onClose={() => select(null)}
            question={questionDetail}
            isLoading={questionDetailLoading}
          />
        ) : (
          <PreliminaryLibraryBlockDetailDialog
            inline
            open
            onClose={() => select(null)}
            block={blockDetail}
            isLoading={blockDetailLoading}
          />
        )}
      </>
    );
  }

  return (
    <>
      <FormLibraryNavigation companyId={companyId} />
      <SFlex
        direction="column"
        gap={3}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '999px',
            boxShadow: 'none',
            backgroundColor: 'background.paper',
          },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
          '& .MuiSelect-select': {
            backgroundColor: 'transparent',
            borderRadius: 'inherit',
            '&:focus': {
              backgroundColor: 'transparent',
              borderRadius: 'inherit',
            },
          },
          '& button': {
            borderRadius: '999px',
            boxShadow: 'none',
            textTransform: 'none',
          },
          ...outlinedMaterialTableSx,
          '&&&& .MuiPagination-root .MuiPaginationItem-root.MuiButtonBase-root':
            {
              borderRadius: '50%',
              width: 32,
              minWidth: '32px',
              maxWidth: '32px',
              height: 32,
              minHeight: '32px',
              p: 0,
            },
          '& .MuiTablePagination-root': {
            color: 'text.secondary',
            '& .MuiTablePagination-displayedRows': { color: 'text.secondary' },
            '& .MuiIconButton-root': { color: 'text.primary' },
            '& .MuiIconButton-root.Mui-disabled': { color: 'text.disabled' },
          },
        }}
      >
        <Box>
          <Typography
            variant="h6"
            component="h2"
            color="text.primary"
            gutterBottom
          >
            Biblioteca de Perguntas Preliminares
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Perguntas e blocos reutilizáveis (sistema e da empresa). Itens de
            sistema: somente leitura para usuários da empresa; exclusão apenas
            para master.
          </Typography>
        </Box>

        {innerTab === 'questions' && (
          <Box>
            <SToolbarBar
              mb={2}
              search={
                <TextField
                  size="small"
                  placeholder="Buscar perguntas"
                  value={questionSearch}
                  onChange={(e) => {
                    setQuestionSearch(e.target.value);
                    setQuestionPage(0);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    ...toolbarSearchFieldSx,
                    width: { xs: '100%', sm: 280 },
                    '&&': { width: { xs: '100%', sm: 280 } },
                  }}
                />
              }
            >
              <SToolbarFilterSelect
                label="Categoria"
                value={categoryFilter}
                allValue=""
                allLabel="Todas as categorias"
                options={[
                  { value: 'DEMOGRAPHIC', label: 'Demográfica' },
                  { value: 'ORGANIZATIONAL', label: 'Organizacional' },
                  { value: 'SEGMENTATION', label: 'Segmentação' },
                  { value: 'OTHER', label: 'Outra' },
                ]}
                onChange={(value) => {
                  setCategoryFilter(value as typeof categoryFilter);
                  setQuestionPage(0);
                }}
              />
              <SActionButton
                appearance="brand-icon"
                startIcon={<Add />}
                sx={{ height: '30px', minHeight: '30px' }}
                onClick={() => setCreateQuestionOpen(true)}
              >
                Adicionar
              </SActionButton>
            </SToolbarBar>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nome</TableCell>
                  <TableCell>Categoria</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Origem</TableCell>
                  <TableCell align="right" width={128}>
                    Ações
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {questionsLoading && (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary">
                        Carregando…
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {!questionsLoading &&
                  (questionsResult?.data?.length ?? 0) === 0 && (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Typography color="text.secondary">
                          Nenhuma pergunta encontrada.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                {!questionsLoading &&
                  questionsResult?.data?.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>
                        {translatePreliminaryLibraryCategory(row.category)}
                      </TableCell>
                      <TableCell>
                        {translatePreliminaryLibraryQuestionType(
                          row.question_type,
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.system ? 'Sistema' : 'Empresa'}
                          variant={row.system ? 'outlined' : 'filled'}
                          color={row.system ? 'default' : 'primary'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={0.25}
                          justifyContent="flex-end"
                        >
                          <IconButton
                            aria-label="Ver detalhe"
                            size="small"
                            onClick={() => setQuestionDetailId(row.id)}
                          >
                            <VisibilityOutlinedIcon fontSize="small" />
                          </IconButton>
                          {(!row.system || canDeleteSystemItems) && (
                            <IconButton
                              aria-label="Excluir pergunta"
                              size="small"
                              color="error"
                              onClick={() =>
                                setConfirmDelete({
                                  kind: 'question',
                                  id: row.id,
                                  name: row.name,
                                  isSystem: row.system,
                                })
                              }
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <STablePagination
              total={questionCount}
              limit={PAGE_SIZE}
              page={questionPage + 1}
              setPage={(page) => setQuestionPage(page - 1)}
              isLoading={questionsLoading}
            />
          </Box>
        )}

        {innerTab === 'blocks' && (
          <Box>
            <SToolbarBar
              mb={2}
              search={
                <TextField
                  size="small"
                  placeholder="Buscar blocos"
                  value={blockSearch}
                  onChange={(e) => {
                    setBlockSearch(e.target.value);
                    setBlockPage(0);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    ...toolbarSearchFieldSx,
                    width: { xs: '100%', sm: 280 },
                  }}
                />
              }
            >
              <SActionButton
                appearance="brand-icon"
                startIcon={<Add />}
                sx={{ height: '30px', minHeight: '30px' }}
                onClick={() => setCreateBlockOpen(true)}
              >
                Adicionar
              </SActionButton>
            </SToolbarBar>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nome</TableCell>
                  <TableCell>Descrição</TableCell>
                  <TableCell>Origem</TableCell>
                  <TableCell align="right" width={128}>
                    Ações
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {blocksLoading && (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Typography color="text.secondary">
                        Carregando…
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {!blocksLoading && (blocksResult?.data?.length ?? 0) === 0 && (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Typography color="text.secondary">
                        Nenhum bloco encontrado.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {!blocksLoading &&
                  blocksResult?.data?.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{row.name}</TableCell>
                      <TableCell sx={{ maxWidth: 360 }}>
                        <Typography
                          color="text.secondary"
                          noWrap
                          title={row.description ?? ''}
                        >
                          {row.description ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.system ? 'Sistema' : 'Empresa'}
                          variant={row.system ? 'outlined' : 'filled'}
                          color={row.system ? 'default' : 'primary'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={0.25}
                          justifyContent="flex-end"
                        >
                          <IconButton
                            aria-label="Ver detalhe"
                            size="small"
                            onClick={() => setBlockDetailId(row.id)}
                          >
                            <VisibilityOutlinedIcon fontSize="small" />
                          </IconButton>
                          {(!row.system || canDeleteSystemItems) && (
                            <IconButton
                              aria-label="Excluir bloco"
                              size="small"
                              color="error"
                              onClick={() =>
                                setConfirmDelete({
                                  kind: 'block',
                                  id: row.id,
                                  name: row.name,
                                  isSystem: row.system,
                                })
                              }
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <STablePagination
              total={blockCount}
              limit={PAGE_SIZE}
              page={blockPage + 1}
              setPage={(page) => setBlockPage(page - 1)}
              isLoading={blocksLoading}
            />
          </Box>
        )}

        <PreliminaryLibraryQuestionDetailDialog
          open={!!questionDetailId}
          onClose={() => setQuestionDetailId(null)}
          question={questionDetail}
          isLoading={!!questionDetailId && questionDetailLoading}
        />

        <PreliminaryLibraryBlockDetailDialog
          open={!!blockDetailId}
          onClose={() => setBlockDetailId(null)}
          block={blockDetail}
          isLoading={!!blockDetailId && blockDetailLoading}
        />

        <CreatePreliminaryLibraryQuestionDialog
          open={createQuestionOpen}
          onClose={() => setCreateQuestionOpen(false)}
          companyId={companyId}
        />

        <CreatePreliminaryLibraryBlockDialog
          open={createBlockOpen}
          onClose={() => setCreateBlockOpen(false)}
          companyId={companyId}
        />

        <Dialog
          open={!!confirmDelete}
          onClose={() => !deleteBusy && setConfirmDelete(null)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {confirmDelete?.kind === 'block'
              ? 'Excluir bloco da biblioteca'
              : 'Excluir pergunta da biblioteca'}
          </DialogTitle>
          <DialogContent>
            {confirmDelete?.kind === 'block' ? (
              <Typography variant="body2" sx={{ pt: 0.5 }}>
                Tem certeza que deseja excluir o bloco &quot;
                {confirmDelete?.name}
                &quot;? Ele deixará de aparecer na biblioteca.
              </Typography>
            ) : (
              <Typography variant="body2" sx={{ pt: 0.5 }}>
                Tem certeza que deseja excluir a pergunta &quot;
                {confirmDelete?.name}
                &quot;? Ela deixará de aparecer na biblioteca.
                {confirmDelete?.isSystem
                  ? ' Esta é uma pergunta global do sistema.'
                  : ' Se ainda estiver em algum bloco ativo, a exclusão será recusada.'}
              </Typography>
            )}
          </DialogContent>
          <SModalButtons sx={{ p: '16px' }} mt={0}>
            <SActionButton
              appearance="brand-light"
              onClick={() => setConfirmDelete(null)}
              disabled={deleteBusy}
            >
              Cancelar
            </SActionButton>
            <Button
              color="error"
              variant="contained"
              disabled={deleteBusy}
              onClick={handleConfirmDelete}
            >
              Excluir
            </Button>
          </SModalButtons>
        </Dialog>
      </SFlex>
    </>
  );
};
