import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Typography } from '@mui/material';
import { Document, pdf } from '@react-pdf/renderer';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { EmployeeSelect } from 'components/organisms/tagSelects/EmployeeSelect';
import PdfOSPage from 'components/pdfs/documents/os/os.pdf';
import { PrintedPdfPreview } from 'components/organisms/pgrModelBuilder/PgrWordPreview';
import { OS_FIELDS } from 'components/organisms/forms/OsForm/os-model';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import {
  useQueryOs,
  querySystemOS,
} from 'core/services/hooks/queries/useQueryOs/useQueryOs';
import { queryOS as queryEmployeeOS } from 'core/services/hooks/queries/pdfs/useQueryPdfOS/useQueryPdfOS';
import { IPdfOSData } from 'core/interfaces/api/IPdfOSData';
import { IEmployee } from 'core/interfaces/api/IEmployee';
import { IOs } from 'core/interfaces/api/IOs';
import { useQuery } from 'react-query';
import {
  isMissingOsSystemModelError,
  resolveOsPreviewFeedback,
} from './os-preview-feedback';

const hasContent = (os?: Partial<IOs> | null) =>
  OS_FIELDS.some((field) =>
    (os?.[field] as { blocks?: { text?: string }[] })?.blocks?.some((block) =>
      block.text?.trim(),
    ),
  );

export function OsDocumentPreview({ companyId }: { companyId: string }) {
  const [employee, setEmployee] = useState<IEmployee>();
  const company = useQueryCompany(companyId);
  const model = useQueryOs({ companyId });
  const system = useQuery(
    ['os-system-model', companyId],
    () => querySystemOS(companyId),
    {
      enabled: !!companyId && model.isSuccess && !hasContent(model.data),
    },
  );
  const employeeData = useQuery(
    ['os-document-employee', companyId, employee?.id],
    () => queryEmployeeOS(String(employee!.id), companyId),
    { enabled: !!employee?.id, retry: false },
  );
  const needsSystemModel = model.isSuccess && !hasContent(model.data);
  const os = hasContent(model.data) ? model.data : system.data?.content;
  const [result, setResult] = useState<{
    source: IPdfOSData;
    output?: { url: string; pdfBase64: string; digest: string };
    error?: boolean;
  }>();
  const data = useMemo(() => {
    if (!company.data || !os || (employee && !employeeData.data))
      return undefined;
    if (employeeData.data && employee)
      return { ...employeeData.data, os } as IPdfOSData;
    return {
      actualCompany: company.data,
      consultantCompany: company.data,
      os,
      employee: { name: '', cpf: '' },
      risks: [],
      epis: [],
      epcs: [],
      adms: [],
      font: {},
      workspaces: [],
    } as unknown as IPdfOSData;
  }, [company.data, os, employee, employeeData.data]);
  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    if (data) {
      void (async () => {
        try {
          const blob = await pdf(
            <Document title="Ordem de Serviço" author="SimpleSST">
              <PdfOSPage data={data} template={!employee} />
            </Document>,
          ).toBlob();
          const pdfBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          setResult({
            source: data,
            output: {
              url,
              pdfBase64,
              digest: `${companyId}-${employee?.id || 'modelo'}-${Date.now()}`,
            },
          });
        } catch {
          if (!cancelled) setResult({ source: data, error: true });
        }
      })();
    }
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [data, employee, companyId]);
  const rendered = result?.source === data ? result?.output : undefined;
  const renderError = result?.source === data && result?.error;
  const feedback = resolveOsPreviewFeedback({
    companyError: company.isError,
    modelError: model.isError,
    needsSystemModel,
    systemError: system.isError,
    systemModelMissing: isMissingOsSystemModelError(system.error),
    systemModelEmpty: system.isSuccess && !hasContent(system.data?.content),
    employeeSelected: !!employee,
    employeeError: employeeData.isError,
    renderError: !!renderError,
    rendered: !!rendered,
  });
  const blocked =
    feedback?.severity === 'error' || feedback?.severity === 'warning';
  return (
    <Box>
      <SToolbarBar sx={{ width: '100%', mb: 6 }}>
        <EmployeeSelect
          maxPerPage={5}
          addButton={false}
          multiple={false}
          selectedEmployees={employee ? [employee] : []}
          queryEmployee={{ companyId }}
          handleSelect={(selected: IEmployee) => {
            if (selected?.id) {
              setEmployee(selected);
            }
          }}
          text="Gerar OS (selecionar funcionário)"
          renderButton={({ onClick, text }) => (
            <SActionButton
              appearance="brand-icon"
              startIcon={<BadgeOutlined />}
              onClick={(event) => onClick(event as any)}
            >
              {text}
            </SActionButton>
          )}
        />
        <SActionButton
          appearance="command"
          startIcon={<DownloadOutlined />}
          disabled={!employee || !rendered || blocked}
          href={rendered?.url}
          download={`OS_${employee?.name || 'funcionario'}.pdf`}
          sx={{ ml: 'auto' }}
        >
          Baixar
        </SActionButton>
      </SToolbarBar>
      <Typography color="text.secondary" fontSize={13} mb={5}>
        {employee
          ? `OS de ${employee.name}`
          : 'Prévia do modelo. Selecione um funcionário para incluir seus dados e riscos e baixar a OS.'}
      </Typography>
      {feedback && (
        <Alert severity={feedback.severity} sx={{ mb: 5 }}>
          {feedback.message}
        </Alert>
      )}
      {blocked ? null : rendered ? (
        <Box sx={{ maxWidth: 850, mx: 'auto' }}>
          <PrintedPdfPreview preview={rendered} label="Ordem de Serviço" />
        </Box>
      ) : (
        <Typography color="text.secondary">Preparando prévia da OS…</Typography>
      )}
    </Box>
  );
}
