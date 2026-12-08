import { Typography } from '@mui/material';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SRadioForm } from '@v2/components/forms/controlled/SRadioForm/SRadioForm';
import { SText } from '@v2/components/atoms/SText/SText';

/** Same access contract and wording for campaigns and their source models. */
export function FormAccessSection({
  disabled,
  context = 'application',
}: {
  disabled?: boolean;
  context?: 'application' | 'model';
}) {
  return (
    <SPaper shadow={false} sx={{ p: 8, borderRadius: '24px' }}>
      <SRadioForm
        disabled={disabled}
        label="Forma de acesso"
        name="shareableLink"
        options={[
          {
            value: 'false',
            label: 'Com identificação',
            description:
              'Divulgue um único link ou QR Code para todos. Antes de responder, o funcionário se identifica na tela de acesso. Também é possível enviar um link individual por funcionário (e-mail e WhatsApp), que abre diretamente o questionário, sem necessidade de se identificar na tela de acesso.',
          },
          {
            value: 'true',
            label: 'Sem identificação',
            description: (
              <>
                Divulgue um único link ou QR Code para todos. O participante
                acessa o formulário diretamente, sem precisar se identificar na
                tela de acesso. É obrigatório selecionar o setor ao qual
                pertence entre os setores da empresa cadastrados no sistema.
                Essa escolha é o único vínculo informado pelo participante com a
                estrutura da empresa e permite agrupar e calcular os resultados
                por setor.
                <Typography
                  component="strong"
                  display="block"
                  fontSize="inherit"
                  fontWeight={700}
                  color="text.primary"
                  sx={{ mt: 3 }}
                >
                  <Typography
                    component="span"
                    fontSize="inherit"
                    fontWeight="inherit"
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark'
                          ? 'warning.light'
                          : 'error.dark',
                    }}
                  >
                    Atenção:
                  </Typography>{' '}
                  qualquer pessoa com acesso ao link ou QR Code poderá
                  responder, e o sistema não consegue garantir que ela pertença
                  ao público-alvo da empresa.
                </Typography>
              </>
            ),
          },
        ]}
        getOptionLabel={(option) => option.label}
        getOptionDescription={(option) => option.description}
        getOptionValue={(option) => option.value}
      />
      <SText color="text.secondary" fontSize={13} mt={3}>
        {context === 'model'
          ? 'A identificação no acesso é diferente do anonimato das respostas, definido neste modelo.'
          : 'A identificação no acesso é diferente do anonimato das respostas, que segue a configuração do modelo selecionado.'}
      </SText>
    </SPaper>
  );
}
