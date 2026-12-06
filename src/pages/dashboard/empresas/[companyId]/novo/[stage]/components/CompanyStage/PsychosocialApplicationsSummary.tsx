import { SummaryDisclosure } from './SummaryDisclosure';
import { Box, Typography } from '@mui/material';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';
import { FormApplicationStatusEnum } from '@v2/models/form/enums/form-status.enum';
import { useFetchBrowseFormApplication } from '@v2/services/forms/form-application/browse-form-application/hooks/useFetchBrowseFormApplication';
import { FormApplicationOrderByEnum } from '@v2/services/forms/form-application/browse-form-application/service/browse-form-application.types';
import { useFetchReadFormApplication } from '@v2/services/forms/form-application/read-form-application/hooks/useFetchReadFormApplication';

function ApplicationAccess({
  companyId,
  applicationId,
}: {
  companyId: string;
  applicationId: string;
}) {
  const { formApplication, isError, isLoading } = useFetchReadFormApplication({
    companyId,
    applicationId,
  });
  if (isError)
    return (
      <Typography color="text.secondary">
        Não foi possível consultar a forma de acesso.
      </Typography>
    );
  if (isLoading || !formApplication)
    return (
      <Typography color="text.secondary">
        Carregando forma de acesso…
      </Typography>
    );
  return (
    <>
      <Typography color="text.primary" sx={{ fontSize: 13 }}>
        <Box component="span" sx={{ fontWeight: 600 }}>
          Forma de acesso:
        </Box>{' '}
        {formApplication.isShareableLink
          ? 'Sem identificação'
          : 'Com identificação'}
      </Typography>
      <Typography color="text.secondary" sx={{ fontSize: 12, mt: 1 }}>
        {formApplication.isShareableLink
          ? 'Acesso direto pelo link geral ou QR Code, sem identificação na entrada. O participante seleciona seu setor.'
          : 'No link geral ou QR Code, o funcionário informa CPF e data de nascimento. Também é possível enviar um link individual que abre diretamente o questionário.'}
      </Typography>
      <Typography
        color="text.primary"
        sx={{ fontSize: 12, fontWeight: 400, mt: 2 }}
      >
        Consulta individual restrita pela política de privacidade.
      </Typography>
    </>
  );
}

export function PsychosocialApplicationsSummary({
  companyId,
}: {
  companyId: string;
}) {
  const { formApplication, isLoading, isError } = useFetchBrowseFormApplication(
    {
      companyId,
      pagination: { page: 1, limit: 100 },
      orderBy: [
        { field: FormApplicationOrderByEnum.START_DATE, order: 'desc' },
      ],
    },
    { enabled: Boolean(companyId) },
  );
  const applications = (formApplication?.results || [])
    .filter(
      (application) =>
        application.form.type === FormTypeEnum.PSYCHOSOCIAL &&
        [
          FormApplicationStatusEnum.PROGRESS,
          FormApplicationStatusEnum.INACTIVE,
          FormApplicationStatusEnum.DONE,
        ].includes(application.status),
    )
    .sort(
      (a, b) =>
        new Date(b.startDate ?? b.createdAt).getTime() -
        new Date(a.startDate ?? a.createdAt).getTime(),
    )
    .slice(0, 1);
  return (
    <SummaryDisclosure title="Último formulário psicossocial aplicado">
      {isLoading ? (
        <Typography color="text.secondary">Carregando formulários…</Typography>
      ) : isError ? (
        <Typography color="text.secondary">
          Não foi possível consultar os formulários.
        </Typography>
      ) : !applications.length ? (
        <Typography color="text.secondary">
          Nenhum formulário em andamento, pausado ou concluído.
        </Typography>
      ) : (
        applications.map((application) => (
          <Box key={application.id} sx={{ mb: 6, overflowWrap: 'anywhere' }}>
            <Typography
              color="text.primary"
              sx={{ fontSize: 14, fontWeight: 500, mt: 0 }}
            >
              {application.name}
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: 12, mb: 2 }}>
              Questionário: {application.form.name} ·{' '}
              {application.status === FormApplicationStatusEnum.DONE
                ? 'Concluído'
                : application.status === FormApplicationStatusEnum.INACTIVE
                  ? 'Pausado'
                  : 'Em andamento'}
            </Typography>
            <ApplicationAccess
              companyId={companyId}
              applicationId={application.id}
            />
          </Box>
        ))
      )}
    </SummaryDisclosure>
  );
}
