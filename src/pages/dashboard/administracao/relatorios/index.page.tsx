import { Typography } from '@mui/material';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { ReportAccordion } from 'components/organisms/accordions/ReportAccordion/ReportAccordion';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

export default function ReportsPage() {
  return (
    <>
      <SHeaderTag title="Relatórios" />
      <SContainer>
        <Typography color="text.secondary" sx={{ mb: 10 }}>
          Selecione um relatório para configurar os filtros e gerar o arquivo.
        </Typography>
        <ReportAccordion />
      </SContainer>
    </>
  );
}
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
