import { useRouter } from 'next/router';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Box, Stack, Typography } from '@mui/material';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useImportExport } from 'core/hooks/useImportExport';
import { ReportTypeEnum } from 'core/services/hooks/mutations/reports/useMutReport/types';
import { RiskImportTabContent } from './RiskImportTabContent';

export function RiskImportTabs(props: {
  workspaceId?: string;
  queryEnabled?: boolean;
}) {
  const router = useRouter();
  const tab = router.query.importView === 'frps' ? 'psychosocial' : 'structure';
  const { companyId } = useGetCompanyId();
  const { handleUploadTable } = useImportExport();

  return (
    <Box
      sx={(theme) => ({
        color: theme.palette.mode === 'dark' ? '#e2e8f0' : 'text.primary',
        '& .MuiButton-root': {
          borderRadius: '999px',
          boxShadow: 'none',
          textTransform: 'none',
        },
      })}
    >
      <Box
        role="region"
        id="risk-import-structure-panel"
        aria-label="Importar riscos gerais"
        hidden={tab !== 'structure'}
      >
        <Stack spacing={10} sx={{ p: '24px' }}>
          <Typography variant="h5" color="inherit">
            Importar estrutura ocupacional e riscos
          </Typography>
          <Typography color="inherit">
            Baixe o modelo Excel, preencha a estrutura ocupacional e os fatores
            de risco e envie a planilha pelo fluxo de importação da empresa.
          </Typography>
          <Typography color="inherit">
            O modelo permite informar vínculos à hierarquia ou ao GSE,
            probabilidades, fontes geradoras, EPIs, EPCs, medidas
            administrativas, recomendações e datas de início e fim.
          </Typography>
          <Box>
            <SActionButton
              appearance="brand-heavy"
              disabled={!companyId}
              onClick={() => {
                if (!companyId) return;
                handleUploadTable({
                  companyId,
                  type: ReportTypeEnum.MODEL_RISK,
                  pathApi: ApiRoutesEnum.UPLOAD_COMPANY_STRUCTURE.replace(
                    ':companyId',
                    companyId,
                  ),
                  payload: { createRisk: true },
                  title: 'Importar estrutura ocupacional e riscos',
                });
              }}
            >
              Importar planilha Excel
            </SActionButton>
          </Box>
        </Stack>
      </Box>
      {/* Preserva arquivo, vínculos e prévia ao alternar entre as subabas. */}
      <Box
        role="region"
        id="risk-import-psychosocial-panel"
        aria-label="Importar FRPS"
        hidden={tab !== 'psychosocial'}
      >
        <RiskImportTabContent {...props} />
      </Box>
    </Box>
  );
}
