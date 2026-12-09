import { browseHierarchyGroups } from '@v2/services/forms/hierarchy-group/browse-hierarchy-groups/service/browse-hierarchy-groups.service';
import { useState } from 'react';
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { browseFormQuestionsAnswersRisks } from '@v2/services/forms/form-questions-answers/browse-form-questions-answers-risks/service/browse-form-questions-answers-risks.service';
import { SectorPicker } from '../FormQuestionsDashboard/components/FormHierarchyGroupManager/components/SectorPicker';
import { HierarchyGroupOption } from '../FormQuestionsDashboard/components/FormHierarchyGroupManager/helpers/formatHierarchyGroupOptionLabel';

export function SectorStructureSelector({
  companyId,
  applicationId,
  availableIds,
  unavailableDiagnosticIds,
  onSelect,
}: {
  companyId: string;
  applicationId: string;
  availableIds: string[];
  unavailableDiagnosticIds: string[];
  onSelect: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [options, setOptions] = useState<HierarchyGroupOption[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  async function launch() {
    setOpen(true);
    setSelected([]);
    setLoading(true);
    setError(false);
    try {
      const [result, groups] = await Promise.all([
        browseFormQuestionsAnswersRisks({ companyId, applicationId }),
        browseHierarchyGroups({ companyId, applicationId }),
      ]);
      if (!result) throw new Error('Setores indisponíveis');
      const groupedIds = new Set(groups.flatMap((group) => group.hierarchyIds));
      setOptions(
        Object.values(result.eligibleEntityMap ?? {}).filter(
          (sector) => !groupedIds.has(sector.id),
        ),
      );
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <TextField
        fullWidth
        size="small"
        label="Buscar setores na estrutura da empresa"
        placeholder="Clique para navegar por empresas, estabelecimentos e setores"
        value=""
        onClick={launch}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            void launch();
          }
        }}
        InputProps={{ readOnly: true }}
        inputProps={{ 'aria-haspopup': 'dialog' }}
        helperText="Selecione os setores na estrutura e depois arraste-os para um grupo. Setores já agrupados não são exibidos."
        FormHelperTextProps={{ sx: { color: 'text.primary' } }}
        sx={{ my: 6 }}
      />
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle sx={{ color: 'text.primary' }}>
          Selecionar setores para o planejamento
        </DialogTitle>
        <DialogContent
          sx={{
            pt: '16px !important',
            '& .MuiFormHelperText-root': { color: 'text.primary' },
            '& .MuiOutlinedInput-root': { borderRadius: '24px' },
          }}
        >
          {loading ? (
            <Typography color="text.primary">Carregando estrutura…</Typography>
          ) : error ? (
            <Alert severity="error">
              Não foi possível carregar a estrutura. Feche e tente novamente.
            </Alert>
          ) : (
            <SectorPicker
              circularSelection
              diagnosticAvailability={
                new Map(
                  availableIds.map((id) => [
                    id,
                    !unavailableDiagnosticIds.includes(id),
                  ]),
                )
              }
              options={options.filter((option) =>
                availableIds.includes(option.id),
              )}
              selected={selected}
              onChange={setSelected}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 6 }}>
          <SModalButtons
            mt={0}
            buttons={[
              { text: 'Cancelar', onClick: () => setOpen(false) },
              {
                text: 'Adicionar ao planejamento',
                disabled: loading || error || !selected.length,
                onClick: () => {
                  onSelect(selected.filter((id) => availableIds.includes(id)));
                  setOpen(false);
                },
              },
            ]}
          />
        </DialogActions>
      </Dialog>
    </>
  );
}
