import { useState } from 'react';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import { resolveFormResultAudience } from '../helpers/formResultAudience';
import {
  Autocomplete,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import type { OrganizationalGroup } from '../helpers/organizationalGrouping';
import { OrganizationalGroupingDialog } from './OrganizationalGroupingDialog';

export type FormResultScopeSelection = {
  organizationIds: string[];
  answers: Record<string, string[]>;
  display: string | null;
};
type Question = {
  id: string;
  textWithoutHtml: string;
  options: { id: string; text: string }[];
  answers: { participantsAnswersId: string; selectedOptionsIds: string[] }[];
};
export function FormResultScopeDialog({
  groups,
  questions,
  value,
  onApply,
  onClose,
}: {
  groups: OrganizationalGroup[];
  questions: Question[];
  value: FormResultScopeSelection;
  onApply: (value: FormResultScopeSelection) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<FormResultScopeSelection>(() => ({
    ...value,
    organizationIds: [...value.organizationIds],
    answers: Object.fromEntries(
      Object.entries(value.answers).map(([id, values]) => [id, [...values]]),
    ),
  }));
  const [structureOpen, setStructureOpen] = useState(false);
  const [removedAnswers, setRemovedAnswers] = useState(false);
  const questionsForOrganizations = (ids: string[]) => {
    const audience = resolveFormResultAudience(groups, ids, null);
    return questions.map((question) => {
      if (audience === null) return question;
      const available = new Set(
        question.answers
          .filter((answer) => audience.has(answer.participantsAnswersId))
          .flatMap((answer) => answer.selectedOptionsIds),
      );
      return {
        ...question,
        options: question.options.filter((option) => available.has(option.id)),
      };
    });
  };
  const availableQuestions = questionsForOrganizations(draft.organizationIds);
  const selectedGroups = groups.filter((group) =>
    draft.organizationIds.includes(group.id),
  );
  const structuralChoices = groups.length
    ? [
        { id: '__participant_workspace', label: 'Separar por estabelecimento' },
        { id: '__participant_sector', label: 'Separar por setor' },
      ]
    : [];
  const choices = [
    ...structuralChoices,
    ...questions.map((question) => ({
      id: question.id,
      label: `Separar por resposta: ${question.textWithoutHtml}`,
    })),
  ];
  return (
    <>
      <Dialog
        open
        onClose={onClose}
        fullWidth
        maxWidth="lg"
        aria-labelledby="form-result-scope-title"
        PaperProps={{ sx: { borderRadius: '24px', color: 'text.primary' } }}
      >
        <DialogTitle
          id="form-result-scope-title"
          color="text.primary"
          sx={{
            fontSize: { xs: 28, sm: 32 },
            fontWeight: 400,
            lineHeight: 1.25,
            py: 10,
          }}
        >
          Selecionar recorte
        </DialogTitle>
        <DialogContent dividers>
          <Typography color="text.secondary" sx={{ mb: 10 }}>
            Público da análise e organização dos resultados são escolhas
            independentes e podem ser combinadas. Você pode organizar os
            resultados sem restringir o público.
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 10,
              alignItems: 'stretch',
            }}
          >
            <Box
              component="section"
              aria-label="Público da análise"
              sx={{
                minWidth: 0,
                p: { xs: 8, sm: 12 },
                border: 1,
                borderColor: 'divider',
                borderRadius: '16px',
              }}
            >
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 5, mb: 6 }}
              >
                <PeopleOutlineIcon
                  sx={{ fontSize: 32, color: 'text.primary' }}
                />
                <Typography
                  component="h3"
                  color="text.primary"
                  sx={{ fontSize: 24, fontWeight: 400, lineHeight: 1.3 }}
                >
                  Público da análise
                </Typography>
              </Box>
              <Typography color="text.primary" sx={{ mb: 2 }}>
                Quem você quer analisar?
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mb: 10, minHeight: { md: 66 } }}
              >
                Escolha unidades, setores ou respostas para restringir o
                público. Sem seleção, todo o público autorizado será
                considerado.
              </Typography>
              {groups.length > 0 && (
                <>
                  <SActionButton
                    appearance="glass"
                    onClick={() => setStructureOpen(true)}
                  >
                    Selecionar unidades e setores
                  </SActionButton>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 4, mb: 8 }}
                  >
                    {selectedGroups.length
                      ? selectedGroups.map((group) => group.name).join('; ')
                      : 'Todas as unidades e setores'}
                  </Typography>
                </>
              )}
              {removedAnswers && (
                <Typography
                  role="status"
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 6 }}
                >
                  Filtros de respostas que não pertencem às unidades
                  selecionadas foram removidos desta seleção.
                </Typography>
              )}
              <Box sx={{ display: 'grid', gap: 8 }}>
                {availableQuestions.map((question) => (
                  <Autocomplete
                    key={question.id}
                    multiple
                    noOptionsText="Nenhuma resposta disponível nas unidades selecionadas"
                    disableCloseOnSelect
                    options={question.options}
                    getOptionLabel={(option) => option.text}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    value={question.options.filter((option) =>
                      draft.answers[question.id]?.includes(option.id),
                    )}
                    onChange={(_, options) =>
                      setDraft((current) => ({
                        ...current,
                        answers: {
                          ...current.answers,
                          [question.id]: options.map((option) => option.id),
                        },
                      }))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={question.textWithoutHtml}
                        placeholder="Todas as respostas"
                      />
                    )}
                  />
                ))}
              </Box>
            </Box>
            <Box
              component="section"
              aria-label="Organização dos resultados"
              sx={{
                minWidth: 0,
                p: { xs: 8, sm: 12 },
                border: 1,
                borderColor: 'divider',
                borderRadius: '16px',
              }}
            >
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 5, mb: 6 }}
              >
                <ViewColumnOutlinedIcon
                  sx={{ fontSize: 32, color: 'text.primary' }}
                />
                <Typography
                  component="h3"
                  color="text.primary"
                  sx={{ fontSize: 24, fontWeight: 400, lineHeight: 1.3 }}
                >
                  Organização dos resultados
                </Typography>
              </Box>
              <Typography color="text.primary" sx={{ mb: 2 }}>
                Como você quer visualizar?
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mb: 10, minHeight: { md: 66 } }}
              >
                Veja o público em uma visão geral ou separe os resultados para
                comparar grupos. Esta escolha não altera quem entra na análise.
              </Typography>
              <TextField
                select
                fullWidth
                label="Apresentação dos resultados"
                value={draft.display ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    display: event.target.value || null,
                  }))
                }
              >
                <MenuItem value="">Visão geral do público selecionado</MenuItem>
                {choices.map((choice) => (
                  <MenuItem key={choice.id} value={choice.id}>
                    {choice.label}
                  </MenuItem>
                ))}
                {questions.length === 0 && (
                  <MenuItem
                    disabled
                    sx={{
                      whiteSpace: 'normal',
                      '&&.Mui-disabled': { opacity: 1, color: 'text.primary' },
                    }}
                  >
                    <Box>
                      <Typography
                        component="div"
                        sx={{ font: 'inherit', color: 'text.primary' }}
                      >
                        Separar por resposta de caracterização do público:
                      </Typography>
                      <Typography
                        component="p"
                        sx={{
                          font: 'inherit',
                          color: 'text.primary',
                          opacity: 0.72,
                          mt: 2,
                          pl: 6,
                        }}
                      >
                        Nenhuma pergunta de caracterização do público foi
                        aplicada neste formulário.
                      </Typography>
                    </Box>
                  </MenuItem>
                )}
              </TextField>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 6 }}>
                Na Análise de Riscos, o recorte seleciona os setores exibidos.
                Diagnósticos e classificações mantêm os cálculos dos setores e
                agrupamentos de origem; não são recalculados a partir dos
                filtros de respostas.
              </Typography>
            </Box>
          </Box>
          <Box
            role="status"
            sx={{
              mt: 10,
              p: 8,
              bgcolor: 'action.hover',
              borderRadius: '12px',
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 10,
            }}
          >
            <Typography variant="body2" color="text.primary">
              Público:{' '}
              {selectedGroups.length
                ? `${selectedGroups.length} ${selectedGroups.length === 1 ? 'seleção' : 'seleções'} de unidades/setores`
                : 'Todas as unidades e setores'}
              {Object.values(draft.answers).some((ids) => ids.length)
                ? ' · Com filtros de respostas'
                : ''}
              .
            </Typography>
            <Typography variant="body2" color="text.primary">
              Exibição:{' '}
              {choices.find((choice) => choice.id === draft.display)?.label ??
                'Visão geral do público selecionado'}
              .
            </Typography>
          </Box>
        </DialogContent>
        <SModalButtons sx={{ p: 8, mt: 0, flexWrap: 'wrap' }}>
          <SActionButton appearance="brand-light" onClick={onClose}>
            Cancelar
          </SActionButton>
          <SActionButton
            appearance="glass"
            onClick={() =>
              setDraft({ organizationIds: [], answers: {}, display: null })
            }
          >
            Limpar seleção
          </SActionButton>
          <SActionButton
            appearance="brand-heavy"
            onClick={() => onApply(draft)}
          >
            Aplicar recorte
          </SActionButton>
        </SModalButtons>
      </Dialog>
      {structureOpen && (
        <OrganizationalGroupingDialog
          title="Selecionar o público por estrutura organizacional"
          showRespondents={false}
          groups={groups}
          counts={null}
          selectedIds={draft.organizationIds}
          onClose={() => setStructureOpen(false)}
          onApply={(ids) => {
            const available = questionsForOrganizations(ids);
            const answers = Object.fromEntries(
              Object.entries(draft.answers).map(([id, selected]) => {
                const options = new Set(
                  available
                    .find((question) => question.id === id)
                    ?.options.map((option) => option.id) ?? [],
                );
                return [id, selected.filter((option) => options.has(option))];
              }),
            );
            setRemovedAnswers(
              Object.entries(draft.answers).some(
                ([id, selected]) => selected.length !== answers[id]?.length,
              ),
            );
            setDraft((current) => ({
              ...current,
              organizationIds: ids,
              answers,
            }));
            setStructureOpen(false);
          }}
        />
      )}
    </>
  );
}
