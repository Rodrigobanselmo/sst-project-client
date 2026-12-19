import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { FormApplicationBrowseAutocomplete } from '@v2/components/organisms/forms/FormApplicationBrowseAutocomplete/FormApplicationBrowseAutocomplete';
import { FormApplicationPickerStatus } from '@v2/components/organisms/forms/FormApplicationBrowseAutocomplete/form-application-binding.util';
import { useState } from 'react';
import {
  Box,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import { useQuery } from 'react-query';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { queryGroupDocumentData } from 'core/services/hooks/queries/useQueryDocumentData/useQueryDocumentData';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { IDocumentData } from 'core/interfaces/api/IDocumentData';

export type PgrSimulationData = {
  formApplicationId?: string;
  name: string;
  description: string;
  elaboratedBy: string;
  revisionBy: string;
  approvedBy: string;
  coordinatorBy: string;
  legalResponsibleBy: string;
  version: string;
  documentCreatedAt: string;
  documentDate: string;
  validityYears: number;
  validityMonths: number;
  source: string;
  visitDate?: string;
  professionals: {
    name: string;
    qualification: string;
    registration: string;
    isSigner: boolean;
    isElaborator: boolean;
  }[];
};
type Props = {
  requirements?: {
    requiresApplication: boolean;
    method: 'COPSOQ_III' | 'OTHER' | null;
  };
  companyId: string;
  documentType?: DocumentTypeEnum;
  workspaceId?: string;
  modelName: string;
  companyName?: string;
  legalResponsible?: string;
  initial?: PgrSimulationData;
  onClose: () => void;
  onApply: (value: PgrSimulationData) => Promise<void>;
};
export function PgrSimulationModal(props: Props) {
  const saved = useQuery(
    ['model-simulation-defaults', props.companyId, props.workspaceId, props.documentType],
    () =>
      queryGroupDocumentData({
        companyId: props.companyId,
        workspaceId: props.workspaceId!,
        type: props.documentType || DocumentTypeEnum.PGR,
      }),
    { enabled: !!props.workspaceId && !props.initial, retry: false },
  );
  return (
    <SModal open onClose={props.onClose}>
      <SModalPaper
        center
        width={850}
        p={12}
        sx={{
          borderRadius: '24px',
          '& .MuiFormControlLabel-label': { color: 'text.primary' },
          maxWidth: 'calc(100vw - 24px)',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
        }}
      >
        <SModalHeader
          title="Simular criação do documento"
          onClose={props.onClose}
        />
        {saved.isLoading && props.workspaceId && !props.initial ? (
          <Box role="status" sx={{ py: 12 }}>
            <CircularProgress size={24} /> Carregando dados cadastrados…
          </Box>
        ) : (
          <SimulationForm {...props} saved={saved.data} />
        )}
      </SModalPaper>
    </SModal>
  );
}
function SimulationForm({
  saved,
  ...props
}: Props & { saved?: IDocumentData }) {
  const [data, setData] = useState<PgrSimulationData>(
    () =>
      props.initial || {
        name: saved?.name || `${props.documentType || 'PGR'} ${props.companyName || ''}`.trim(),
        description: '',
        elaboratedBy: saved?.elaboratedBy || '',
        revisionBy: saved?.revisionBy || '',
        approvedBy: saved?.approvedBy || '',
        coordinatorBy: saved?.coordinatorBy || '',
        legalResponsibleBy:
          saved?.json?.legalResponsibleBy || props.legalResponsible || '',
        version: 'REV. 01',
        documentCreatedAt: dayjs(saved?.validityStart || new Date()).format(
          'YYYY-MM-DD',
        ),
        documentDate: dayjs().format('YYYY-MM-DD'),
        validityYears: saved?.validityYears ?? 2,
        validityMonths: saved?.validityMonths ?? 0,
        source: saved?.json?.source || '',
        visitDate: saved?.json?.visitDate
          ? dayjs(saved.json.visitDate).format('YYYY-MM-DD')
          : undefined,
        professionals: (saved?.professionals || []).map((person) => ({
          name: person.name || '',
          qualification: (person.certifications || []).join(' · '),
          registration: [person.councilType, person.councilUF, person.councilId]
            .filter(Boolean)
            .join(' '),
          isSigner: !!person.professionalDocumentDataSignature?.isSigner,
          isElaborator:
            !!person.professionalDocumentDataSignature?.isElaborator,
        })),
      },
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [applicationStatus, setApplicationStatus] =
    useState<FormApplicationPickerStatus>('idle');
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const set = <K extends keyof PgrSimulationData>(
    key: K,
    value: PgrSimulationData[K],
  ) => setData((current) => ({ ...current, [key]: value }));
  const text = (
    key: keyof PgrSimulationData,
    label: string,
    required = false,
  ) => (
    <TextField
      key={key}
      label={label}
      required={required}
      fullWidth
      value={data[key]}
      onChange={(e) => set(key, e.target.value as never)}
      inputProps={{
        maxLength:
          key === 'description' || key === 'source'
            ? 2000
            : key === 'version'
              ? 40
              : 180,
      }}
    />
  );
  const valid =
    (!props.requirements?.requiresApplication ||
      (!!data.formApplicationId && applicationStatus === 'ready')) &&
    datesValid &&
    [
      'name',
      'description',
      'elaboratedBy',
      'version',
      'documentCreatedAt',
      'documentDate',
    ].every((key) => String(data[key as keyof PgrSimulationData]).trim()) &&
    data.documentDate >= data.documentCreatedAt &&
    data.professionals.every((p) => p.name.trim()) &&
    Number.isInteger(data.validityYears) &&
    data.validityYears >= 0 &&
    data.validityYears <= 100 &&
    Number.isInteger(data.validityMonths) &&
    data.validityMonths >= 0 &&
    data.validityMonths <= 11;
  return (
    <Box
      component="form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid || loading) return;
        setLoading(true);
        setError('');
        try {
          await props.onApply(data);
        } catch (failure) {
          setError(simulationError(failure));
        } finally {
          setLoading(false);
        }
      }}
    >
      <Typography sx={{ color: 'text.secondary', my: 8 }}>
        Os dados são usados somente nesta prévia. Nenhuma versão é criada ou
        alterada. As linhas de assinatura não representam assinaturas
        realizadas. As tabelas técnicas são preenchidas com os dados atuais da
        empresa e do estabelecimento, usando a mesma montagem da emissão.
      </Typography>
      <TextField
        label="Modelo selecionado"
        value={props.modelName}
        fullWidth
        InputProps={{ readOnly: true }}
      />
      {props.requirements?.requiresApplication && (
        <Box sx={{ mt: 10 }}>
          <FormApplicationBrowseAutocomplete
            companyId={props.companyId}
            workspaceId={props.workspaceId}
            value={data.formApplicationId}
            onChange={(value) => set('formApplicationId', value || undefined)}
            required
            method={props.requirements.method}
            onStatusChange={setApplicationStatus}
          />
        </Box>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 10,
          mt: 10,
        }}
      >
        {text('name', 'Nome do documento', true)}
        {text('version', 'Revisão', true)}
        {text('description', 'Descrição da revisão', true)}
        {text('elaboratedBy', 'Elaborado por', true)}
        {text('revisionBy', 'Revisado por')}
        {text('approvedBy', 'Aprovado por')}
        {text('coordinatorBy', 'Coordenador do programa')}
        {text('legalResponsibleBy', 'Responsável legal da empresa')}
        <SstDateField
          required
          label="Data de criação do documento"
          value={data.documentCreatedAt}
          onChange={(v) => set('documentCreatedAt', v)}
          onValidityChange={dateFieldValidity('created')}
        />
        <SstDateField
          required
          label="Data de emissão do documento"
          value={data.documentDate}
          onChange={(v) => set('documentDate', v)}
          onValidityChange={dateFieldValidity('emission')}
          error={
            !!data.documentDate && data.documentDate < data.documentCreatedAt
          }
          helperText={
            data.documentDate < data.documentCreatedAt
              ? 'A emissão não pode ser anterior à criação.'
              : undefined
          }
        />
        <TextField
          type="number"
          label="Vigência em anos"
          value={data.validityYears}
          onChange={(e) =>
            set(
              'validityYears',
              e.target.value === '' ? NaN : Number(e.target.value),
            )
          }
          inputProps={{ min: 0, max: 100 }}
        />
        <TextField
          type="number"
          label="Vigência em meses"
          value={data.validityMonths}
          onChange={(e) =>
            set(
              'validityMonths',
              e.target.value === '' ? NaN : Number(e.target.value),
            )
          }
          inputProps={{ min: 0, max: 11 }}
        />
        {text('source', 'Fonte do levantamento')}
        <SstDateField
          label="Data da visita"
          value={data.visitDate || ''}
          onChange={(v) => set('visitDate', v || undefined)}
          onValidityChange={dateFieldValidity('visit')}
        />
      </Box>
      <Typography sx={{ mt: 12, mb: 8, color: 'text.primary' }}>
        Profissionais responsáveis pela elaboração e assinatura
      </Typography>
      {data.professionals.map((person, index) => (
        <Box
          key={index}
          sx={{
            display: 'grid',
            gap: 8,
            mb: 8,
            borderBottom: '1px solid',
            borderColor: 'divider',
            pb: 8,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 8,
            }}
          >
            {(['name', 'qualification', 'registration'] as const).map(
              (field, n) => (
                <TextField
                  key={field}
                  label={
                    [
                      'Nome do profissional',
                      'Formação / qualificação',
                      'Registro profissional',
                    ][n]
                  }
                  required={field === 'name'}
                  value={person[field]}
                  inputProps={{
                    maxLength: field === 'registration' ? 100 : 180,
                  }}
                  onChange={(e) =>
                    set(
                      'professionals',
                      data.professionals.map((p, i) =>
                        i === index ? { ...p, [field]: e.target.value } : p,
                      ),
                    )
                  }
                />
              ),
            )}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(['isElaborator', 'isSigner'] as const).map((field, n) => (
              <FormControlLabel
                key={field}
                sx={{
                  '& .MuiFormControlLabel-label': { color: 'text.primary' },
                }}
                label={['Elaborador', 'Assinante'][n]}
                control={
                  <Checkbox
                    icon={<RadioButtonUncheckedIcon />}
                    checkedIcon={<CheckCircleIcon />}
                    checked={person[field]}
                    onChange={(e) =>
                      set(
                        'professionals',
                        data.professionals.map((p, i) =>
                          i === index ? { ...p, [field]: e.target.checked } : p,
                        ),
                      )
                    }
                  />
                }
              />
            ))}
            <SActionButton
              onClick={() =>
                set(
                  'professionals',
                  data.professionals.filter((_, i) => i !== index),
                )
              }
            >
              Remover profissional
            </SActionButton>
          </Box>
        </Box>
      ))}
      <SActionButton
        disabled={data.professionals.length >= 30}
        onClick={() =>
          set('professionals', [
            ...data.professionals,
            {
              name: '',
              qualification: '',
              registration: '',
              isSigner: true,
              isElaborator: true,
            },
          ])
        }
      >
        Adicionar profissional
      </SActionButton>
      {error && (
        <Typography role="alert" color="error" sx={{ mt: 8 }}>
          {error}
        </Typography>
      )}
      <SModalButtons
        loading={loading}
        onClose={props.onClose}
        buttons={[
          {},
          {
            text: 'Atualizar simulação',
            onClick: () => {
              if (valid && !loading) {
                setLoading(true);
                setError('');
                props
                  .onApply(data)
                  .catch((failure) => setError(simulationError(failure)))
                  .finally(() => setLoading(false));
              }
            },
            disabled: !valid,
            variant: 'contained',
          },
        ]}
      />
    </Box>
  );
}

function simulationError(failure: unknown) {
  const message = (
    failure as { response?: { data?: { message?: string | string[] } } }
  )?.response?.data?.message;
  return Array.isArray(message)
    ? message.join(' ')
    : message ||
        'Não foi possível montar a simulação. Confira os dados e tente novamente.';
}
