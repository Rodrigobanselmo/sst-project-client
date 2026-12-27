import {Annex11SampleForm} from './Annex11SampleForm';
import {Annex11JourneyPanel} from '@v2/features/sst-operational/Annex11JourneyPanel';
import {validAnnex11Journey} from 'core/utils/annex11-journey';
import { isSilicaNormalizedRisk } from 'core/utils/silica-normalized-conclusion';
import { SilicaNormalizationInfo } from '@v2/features/sst-operational/SilicaNormalizationInfo';
import { isManganeseRisk } from 'core/utils/manganese-conclusion';
import React, { useState } from 'react';
import { isAsbestosRisk } from 'core/utils/asbestos-conclusion';
import {
  currentChemicalRecords,
  nextMeasurementDay,
} from 'core/utils/chemical-measurement-history';
import { civilDateDisplay } from '@v2/features/sst-operational/civil-date';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { MeasurementChangeDialog } from './MeasurementChangeDialog';
import { Controller } from 'react-hook-form';
import { Alert, Box, Link, Stack, TextField, Typography } from '@mui/material';
import {
  chemicalNumber,
  chemicalCriteria,
  chemicalResultAtDate,
  chemicalMeasurementToday,
  fractionLabel,
  resultNumber,
  sameCriterion,
} from 'core/utils/chemical-measurement';
import { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export const QuiForm = (props: IUseModalQuantity) => {
 const {
  control,
  data,
  clearMeasurementError,
  measurementChanges,
  chooseMeasurementChange,
  setJourney,
  initialAnnex11Journey,
} = props;
  const silica=isSilicaNormalizedRisk(data.risk);
  const options = chemicalCriteria(data.risk);
  const registered = currentChemicalRecords(data.risk, data);
  const today = chemicalMeasurementToday();
  const [choosing, setChoosing] = useState<string>();
  const orphaned = Object.entries(data.chemicalResults || {}).filter(
    ([id, result]) =>
      !options.some((o) => o.id === id && sameCriterion(result.criterion, o)),
  );
  if(String(data.risk?.appendix)==='11')return <Annex11SampleForm {...props}/>;
  return (
    <Stack
      spacing={10}
      sx={{ width: { xs: '100%', sm: 700 }, maxWidth: '100%', mt: 8 }}
    >
      <Alert severity="info">
        Os dados atuais abaixo continuam vigentes até você salvar uma alteração.
        Para atualizar um resultado, escolha corrigir o dado atual ou adicionar
        uma nova medição com histórico.
      </Alert>
      {String(data.risk?.appendix)==='11'&&options.some(o=>o.field==='nr15lt'&&o.type==='JOURNEY')&&<Annex11JourneyPanel groupId={data.homogeneousGroupId} initial={initialAnnex11Journey} onChange={setJourney}/>}
      {silica && <SilicaNormalizationInfo risk={data.risk}/>}
      {!!Object.keys(registered).length && (
        <Box
          sx={{ border: 1, borderColor: 'divider', borderRadius: '24px', p: 8 }}
        >
          <Typography color="text.primary" sx={{ fontSize: 16, mb: 6 }}>
            Dados atuais registrados — vigentes
          </Typography>
          <Stack spacing={6}>
            {Object.values(registered).map((latest) => {
              const row =
                chemicalResultAtDate(data, latest.result.criterion.id) ||
                latest;
              return (
                <Box key={row.result.criterion.id}>
                  <Typography color="text.primary">
                    {row.result.criterion.label}:{' '}
                    <strong>
                      {row.result.value} {row.result.criterion.unit}
                    </strong>
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {row.effectiveFrom
                      ? `Vigente desde ${civilDateDisplay(row.effectiveFrom)}`
                      : 'Início de vigência não informado'}{' '}
                    ·{' '}
                    {row.measuredOn
                      ? `Coleta: ${civilDateDisplay(row.measuredOn)}`
                      : 'Data da coleta não informada'}
                  </Typography>
                  {latest.effectiveFrom && latest.effectiveFrom > today && (
                    <Typography variant="body2" color="text.primary">
                      Próximo dado programado: {latest.result.value}{' '}
                      {latest.result.criterion.unit}, a partir de{' '}
                      {civilDateDisplay(latest.effectiveFrom)}.
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Stack>
          <Typography variant="body2" color="text.primary" sx={{ mt: 6 }}>
            Estes são os dados em uso. Os campos de edição abaixo preparam uma
            alteração; ainda não são uma nova medição salva.
          </Typography>
        </Box>
      )}
      {!!orphaned.length && (
        <Alert severity="warning">
          Resultados anteriores que precisam de revisão:{' '}
          {orphaned
            .map(
              ([id, r]) =>
                `${r.criterion.label}: ${r.value} ${r.criterion.unit}`,
            )
            .join(' · ')}
          . Eles não serão usados com um limite diferente.
        </Alert>
      )}
      {!options.length && (
        <Alert severity="warning">
          Nenhum limite de exposição cadastrado para este fator. Complete o
          cadastro antes de informar resultados.
        </Alert>
      )}
      {options.map((option, optionIndex) => {
        const optionLabel=silica && option.field==='nr15lt'?'NR-15 — Resultado em percentual do LT próprio da amostra':option.label;
        const saved = (data as any).chemicalResults?.[option.id];
        const current = sameCriterion(saved?.criterion, option);
        const active = registered[option.id],
          choice = measurementChanges[option.id];
        const timeline =
          data.chemicalMeasurementTimeline?.criteria?.[option.id];
        const inUse = chemicalResultAtDate(data, option.id) || active;
        const closed =
          timeline?.history?.filter((row) => row.effectiveThrough < today) ||
          [];
        const planned = [
          ...(timeline?.history || []),
          ...(active ? [active] : []),
        ].filter((row) => row.effectiveFrom && row.effectiveFrom > today);
        return (
          <Box
            key={option.id}
            sx={{
              borderTop: optionIndex === 0 ? 1 : 0,
              borderBottom: 1,
              borderColor: 'divider',
              pt: optionIndex === 0 ? 10 : 0,
              pb: 10,
            }}
          >
            <Typography color="text.primary" sx={{ mb: 3, fontWeight: 400 }}>
              {optionLabel}
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mb: 6 }}>
              Tipo:{' '}
              {
                (
                  {
                    JOURNEY: silica && option.field==='nr15lt'?'percentual do limite de tolerância próprio da amostra':'concentração média ponderada no tempo da jornada',
                    STEL: 'curta duração',
                    CEILING: 'teto',
                    MAXIMUM: 'valor máximo',
                  } as const
                )[option.type]
              }{' '}
              · Fração: {isManganeseRisk(data.risk) && option.field === 'nr15lt' ? 'Sem distinção respirável/inalável no texto da NR-15' : isAsbestosRisk(data.risk) && option.fraction === 'RESPIRABLE' ? 'Fibras respiráveis' : fractionLabel(option.fraction)}
            </Typography>
            {option.field === 'nr15lt' && option.type === 'JOURNEY' && (
              <Typography variant="body2" color="text.primary" sx={{ mb: 6 }}>
                {silica ? 'Informe o percentual já calculado: (concentração medida ÷ LT próprio da amostra) × 100. Não informe teor de quartzo nem concentração em mg/m³ neste campo.' : isManganeseRisk(data.risk) ? 'Informe a concentração de manganês compatível com o cenário e a amostragem, para jornada de até 8 horas. Preencha somente os critérios efetivamente avaliados.' : 'Informe a concentração representativa da jornada. A técnica de amostragem e o tratamento dos resultados devem constar no laudo; a média aritmética de amostras instantâneas prevista no Anexo 11 não altera a denominação do critério de exposição.'}
              </Typography>
            )}
            {!!option.notes && (
              <Typography variant="body2" color="text.primary" sx={{ mb: 6 }}>
                {option.notes.startsWith('Exclusivo de crisotila.') ? <>
                  <Box component="strong" sx={(theme) => ({ fontWeight: 700, color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.primary.onSoftBackground, backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.primary.softBackground, borderRadius: '4px', px: 1 })}>Exclusivo de crisotila.</Box>
                  {option.notes.slice('Exclusivo de crisotila.'.length)}
                </> : option.notes}
              </Typography>
            )}
            {isAsbestosRisk(data.risk) && option.source === 'ACGIH' &&
              data.risk?.json?.asbestosAcgihReview?.sources?.map((source: { title: string; url: string }) =>
                /^https:\/\//.test(source.url) ? (
                  <Typography key={source.url} variant="body2" sx={{ mb: 3 }}>
                    <Link href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</Link>
                  </Typography>
                ) : null,
              )}
            {saved && !current && (
              <Alert severity="warning" sx={{ mb: 6 }}>
                O limite cadastrado mudou. Resultado anterior preservado:{' '}
                {saved.value} {saved.criterion?.unit}. Revise a associação.
              </Alert>
            )}
            {active && (
              <Stack spacing={4} sx={{ mb: 8 }}>
                <Typography color="text.primary">
                  Dado atual vigente:{' '}
                  <strong>
                    {inUse.result.value} {inUse.result.criterion.unit}
                  </strong>
                </Typography>
                <SActionButton
                  onClick={() => setChoosing(option.id)}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {' '}
                  {choice
                    ? 'Rever escolha de atualização'
                    : active.effectiveFrom && active.effectiveFrom > today
                      ? 'Revisar medição programada'
                      : 'Atualizar este resultado'}{' '}
                </SActionButton>
                {choice && (
                  <Alert severity="info">
                    Rascunho não salvo —{' '}
                    {choice.intent === 'CORRECTION'
                      ? 'correção do dado atual; a vigência será mantida'
                      : `nova medição; dado atual até ${civilDateDisplay(choice.previousEndOn!)}, inclusive, e novo vigente desde ${civilDateDisplay(nextMeasurementDay(choice.previousEndOn!))}`}
                    .
                  </Alert>
                )}
              </Stack>
            )}
            {!!planned.length && (
              <Box
                sx={{
                  mb: 8,
                  p: 6,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '24px',
                }}
              >
                <Typography color="text.primary">
                  Medições programadas — ainda não vigentes
                </Typography>
                {planned.map((row) => (
                  <Typography key={row.revision} color="text.primary">
                    {row.result.value} {row.result.criterion.unit} — desde{' '}
                    {civilDateDisplay(row.effectiveFrom!)}
                  </Typography>
                ))}
              </Box>
            )}
            {!!closed.length && (
              <Box
                component="details"
                sx={{
                  mb: 8,
                  p: 6,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '24px',
                }}
              >
                <Typography
                  component="summary"
                  color="text.primary"
                  sx={{ cursor: 'pointer' }}
                >
                  Histórico encerrado — {closed.length} registro(s)
                </Typography>
                <Stack spacing={5} sx={{ mt: 6 }}>
                  {[...closed].reverse().map((row) => (
                    <Box key={row.revision}>
                      <Typography color="text.primary">
                        {row.result.value} {row.result.criterion.unit}
                      </Typography>
                      <Typography variant="body2" color="text.primary">
                        {row.effectiveFrom
                          ? `De ${civilDateDisplay(row.effectiveFrom)}`
                          : 'Início não informado'}{' '}
                        até {civilDateDisplay(row.effectiveThrough)}, inclusive.
                      </Typography>
                      {!!row.measuredOn && (
                        <Typography variant="body2" color="text.primary">
                          Coleta: {civilDateDisplay(row.measuredOn)}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
            {!!timeline?.corrections?.length && (
              <Box
                component="details"
                sx={{
                  mb: 8,
                  p: 6,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '24px',
                }}
              >
                <Typography
                  component="summary"
                  color="text.primary"
                  sx={{ cursor: 'pointer' }}
                >
                  Revisões do dado vigente — {timeline.corrections.length}
                </Typography>
                {timeline.corrections.map((row, index) => (
                  <Typography key={index} color="text.primary" sx={{ mt: 4 }}>
                    Versão corrigida: {row.result.value}{' '}
                    {row.result.criterion.unit} — {row.reason}
                  </Typography>
                ))}
              </Box>
            )}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 8,
              }}
            >
              <Controller
                name={`chemicalDraft.${option.id}.value`}
                control={control}
                defaultValue=""
                rules={{
                  validate: (v) =>
                    !v ||
                    resultNumber(v) !== null ||
                    'Informe número positivo ou zero; use < para resultado abaixo do limite analítico.',
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      clearMeasurementError();
                    }}
                    value={field.value || ''}
                    InputProps={{ readOnly: !!active && !choice }}
                    onClick={() => {
                      if (active && !choice) setChoosing(option.id);
                    }}
                    onKeyDown={(e) => {
                      if (
                        active &&
                        !choice &&
                        (e.key.length === 1 ||
                          e.key === 'Enter' ||
                          e.key === 'Backspace')
                      ) {
                        e.preventDefault();
                        setChoosing(option.id);
                      }
                    }}
                    onPaste={(e) => {
                      if (active && !choice) {
                        e.preventDefault();
                        setChoosing(option.id);
                      }
                    }}
                    label={`${choice?.intent === 'CORRECTION' ? 'Resultado corrigido' : 'Novo resultado'} — ${optionLabel}`}
                    inputProps={{ inputMode: 'decimal', maxLength: 80 }}
                    error={!!fieldState.error}
                    FormHelperTextProps={{ sx: { color: 'text.primary' } }}
                    helperText={
                      fieldState.error?.message ||
                      `Unidade: ${option.unit || 'não cadastrada'}`
                    }
                    disabled={!option.unit}
                    fullWidth
                  />
                )}
              />
              <TextField
                label={option.field==='nr15lt'&&option.type==='JOURNEY'&&validAnnex11Journey(data.annex11Journey)?'LT adotado após análise da jornada':'Limite cadastrado'}
                value={`${option.field==='nr15lt'&&option.type==='JOURNEY'&&validAnnex11Journey(data.annex11Journey)?(chemicalNumber(option.limit)||0)*data.annex11Journey.factor:option.limit} ${option.unit}`}
                helperText={option.field==='nr15lt'&&validAnnex11Journey(data.annex11Journey)?`LT do cadastro: ${option.limit} ${option.unit}. Fator adotado: ${data.annex11Journey.factor.toLocaleString('pt-BR',{maximumFractionDigits:6})}.`:undefined}
                InputProps={{ readOnly: true }}
                fullWidth
              />
            </Box>
            <Controller
              name={`chemicalDraft.${option.id}.evidence`}
              control={control}
              defaultValue=""
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value || ''}
                  InputProps={{ readOnly: !!active && !choice }}
                  sx={{ mt: 8 }}
                  fullWidth
                  label="Referência da amostragem ou do laudo"
                  inputProps={{ maxLength: 2000 }}
                />
              )}
            />
          </Box>
        );
      })}
      {choosing && registered[choosing] && (
        <MeasurementChangeDialog
          key={choosing}
          current={registered[choosing]}
          onClose={() => setChoosing(undefined)}
          onChoose={(choice) => {
            chooseMeasurementChange(choosing, choice);
            setChoosing(undefined);
          }}
        />
      )}
    </Stack>
  );
};
