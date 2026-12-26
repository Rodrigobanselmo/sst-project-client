import { ChemicalProductFormDialog } from '@v2/pages/companies/chemical-products/components/ChemicalProductFormDialog';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { CoalAssessmentControls } from '@v2/features/sst-operational/CoalAssessmentControls';
import { coalOperationDegree, isCoalAnnex13Operation, isCoalTstOccasionalNegative } from 'core/utils/coal-permanence';
import { ZeroExposureEvidenceForm } from './ZeroExposureEvidenceForm';
import { isZeroExposureRegime } from 'core/utils/zero-exposure-hold';
import { useEffect, useRef, useState } from 'react';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  Autocomplete,
  Box,
  Alert,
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
export function Annex13DeclarationForm(props: IUseModalActivity & { reviewAttempt?: number; section?: string }) {
  const panel = (id: string) => ({ display: props.section && props.section !== id ? 'none' : undefined });
  const [productDialog, setProductDialog] = useState(false);
  const consent = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!props.reviewAttempt || (props.section && props.section !== 'consent')) return;
    requestAnimationFrame(() => {
      consent.current?.scrollIntoView({ block: 'center' });
      consent.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
    });
  }, [props.reviewAttempt, props.section]);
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
  const coal = isCoalAnnex13Operation(value, props.data.risk);
  const currentExposure = props.data.exposure ?? props.data.occupationalRiskData?.exposure;
  const negative = isCoalTstOccasionalNegative(value, currentExposure, props.data.risk);
  const reviewed = annex13DeclarationReviewed(props.data.risk, value) && (!coal || declaration.coalPermanence?.exposure === currentExposure);
  const update = (patch: any) =>
    props.setValue(
      'annex13Declaration',
      { ...declaration, ...patch, reviewed: false, context: undefined },
      { shouldDirty: true },
    );
  return (
    <Stack spacing={6} sx={{ color: 'text.primary' }}>
      {negative && <Stack sx={panel('criterion')}><Typography role="status" color="text.primary" fontWeight={600}>Resultado pelos critérios informados: não caracterizada a insalubridade. Confirme o aceite final para adotar esta conclusão.</Typography></Stack>}
      <Stack spacing={3} sx={panel('statement')}>
      <Typography component="h3" color="text.primary">
        Caracterização técnica deste cenário
      </Typography>
      <Typography variant="body2" color="text.primary">
        {isZeroExposureRegime(props.data.risk) ? 'Descreva a base técnica e as limitações do cenário. A retirada da interrupção exige a comprovação específica abaixo, validada pelo responsável; o aceite desta descrição não basta.' : 'Declare o agente ou produto utilizado, suas características relevantes e a relação com a atividade. Você pode concluir por esta caracterização técnica após sua revisão. Produto cadastrado e FDS são complementos opcionais.'}
      </Typography>
      </Stack>
      {coal && <Stack spacing={4} sx={panel('criterion')}>

        <Box component="details"><Box component="summary" sx={{cursor:'pointer',color:'text.secondary'}}>Entender o critério de permanência</Box><Typography variant="body2" color="text.primary">As três hipóteses de carvão exigem trabalho ou atividade permanente. Frequência caracterizada: {currentExposure === 'HP' ? 'habitual e permanente' : currentExposure === 'HI' ? 'habitual e intermitente' : currentExposure === 'O' ? 'ocasional' : 'não definida'}. Revise o critério aplicável; a classificação do risco não substitui essa análise.</Typography></Box>
        <CoalAssessmentControls section="choice" mode={declaration.coalPermanence?.mode} policy={declaration.coalPermanence} degree={coalOperationDegree(value, props.data.risk)} draft disabled={props.loading}
          onProfessionalChange={patch => update({coalPermanence:{...declaration.coalPermanence,...patch,exposure:currentExposure}})}
          onChange={mode => update({ coalPermanence: { ...declaration.coalPermanence, mode, exposure: currentExposure } })} />
        <Box component="details"><Box component="summary" sx={{cursor:'pointer',color:'text.secondary'}}>Como interpretar as opções</Box><Typography variant="body2" color="text.primary">Na leitura estrita, somente a frequência habitual e permanente atende ao requisito. Pela Súmula 47, a intermitência isoladamente não afasta o adicional; contato ocasional exige análise profissional. No posicionamento próprio, defina e fundamente expressamente o resultado.</Typography></Box>
      </Stack>}
      {coal && declaration.coalPermanence?.mode === 'PROFESSIONAL' && <Stack sx={panel('position')}>
        <CoalAssessmentControls section="position" mode={declaration.coalPermanence.mode} policy={declaration.coalPermanence} degree={coalOperationDegree(value, props.data.risk)} draft disabled={props.loading}
          onProfessionalChange={patch => update({coalPermanence:{...declaration.coalPermanence,...patch,exposure:currentExposure}})}
          onChange={mode => update({coalPermanence:{...declaration.coalPermanence,mode,exposure:currentExposure}})} />
      </Stack>}
      <Stack sx={panel('statement')}>
      <TextField
        label="Caracterização técnica declarada"
        value={declaration.statement}
        multiline
        minRows={3}
        inputProps={{ maxLength: 8000 }}
        disabled={props.loading}
        onChange={(e) => update({ statement: e.target.value })}
      />
      </Stack>
      <Stack spacing={4} sx={panel('product')}>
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
        onChange={(_, p) => update({ productId: p?.id, productWaived: undefined })}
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
      <Stack direction="row" gap={3} flexWrap="wrap">
        <SActionButton disabled={props.loading || !companyId || !workspaceId} onClick={() => setProductDialog(true)}>Cadastrar produto químico com FDS/FISPQ</SActionButton>
        <SActionButton disabled={props.loading || declaration.productWaived === true} onClick={() => update({productId:undefined,productWaived:true})}>Prosseguir sem vincular produto químico</SActionButton>
      </Stack>
      <Typography variant="body2" color="text.secondary">{declaration.productWaived ? 'Sem vínculo — dispensado. A dispensa é apenas do vínculo cadastral; a caracterização técnica continua necessária.' : declaration.productId ? 'Produto vinculado. Confira a correspondência com a atividade avaliada.' : 'Você pode vincular um produto ou dispensar esse complemento. Nenhuma opção é escolhida automaticamente.'}</Typography>
      </Stack>
      {companyId && workspaceId && <ChemicalProductFormDialog open={productDialog} companyId={companyId} workspaceId={workspaceId} onClose={() => {setProductDialog(false); void products.refetch();}} />}
      <Stack sx={panel('evidence')}>
      {isZeroExposureRegime(props.data.risk) && <ZeroExposureEvidenceForm risk={props.data.risk} row={props.data.occupationalRiskData} activities={value} value={declaration.zeroExposureEvidence} disabled={props.loading} onChange={zeroExposureEvidence=>update({zeroExposureEvidence})}/>}
      </Stack>
      <Stack ref={consent} sx={{ ...panel('consent'), p: 4, borderRadius: '12px', border: '1px solid', borderColor: props.reviewAttempt && !reviewed ? 'error.main' : 'transparent' }}>
      <FormControlLabel
        sx={{
          color: 'text.primary',
          '& .MuiFormControlLabel-label': { color: 'text.primary' },
        }}
        control={
          <SCircularCheckbox
            inputProps={{ 'aria-invalid': !!props.reviewAttempt && !reviewed, 'aria-describedby': 'annex13-review-help' }}
            checked={reviewed}
            disabled={props.loading || (!negative && !declaration.statement.trim()) || (coal && (!declaration.coalPermanence?.mode || !['HP','HI','O'].includes(String(currentExposure))))}
            sx={{ '& .MuiSvgIcon-root': { borderRadius: '50%' } }}
            onChange={(_, checked) => {
              const next = { ...declaration, ...(coal && declaration.coalPermanence && { coalPermanence: { ...declaration.coalPermanence, exposure: currentExposure as 'HP' | 'HI' | 'O' } }), reviewed: checked };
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
        label={negative ? "Revisei a atividade, a exposição ocasional e o critério escolhido e adoto a conclusão de não caracterização da insalubridade por essa hipótese." : "Revisei e adoto esta caracterização técnica para a atividade e o enquadramento selecionados."}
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
