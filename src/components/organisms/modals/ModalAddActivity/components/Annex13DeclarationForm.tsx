import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import {
  Autocomplete,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useFetchBrowseChemicalProducts } from '@v2/services/security/characterization/chemical-product/hooks/useFetchBrowseChemicalProducts';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import {
  annex13DeclarationContext,
  annex13DeclarationReviewed,
} from 'core/utils/annex13-declaration';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
export function Annex13DeclarationForm(props: IUseModalActivity) {
  const { companyId, router } = useGetCompanyId();
  const workspaceId = String(
    router.query.tabWorkspaceId || router.query.workspaceId || '',
  );
  const products = useFetchBrowseChemicalProducts({
    companyId: companyId || '',
    workspaceId,
  });
  const value = props.watch();
  const declaration = value.annex13Declaration || {
    version: 1,
    statement: '',
    reviewed: false,
  };
  const reviewed = annex13DeclarationReviewed(props.data.risk, value);
  const update = (patch: any) =>
    props.setValue(
      'annex13Declaration',
      { ...declaration, ...patch, reviewed: false, context: undefined },
      { shouldDirty: true },
    );
  return (
    <Stack spacing={6} sx={{ color: 'text.primary' }}>
      <Typography component="h3" color="text.primary">
        Caracterização técnica deste cenário
      </Typography>
      <Typography variant="body2" color="text.primary">
        Declare o agente ou produto utilizado, suas características relevantes e
        a relação com a atividade. Você pode concluir por esta caracterização
        técnica após sua revisão. Produto cadastrado e FDS são complementos
        opcionais.
      </Typography>
      <TextField
        label="Caracterização técnica declarada"
        value={declaration.statement}
        multiline
        minRows={3}
        inputProps={{ maxLength: 8000 }}
        disabled={props.loading}
        onChange={(e) => update({ statement: e.target.value })}
      />
      <Autocomplete
        noOptionsText="Nenhum produto encontrado. O vínculo é opcional."
        loadingText="Carregando produtos…"
        options={products.data || []}
        value={
          (products.data || []).find((p) => p.id === declaration.productId) ||
          null
        }
        getOptionLabel={(p) =>
          p.tradeName + (p.manufacturer ? ` — ${p.manufacturer}` : '')
        }
        isOptionEqualToValue={(a, b) => a.id === b.id}
        disabled={props.loading}
        loading={products.isLoading}
        onChange={(_, p) => update({ productId: p?.id })}
        renderInput={(p) => (
          <TextField
            {...p}
            label="Produto Químico vinculado (opcional)"
            FormHelperTextProps={{ sx: { color: 'text.primary' } }}
            helperText={
              products.error
                ? 'Produtos indisponíveis. Você pode continuar pela declaração técnica.'
                : 'A ausência de produto cadastrado não impede a conclusão.'
            }
          />
        )}
      />
      <FormControlLabel
        sx={{
          color: 'text.primary',
          '& .MuiFormControlLabel-label': { color: 'text.primary' },
        }}
        control={
          <Checkbox
            icon={<RadioButtonUncheckedIcon />}
            checkedIcon={<CheckCircleIcon />}
            checked={reviewed}
            disabled={props.loading || !declaration.statement.trim()}
            sx={{ '& .MuiSvgIcon-root': { borderRadius: '50%' } }}
            onChange={(_, checked) => {
              const next = { ...declaration, reviewed: checked };
              props.setValue(
                'annex13Declaration',
                {
                  ...next,
                  context: checked
                    ? annex13DeclarationContext(props.data.risk, {
                        ...value,
                        annex13Declaration: next,
                      })
                    : undefined,
                },
                { shouldDirty: true },
              );
            }}
          />
        }
        label="Revisei e adoto esta caracterização técnica para a atividade e o enquadramento selecionados."
      />
      {!reviewed && declaration.reviewed && (
        <Typography color="text.primary" variant="body2">
          A atividade, a seleção ou a declaração mudou. Revise novamente antes
          de concluir.
        </Typography>
      )}
    </Stack>
  );
}
