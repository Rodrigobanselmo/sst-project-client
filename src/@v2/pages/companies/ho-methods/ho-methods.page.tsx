import { useRouter } from 'next/router';
import { FC } from 'react';
import { Box } from '@mui/material';
import { HoLaboratoryTable } from './components/HoLaboratoryTable';
import { HoMethodsPageContent } from './components/HoMethodsPageContent';

export const HoMethodsPage: FC = () => {
  const router = useRouter();
  return (
    <Box sx={{ px: { xs: 2, md: 5 }, pb: 10, pt: 8 }}>
      {router.isReady &&
        (router.query.tab === 'laboratories' ? (
          <HoLaboratoryTable />
        ) : (
          <HoMethodsPageContent />
        ))}
    </Box>
  );
};
