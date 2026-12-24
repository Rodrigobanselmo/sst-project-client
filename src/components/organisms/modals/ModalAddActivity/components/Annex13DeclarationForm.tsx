import { ZeroExposureEvidenceForm } from './ZeroExposureEvidenceForm';
import { isZeroExposureRegime } from 'core/utils/zero-exposure-hold';
import { useEffect, useRef } from 'react';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  Autocomplete,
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
export function Annex13DeclarationForm(props: IUseModalActivity & { reviewAttempt?: number }) {
  const consent = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!props.reviewAttempt) return;
    requestAnimationFrame(() => {
      consent.current?.scrollIntoView({ block: 'center' });
      consent.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
    });
  }, [props.reviewAttempt]);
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
        {isZeroExposureRegime(props.data.risk) ? 'Descreva a base técnica e as limitações do cenário. A retirada da interrupção exige a comprovação específica abaixo, validada pelo responsável; o aceite desta descrição não basta.' : 'Declare o agente ou produto utilizado, suas características relevantes e a relação com a atividade. Você pode concluir por esta caracterização técnica após sua revisão. Produto cadastrado e FDS são complementos opcionais.'}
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
      {isZeroExposureRegime(props.data.risk) && <ZeroExposureEvidenceForm risk={props.data.risk} row={props.data.occupationalRiskData} activities={value} value={declaration.zeroExposureEvidence} disabled={props.loading} onChange={zeroExposureEvidence=>update({zeroExposureEvidence})}/>}
      <Stack ref={consent} sx={{ p: 4, borderRadius: '12px', border: '1px solid', borderColor: props.reviewAttempt && !reviewed ? 'error.main' : 'transparent' }}>
      <FormControlLabel
        sx={{
          color: 'text.primary',
          '& .MuiFormControlLabel-label': { color: 'text.primary' },
        }}
        control={
          <SCircularCheckbox
            inputProps={{ 'aria-invalid': !!props.reviewAttempt && !reviewed, 'aria-describedby': 'annex13-review-help' }}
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
      {!reviewed && (!!props.reviewAttempt || declaration.reviewed) && (
        <Typography id="annex13-review-help" role={props.reviewAttempt ? "alert" : undefined} color={props.reviewAttempt ? "error.main" : "text.primary"} variant="body2">
          Confirme o aceite acima para continuar. A atividade, a seleção ou a declaração mudou. Revise novamente antes
          de concluir.
        </Typography>
      )}
      </Stack>
    </Stack>
  );
}
