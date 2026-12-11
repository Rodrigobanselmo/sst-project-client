import Head from 'next/head';
import { Box, Paper, Typography } from '@mui/material';
import { PsychosocialPrivacyPolicyContent } from '@v2/features/frps-authorization/PsychosocialPrivacyPolicy';

export default function PublicPsychosocialPrivacyPolicy() {
  return (
    <>
      <Head>
        <title>Política de privacidade psicossocial — SimpleSST</title>
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Box
        component="main"
        sx={{
          p: { xs: 8, md: 20 },
          minHeight: '100dvh',
          bgcolor: 'background.default',
        }}
      >
        <Paper
          sx={{
            maxWidth: 960,
            mx: 'auto',
            p: { xs: 10, md: 20 },
            borderRadius: '24px',
          }}
        >
          <Typography
            component="h1"
            variant="h5"
            color="text.main"
            sx={{ mb: 10 }}
          >
            Política de privacidade psicossocial
          </Typography>
          <PsychosocialPrivacyPolicyContent />
        </Paper>
      </Box>
    </>
  );
}
