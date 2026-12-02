import { Box, Chip, Typography } from '@mui/material';
import { useFormContext, useWatch } from 'react-hook-form';
import { FormIdentifierTypeEnum } from '@v2/models/form/enums/form-identifier-type.enum';
import { SFormQuestionSection } from '@v2/pages/companies/forms/components/SFormSection/SFormSection';
import { IFormApplicationFormFields } from '../../../schema/form-application.schema';

type Props = Parameters<typeof SFormQuestionSection>[0];

export function FormApplicationQuestionSection(props: Props) {
  const { control } = useFormContext<IFormApplicationFormFields>();
  const access = useWatch({ control, name: 'shareableLink' });
  const items = useWatch({
    control,
    name: `sections.${props.sectionIndex}.items`,
  });

  return (
    <SFormQuestionSection
      {...props}
      title={() => 'Aviso de privacidade'}
      sectionMetadata={
        <>
          <Typography color="text.secondary" fontSize={14}>
            Personalize a mensagem exibida aos participantes antes das
            perguntas. Explique como a privacidade e, quando aplicável, o
            anonimato das respostas são protegidos, conforme a configuração da
            campanha.
          </Typography>
          {props.sectionMetadata}
        </>
      }
      questionsHeader={
        <>
          <Typography
            component="h2"
            fontSize={16}
            fontWeight={700}
            color="text.primary"
            mb={4}
          >
            Perfil do público — perguntas opcionais
          </Typography>
          <Typography color="text.primary" fontSize={14}>
            Adicione perguntas opcionais sobre gênero, raça/cor, escolaridade,
            tipo de empresa e outras características relevantes. O objetivo é
            conhecer o perfil do público e contextualizar os diagnósticos, sem
            buscar identificar pessoas individualmente.
          </Typography>
          <Typography color="text.secondary" fontSize={14} mt={4}>
            Use a biblioteca para adicionar uma pergunta ou um conjunto de
            perguntas já preparado. Sem identificação no acesso, esta área
            começa com a pergunta obrigatória de setor; com identificação, o
            setor vem do cadastro e esta área começa sem perguntas adicionais.
          </Typography>
        </>
      }
      renderQuestionOverride={(index) => {
        if (items?.[index]?.type.value !== FormIdentifierTypeEnum.SECTOR)
          return undefined;
        if (access?.value !== 'true') return null;
        return (
          <Box
            sx={{
              p: 8,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '24px',
              bgcolor: 'background.paper',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 4,
                mb: 4,
              }}
            >
              <Typography fontWeight={700} color="text.primary">
                Setor — prévia da pergunta
              </Typography>
              <Chip label="Obrigatória" size="small" variant="outlined" />
            </Box>
            <Typography color="text.primary" fontWeight={600}>
              De qual setor da empresa você faz parte?
            </Typography>
            <Typography color="text.secondary" fontSize={14} mt={4}>
              No acesso sem identificação, o participante deve selecionar um dos
              setores cadastrados na empresa. Essa informação permite agrupar os
              resultados por setor. Esta pergunta é definida pelo sistema e não
              pode ser editada, removida ou tornada opcional.
            </Typography>
          </Box>
        );
      }}
    />
  );
}
