import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { Box, Link, Stack, Typography } from '@mui/material';
import NextLink from 'next/link';
import { getEsocialEventPath } from 'core/constants/esocial-navigation.constants';

/** A navigation guide only: links never configure, publish or transmit events. */
export function EsocialSetupTimeline({ companyId }: { companyId: string }) {
  const settings = `/dashboard/empresas/${companyId}/novo/empresa?companyId=${companyId}`;
  const cat = getEsocialEventPath(companyId, 'S-2210');
  const steps = [
    {
      title: 'Defina o contexto de SST da empresa',
      description:
        'Em Editar empresa → SST → eSocial, informe o grupo histórico e confira a aplicabilidade dos eventos. Salve uma vez para reutilizar esse contexto nas preparações.',
      links: [{ label: 'Cadastro e configurações da empresa', href: settings }],
    },
    {
      title: 'Revise o calendário e vincule à empresa',
      description:
        'Na mesma seção de eSocial, acesse Gerenciar calendários municipais. Escolha UF, município e cobertura, busque os feriados e confira as fontes. Salve o rascunho; após concluir a revisão, publique uma versão. Selecione essa versão no Calendário local da CAT e salve a empresa.',
      links: [
        { label: 'Calendários no cadastro → SST → eSocial', href: settings },
      ],
    },
    {
      title: 'Confira certificado e representação',
      description:
        'Cadastre o certificado da organização e confira a representação do empregador e a inscrição usada no S-1000. Essa configuração é necessária para transmitir; você pode preparar e conferir os dados com a transmissão desabilitada.',
      links: [
        {
          label: 'Gerenciar certificados',
          href: `/dashboard/empresas/${companyId}/esocial/certificados`,
        },
      ],
    },
    {
      title: 'Mantenha os cadastros de origem completos',
      description:
        'Confira os dados da empresa, os vínculos dos empregados e os registros que alimentam cada evento. Para a CAT, preencha os dados do acidente e do atendimento no cadastro de origem. Para o S-2240, confira também a caracterização e a data inicial na página de condições ambientais.',
      links: [
        {
          label: 'Cadastrar e revisar CATs',
          href: `/dashboard/empresas/${companyId}/cat`,
        },
        {
          label: 'Condições ambientais · S-2240',
          href: getEsocialEventPath(companyId, 'S-2240'),
        },
      ],
    },
    {
      title: 'Prepare o evento e confira o resultado',
      description:
        'Abra a página do evento no menu superior. Para a CAT, selecione a inscrição do empregador e a CAT cadastrada, informe o motivo e prepare para conferência. Revise impedimentos, prazo e XML. “Pronto para conferir” ainda não é um envio aceito: protocolo e recibo só aparecem após o processamento do eSocial.',
      links: [{ label: 'Preparar e conferir CAT · S-2210', href: cat }],
    },
    {
      title: 'Organize a rotina em lote e os avisos',
      description:
        'Após validar o fluxo individual, use o item 4 — Envio em massa de CATs para organizar os lotes e configurar os avisos por e-mail. Acompanhe pendências, processamento e recibos. Os envios dependem de transmissão habilitada e autorização; esta timeline não ativa uma rotina de envio automático.',
      links: [
        { label: 'Rotina de CATs e avisos', href: `${cat}#envio-em-massa` },
      ],
    },
  ];
  return (
    <Box
      component="section"
      aria-labelledby="esocial-setup-title"
      sx={{ py: 6 }}
    >
      <Typography
        id="esocial-setup-title"
        component="h2"
        variant="h6"
        color="text.primary"
        sx={{ fontWeight: 700 }}
      >
        Configure seus eventos de SST no SimpleSST
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 3, mb: 12 }}>
        Siga este caminho da configuração à rotina de acompanhamento. Você pode
        voltar a cada etapa quando precisar.
      </Typography>
      <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {steps.map((step, index) => (
          <Box
            component="li"
            key={step.title}
            sx={{
              position: 'relative',
              display: 'grid',
              gridTemplateColumns: '36px minmax(0, 1fr)',
              columnGap: { xs: 6, md: 10 },
              pb: index === steps.length - 1 ? 0 : 14,
              '&:not(:last-child)::after': {
                content: '""',
                position: 'absolute',
                left: '17px',
                top: '40px',
                bottom: '4px',
                width: '1px',
                bgcolor: 'divider',
              },
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid',
                borderColor: 'divider',
                display: 'grid',
                placeItems: 'center',
                color: 'text.primary',
                fontWeight: 700,
              }}
            >
              {index + 1}
            </Box>
            <Box sx={{ minWidth: 0, pt: 2 }}>
              <Typography
                component="h3"
                color="text.primary"
                sx={{ fontSize: '1.05rem', fontWeight: 600 }}
              >
                {step.title}
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 3, maxWidth: '95ch', lineHeight: 1.7 }}
              >
                {step.description}
              </Typography>
              <Stack
                direction="row"
                useFlexGap
                flexWrap="wrap"
                spacing={8}
                sx={{ mt: 4 }}
              >
                {step.links.map((link) => (
                  <Link
                    component={NextLink}
                    key={link.label}
                    href={link.href}
                    underline="hover"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 2,
                      color: 'text.primary',
                      fontWeight: 500,
                      fontSize: '0.875rem',
                    }}
                  >
                    {link.label}
                    <ArrowForwardRounded sx={{ fontSize: 16 }} />
                  </Link>
                ))}
              </Stack>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
