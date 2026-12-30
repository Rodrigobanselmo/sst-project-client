import { Annex11NeutralizationDialog } from './Annex11NeutralizationDialog';
import { useQueryClient } from 'react-query';
import { chemicalCriteria } from 'core/utils/chemical-measurement';
import { useRef, useState } from 'react';
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  FormControlLabel,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  MANGANESE_ACTIVITIES,
  MANGANESE_SOURCES,
  manganeseCriterionItem,
  manganeseAvailableItems,
  ManganeseAssessment,
  manganeseActivityContext,
  validManganeseAssessment,
  manganeseConclusion,
} from 'core/utils/manganese-conclusion';
import { EsocialFormSection, esocialFormFieldsSx } from './EsocialFormSection';
export function ManganeseCriteriaDialog({
  risk,
  row,
  onClose,
  onSave,
  disabled = false,
  workspaceId,
}: any) {
  const previous = row.activities?.manganeseAssessment;
  const [draft, setDraft] = useState<ManganeseAssessment>(() => ({
    version: 1,
    riskId: risk.id,
    activityIds: validManganeseAssessment(previous) ? previous.activityIds : [],
    notes: validManganeseAssessment(previous) ? previous.notes : '',
    context: manganeseActivityContext(risk, row),
  }));
  const initial = useRef(draft);
  const cache = useQueryClient();
  const [saving, setSaving] = useState(false),
    [error, setError] = useState(''),
    [basis, setBasis] = useState(false);
  const availableItems = manganeseAvailableItems(risk, row);
  const result = manganeseConclusion(risk, {
    ...row,
    activities: { ...row.activities, manganeseAssessment: draft },
  });
  const close = () => {
    if (!saving) onClose();
  };
  const save = async () => {
    if (saving || disabled || !validManganeseAssessment(draft)) return;
    setSaving(true);
    setError('');
    try {
      await onSave(draft);
      initial.current = draft;
      await cache.invalidateQueries();
    } catch (e: any) {
      setError(
        typeof e?.response?.data?.message === 'string'
          ? e.response.data.message
          : 'Não foi possível confirmar a gravação. A seleção foi mantida; tente novamente.',
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <Annex11NeutralizationDialog
      annex={12}
      row={row}
      workspaceId={workspaceId}
      onClose={onClose}
      readOnly={disabled}
      extraDirty={JSON.stringify(initial.current) !== JSON.stringify(draft)}
      extraSaving={saving}
      onSaveCriteria={save}
      criteriaSaveDisabled={!onSave || disabled || !validManganeseAssessment(draft) || saving}
      criteria={
        <Stack spacing={6}>
          <Stack spacing={8} sx={esocialFormFieldsSx}>
            <Typography color="text.primary">
              Cada grupo é habilitado quando há resultado válido do respectivo
              item da NR-15. Resultados ACGIH não habilitam esses grupos.
              Seleções anteriores são preservadas; as incompatíveis podem ser
              desmarcadas.
            </Typography>
            {([1, 2] as const).map((item) => (
              <Stack key={item} spacing={3}>
                <Typography color="text.primary">{`Item ${item} — ${item === 1 ? 'Poeiras' : 'Operações enumeradas / fumos'} — limite do cadastro: ${chemicalCriteria(risk).find((c) => manganeseCriterionItem(c) === item)?.limit || 'não informado'} mg/m³`}</Typography>
                {!availableItems.includes(item) &&
                  (MANGANESE_ACTIVITIES.some(
                    (a) => a.item === item && draft.activityIds.includes(a.id),
                  ) ? (
                    <Alert severity="warning">
                      Seleção anterior incompatível: não há resultado válido do
                      item {item}. As atividades marcadas foram preservadas.
                      Desmarque-as ou informe uma medição compatível; a
                      conclusão permanece inconclusiva.
                    </Alert>
                  ) : (
                    <Alert severity="info">
                      Atividades do item {item} indisponíveis: informe um
                      resultado válido desse item na medição.
                    </Alert>
                  ))}
                {MANGANESE_ACTIVITIES.filter((a) => a.item === item).map(
                  (a) => (
                    <FormControlLabel
                      key={a.id}
                      label={a.label}
                      disabled={
                        disabled ||
                        saving ||
                        (!availableItems.includes(item) &&
                          !draft.activityIds.includes(a.id))
                      }
                      sx={{
                        m: 0,
                        '& .MuiFormControlLabel-label': {
                          color: 'text.primary',
                        },
                      }}
                      control={
                        <SCircularCheckbox
                          checked={draft.activityIds.includes(a.id)}
                          onChange={(e) => {
                            if (
                              e.target.checked &&
                              !availableItems.includes(item)
                            )
                              return;
                            setDraft((d) => ({
                              ...d,
                              activityIds: e.target.checked
                                ? [...d.activityIds, a.id]
                                : d.activityIds.filter((id) => id !== a.id),
                            }));
                          }}
                        />
                      }
                    />
                  ),
                )}
              </Stack>
            ))}
            <TextField
              label="Descrição complementar (opcional)"
              fullWidth
              multiline
              minRows={2}
              value={draft.notes}
              inputProps={{ maxLength: 2000 }}
              disabled={disabled || saving}
              onChange={(e) =>
                setDraft((d) => ({ ...d, notes: e.target.value }))
              }
            />
            <Typography variant="body2" color="text.primary">
              A seleção não altera medições. Sem atividade compatível ou
              resultado de cada item selecionado, a conclusão permanece
              inconclusiva.
            </Typography>
            <Typography
              sx={(theme) => ({
                fontWeight: 700,
                color:
                  theme.palette.mode === 'dark'
                    ? theme.palette.primary.main
                    : theme.palette.text.primary,
              })}
            >
              {result.statusLabel}
            </Typography>
            <Typography
              variant="body2"
              color="text.primary"
              sx={{ whiteSpace: 'pre-line' }}
            >
              {result.summary}
            </Typography>
            <EsocialFormSection
              title="Base técnica e legal"
              expanded={basis}
              onChange={setBasis}
            >
              <Stack spacing={5}>
                <Typography
                  color="text.primary"
                  sx={{ whiteSpace: 'pre-wrap' }}
                >
                  {result.text}
                </Typography>
                {MANGANESE_SOURCES.map((s) => (
                  <Link
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.label}
                  </Link>
                ))}
              </Stack>
            </EsocialFormSection>
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
          <SModalButtons
            p={0}
            mt={0}
            buttons={[
              {
                text: saving ? 'Salvando…' : 'Salvar atividades',
                onClick: save,
                disabled:
                  saving || disabled || !validManganeseAssessment(draft),
              },
            ]}
          />
        </Stack>
      }
    />
  );
}
