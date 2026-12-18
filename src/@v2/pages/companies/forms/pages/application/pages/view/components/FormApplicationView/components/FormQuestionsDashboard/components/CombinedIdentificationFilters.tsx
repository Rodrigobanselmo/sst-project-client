import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import CompareArrowsOutlinedIcon from '@mui/icons-material/CompareArrowsOutlined';
import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  FormControlLabel,
  ButtonBase,
  Box,
  Button,
  Checkbox,
  TextField,
  Typography,
} from '@mui/material';
type Question = {
  id: string;
  textWithoutHtml: string;
  options: Array<{ id: string; text: string }>;
};
export function CombinedIdentificationFilters({
  questions,
  value,
  onChange,
  grouping,
  command = false,
  triggerLabel,
}: {
  command?: boolean;
  triggerLabel?: string;
  grouping?: {
    getGroups: (questionId: string) => Array<{ id: string; name: string; participantIds: Set<string> }>;
    onApply: (questionId: string | null, ids: string[]) => void;
    questionId: string | null;
    groups: Array<{ id: string; name: string; participantIds: Set<string> }>;
    selectedIds: string[];
    onQuestionChange: (id: string | null) => void;
    onGroupsChange: (ids: string[]) => void;
    onClear: () => void;
  };
  questions: Question[];
  value: Record<string, string[]>;
  onChange: (v: Record<string, string[]>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftQuestion, setDraftQuestion] = useState<string | null>(null);
  const [groupSearch, setGroupSearch] = useState('');
  const [draftFilters, setDraftFilters] = useState<Record<string, string[]>>({});
  const [draftIds, setDraftIds] = useState<string[]>([]);
  const openPanel = () => {
    setGroupSearch('');
    setDraftFilters(Object.fromEntries(Object.entries(value).map(([id, ids]) => [id, [...ids]])));
    setDraftQuestion(grouping ? grouping.questionId : questions[0]?.id ?? null);
    setDraftIds(grouping?.selectedIds ?? []);
    setOpen(true);
  };
  const draftGroups = grouping && draftQuestion ? grouping.getGroups(draftQuestion) : [];
  const filterQuestion = questions.find((question) => question.id === draftQuestion);
  if (!questions.length) return null;
  const count = grouping
    ? grouping.selectedIds.length
    : Object.values(value).filter((v) => v.length).length;
  const title = grouping
    ? 'Comparar por respostas de identificação'
    : 'Filtrar por respostas de identificação';
  return (
    <Box>
      {command ? (
        <SActionButton
          appearance="command"
          startIcon={
            grouping ? <CompareArrowsOutlinedIcon /> : <FilterAltOutlinedIcon />
          }
          onClick={() => {
            openPanel();
          }}
        >
          {triggerLabel ?? title}
          {count ? ` (${count})` : ''}
        </SActionButton>
      ) : (
        <Button
          variant="outlined"
          sx={{
            minHeight: 40,
            color: 'text.secondary',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': {
              borderColor: 'text.secondary',
              bgcolor: 'action.hover',
            },
          }}
          onClick={() => {
            openPanel();
          }}
        >
          {triggerLabel ?? title}
          {count ? ` (${count})` : ''}
        </Button>
      )}
      {count > 0 && !grouping && (
        <Button onClick={() => onChange({})}>
          Limpar filtros de identificação
        </Button>
      )}
      {grouping && (
        <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="lg" aria-labelledby="identification-comparison-title" PaperProps={{ sx: { borderRadius: '24px', height: 'min(760px, calc(100dvh - 48px))', maxHeight: 'calc(100dvh - 48px)', color: 'text.primary' } }}>
          <DialogTitle id="identification-comparison-title" sx={{ color: 'text.primary', fontSize: 24, fontWeight: 600, px: 12, pt: 10 }}>Comparar por respostas de identificação</DialogTitle>
          <DialogContent sx={{ px: 12, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
            <Typography color="text.secondary" sx={{ mb: 8, fontSize: 16 }}>Escolha o campo e marque os grupos. A comparação será atualizada ao aplicar.</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(260px, 0.8fr) minmax(0, 1.6fr)' }, gap: 12, flex: 1, minHeight: 0, overflowY: { xs: 'auto', md: 'hidden' } }}>
              <Box sx={{ overflowY: { md: 'auto' }, pr: 2 }}>
                <Typography color="text.primary" fontWeight={600} fontSize={18} sx={{ mb: 4 }}>Comparar por</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {questions.map((question) => <ButtonBase key={question.id} aria-pressed={draftQuestion === question.id} onClick={() => { setDraftQuestion(question.id); setGroupSearch(''); setDraftIds(grouping.getGroups(question.id).map((group) => group.id)); }} sx={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start', gap: 4, px: 5, py: 5, borderRadius: '12px', color: draftQuestion === question.id ? 'primary.main' : 'text.primary', bgcolor: draftQuestion === question.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: 'action.hover' }, '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' } }}>
                    {draftQuestion === question.id ? <CheckCircleOutlineIcon sx={{ flexShrink: 0 }} /> : <RadioButtonUncheckedIcon sx={{ flexShrink: 0, color: 'text.secondary' }} />}
                    <Typography color="inherit" sx={{ fontSize: 17, lineHeight: 1.5 }}>{question.textWithoutHtml}</Typography>
                  </ButtonBase>)}
                </Box>
                {grouping.questionId && <SActionButton appearance="command" sx={{ mt: 6 }} onClick={() => { setDraftQuestion(null); setDraftIds([]); }}>Remover comparação</SActionButton>}
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, mb: 4 }}>
                  <Typography color="text.primary" fontWeight={600} fontSize={18}>Grupos{draftQuestion ? ` · ${draftIds.length} selecionados` : ''}</Typography>
                  {draftQuestion && <><SActionButton appearance="command" onClick={() => setDraftIds(draftGroups.map((group) => group.id))}>Marcar todos</SActionButton><SActionButton appearance="command" onClick={() => setDraftIds([])}>Limpar</SActionButton></>}
                </Box>
                {draftQuestion ? <>
                  <TextField size="small" label="Buscar grupo" value={groupSearch} onChange={(event) => setGroupSearch(event.target.value)} sx={{ mb: 5 }} />
                  <Box sx={{ overflowY: 'auto', minHeight: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, alignContent: 'start', gap: 3, pr: 2 }}>
                    {draftGroups.filter((group) => group.name.toLocaleLowerCase().includes(groupSearch.toLocaleLowerCase())).map((group) => <FormControlLabel key={group.id} sx={{ m: 0, alignItems: 'flex-start', '& .MuiFormControlLabel-label': { color: 'text.primary', fontSize: 16, lineHeight: 1.5, pt: 2 } }} label={group.name} control={<Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleOutlineIcon />} checked={draftIds.includes(group.id)} onChange={(_, checked) => setDraftIds((ids) => checked ? [...ids, group.id] : ids.filter((id) => id !== group.id))} sx={{ p: 2, mr: 2 }} />} />)}
                    {!draftGroups.length && <Typography color="text.secondary">Nenhum grupo disponível neste recorte.</Typography>}
                  </Box>
                </> : <Typography color="text.secondary" sx={{ mt: 6, fontSize: 17 }}>Selecione um campo à esquerda para visualizar seus grupos.</Typography>}
              </Box>
            </Box>
          </DialogContent>
          <SModalButtons sx={{ px: 12, py: 8, mt: 0, flexShrink: 0 }}>
            <SActionButton appearance="brand-light" onClick={() => setOpen(false)}>Cancelar</SActionButton>
            <SActionButton appearance="brand-heavy" disabled={draftQuestion ? !draftIds.length : !grouping.questionId} onClick={() => { grouping.onApply(draftQuestion, draftIds); setOpen(false); }}>Aplicar comparação</SActionButton>
          </SModalButtons>
        </Dialog>
      )}
      {!grouping && (
        <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="lg" aria-labelledby="identification-filters-title" PaperProps={{ sx: { borderRadius: '24px', height: 'min(760px, calc(100dvh - 48px))', maxHeight: 'calc(100dvh - 48px)', color: 'text.primary' } }}>
          <DialogTitle id="identification-filters-title" sx={{ color: 'text.primary', fontSize: 24, fontWeight: 600, px: 12, pt: 10 }}>Filtrar por respostas de identificação</DialogTitle>
          <DialogContent sx={{ px: 12, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
            <Typography color="text.secondary" sx={{ mb: 8, fontSize: 16 }}>Selecione as respostas em cada campo. Opções do mesmo campo são somadas; campos diferentes são combinados. Sem seleção, todas as opções são consideradas. As alterações serão aplicadas ao confirmar.</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(260px, 0.8fr) minmax(0, 1.6fr)' }, gap: 12, flex: 1, minHeight: 0, overflowY: { xs: 'auto', md: 'hidden' } }}>
              <Box sx={{ overflowY: { md: 'auto' }, pr: 2 }}>
                <Typography color="text.primary" fontWeight={600} fontSize={18} sx={{ mb: 4 }}>Filtrar por</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {questions.map((question) => <ButtonBase key={question.id} aria-pressed={draftQuestion === question.id} onClick={() => { setDraftQuestion(question.id); setGroupSearch(''); }} sx={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start', gap: 4, px: 5, py: 5, borderRadius: '12px', color: draftQuestion === question.id ? 'primary.main' : 'text.primary', bgcolor: draftQuestion === question.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: 'action.hover' }, '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' } }}>
                    {draftQuestion === question.id ? <CheckCircleOutlineIcon sx={{ flexShrink: 0 }} /> : <RadioButtonUncheckedIcon sx={{ flexShrink: 0, color: 'text.secondary' }} />}
                    <Typography color="inherit" sx={{ fontSize: 17, lineHeight: 1.5 }}>{question.textWithoutHtml}{draftFilters[question.id]?.length ? ` (${draftFilters[question.id].length})` : ''}</Typography>
                  </ButtonBase>)}
                </Box>
                <SActionButton appearance="command" sx={{ mt: 6 }} onClick={() => setDraftFilters({})}>Limpar todos os filtros</SActionButton>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                {filterQuestion && <>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, mb: 4 }}>
                    <Typography color="text.primary" fontWeight={600} fontSize={18}>Respostas · {draftFilters[filterQuestion.id]?.length ? `${draftFilters[filterQuestion.id].length} selecionadas` : 'Todas as opções'}</Typography>
                    <SActionButton appearance="command" onClick={() => setDraftFilters((filters) => ({ ...filters, [filterQuestion.id]: filterQuestion.options.map((option) => option.id) }))}>Marcar todas</SActionButton>
                    <SActionButton appearance="command" onClick={() => setDraftFilters((filters) => ({ ...filters, [filterQuestion.id]: [] }))}>Limpar</SActionButton>
                  </Box>
                  <TextField size="small" label="Buscar resposta" value={groupSearch} onChange={(event) => setGroupSearch(event.target.value)} sx={{ mb: 5 }} />
                  <Box sx={{ overflowY: 'auto', minHeight: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, alignContent: 'start', gap: 3, pr: 2 }}>
                    {filterQuestion.options.filter((option) => option.text.toLocaleLowerCase().includes(groupSearch.toLocaleLowerCase())).map((option) => <FormControlLabel key={option.id} sx={{ m: 0, alignItems: 'flex-start', '& .MuiFormControlLabel-label': { color: 'text.primary', fontSize: 16, lineHeight: 1.5, pt: 2 } }} label={option.text} control={<Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleOutlineIcon />} checked={(draftFilters[filterQuestion.id] ?? []).includes(option.id)} onChange={(_, checked) => setDraftFilters((filters) => ({ ...filters, [filterQuestion.id]: checked ? [...(filters[filterQuestion.id] ?? []), option.id] : (filters[filterQuestion.id] ?? []).filter((id) => id !== option.id) }))} sx={{ p: 2, mr: 2 }} />} />)}
                  </Box>
                </>}
              </Box>
            </Box>
          </DialogContent>
          <SModalButtons sx={{ px: 12, py: 8, mt: 0, flexShrink: 0 }}>
            <SActionButton appearance="brand-light" onClick={() => setOpen(false)}>Cancelar</SActionButton>
            <SActionButton appearance="brand-heavy" onClick={() => { onChange(Object.fromEntries(Object.entries(draftFilters).filter(([, ids]) => ids.length > 0))); setOpen(false); }}>Aplicar filtros</SActionButton>
          </SModalButtons>
        </Dialog>
      )}
    </Box>
  );
}
