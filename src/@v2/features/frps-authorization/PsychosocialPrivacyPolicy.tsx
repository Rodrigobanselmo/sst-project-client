import { useState } from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PrivacyTipOutlinedIcon from '@mui/icons-material/PrivacyTipOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';

export const PRIVACY_POLICY_VERSION = 'psicossocial-2026-12-v1';
const sections = [
  [
    'O que esta política explica',
    'Esta política descreve a proteção dos resultados psicossociais no SimpleSST. As regras são aplicadas por camada: perguntas e gráficos de alternativas; indicadores, escalas e dimensões; e fatores de risco. Ter acesso ao formulário não significa ter acesso a todo resultado. Um resultado protegido fica oculto mesmo quando há respostas disponíveis.',
  ],
  [
    'Anonimato, identidade e lista de participantes',
    `Anonimato significa que a resposta não está associada à identidade do participante. Isso é diferente de coletar a identidade e restringir quem pode consultá-la. Também é diferente de exibir a lista de quem respondeu ou ainda não respondeu: essa lista informa participação, não o conteúdo das respostas. Ocultar nomes nessa lista não transforma, por si só, uma coleta identificada em anônima.

Para os critérios de resultados, a identidade é considerada protegida quando não é coletada ou quando seu acesso está restrito exclusivamente a usuários autorizados com cadastro médico ativo e CRM/UF. Fora dessas condições, aplicam-se os critérios de identidade visível. As permissões de acesso à identidade continuam independentes das regras de resultados agregados.

Na configuração restrita, o nível “Identificação e participação” permite consultar quem respondeu. O nível “Acesso completo às respostas individuais” também permite consultar respostas identificadas, quando expressamente autorizado e vinculado a cadastro médico ativo com CRM e UF. Esses dados profissionais são informados no cadastro, sem verificação automática no conselho. Sem usuários selecionados, o acesso nominal fica bloqueado. A autorização para reduzir o mínimo não concede nenhum desses acessos.`,
  ],
  [
    'Empregados no grupo e respondentes válidos',
    'São contagens diferentes. Empregados no grupo representam a população do setor ou agrupamento; respondentes válidos são as pessoas cujas respostas podem ser usadas naquele cálculo. Uma pergunta pode ter menos respostas válidas que o total de participantes. A flexibilização por identidade protegida exige população verificável; uma população desconhecida não recebe essa flexibilização.',
  ],
  [
    'Perguntas e gráficos de alternativas — proteção mais rigorosa',
    `Com identidade visível: exige-se um mínimo de 3 respondentes válidos por pergunta. Unanimidade e comparações que permitam reconstruir grupos protegidos são ocultadas.

Com identidade protegida: exige-se pelo menos 2 empregados no grupo e 2 respondentes válidos com respostas diferentes. Resposta única, unanimidade e comparações que permitam reconstruir um resultado protegido continuam ocultadas. Aumentar a quantidade de respostas, por si só, não libera uma distribuição que permita deduzir respostas individuais.`,
  ],
  [
    'Indicadores, escalas e dimensões',
    `Com identidade visível: exige-se pelo menos 3 respondentes válidos. Setores com um único empregado permanecem protegidos.

Com identidade protegida: exige-se pelo menos 2 empregados no grupo e 1 respondente válido. Nessa condição não se exige o mínimo de 3 respostas. A liberação do indicador não libera as alternativas das perguntas que o compõem.`,
  ],
  [
    'Fatores de risco e os mínimos de 3, 2 e 1',
    `Com identidade visível, o padrão é 3 respondentes válidos. Ao autorizar o mínimo de 2, um fator pode ser exibido com 2 respostas válidas; uma única resposta permanece insuficiente. Ao autorizar o mínimo de 1, o fator pode ser exibido com uma única resposta válida, inclusive em um setor com um único empregado. Isso pode permitir atribuir indiretamente o resultado favorável ou desfavorável àquela pessoa.

Com identidade protegida, exige-se ao menos 1 resposta válida e pelo menos 2 empregados no grupo. O mínimo configurado de 3 ou 2 não impõe esse número de respostas nessa condição. A exceção para um grupo com um único empregado só vale quando o mínimo de 1 está expressamente autorizado. População não verificável permanece protegida.

As contagens são requisitos de privacidade, não garantia de que qualquer cálculo será possível: os requisitos técnicos do formulário e do fator também precisam ser atendidos.`,
  ],
  [
    'Autorização para reduzir o mínimo',
    `A redução pode ser confirmada pelo Administrador Máximo ou MASTER, ou pelo responsável legal ou representante autorizado por link com confirmação de e-mail, ficando registrada. A alteração vale para todos os formulários existentes e futuros da empresa, e não apenas para um setor ou campanha.

A confirmação de e-mail comprova acesso à caixa postal; os poderes de representação são declarados pelo signatário. A autorização altera somente o mínimo dos fatores de risco. Não libera respostas individuais, perguntas, gráficos ou indicadores protegidos, nomes de participantes, novas permissões de acesso nem faixas adicionais de IA. Não elimina o risco de identificação indireta nem os deveres de sigilo e proteção dos dados.`,
  ],
  [
    'Resultados antecipados, acesso e uso dos dados',
    `Exibir gráficos e indicadores antes da conclusão é uma configuração separada. Ela não dispensa os critérios de privacidade nem os requisitos técnicos de cálculo. Campanhas concluídas também seguem essas regras. Permissões de acesso e de IA continuam aplicáveis.

O sistema reduz a exposição dos resultados, mas não garante impedir toda dedução a partir de informações externas, conhecimento da equipe ou grupos muito pequenos. Quando possível, agrupe setores pequenos com similaridade organizacional e reavalie o grupo resultante. A empresa poderá aumentar o mínimo posteriormente; isso não desfaz consultas, cópias ou exportações já realizadas.`,
  ],
];

export function PsychosocialPrivacyPolicyContent() {
  return (
    <Box sx={{ color: 'text.main', overflowWrap: 'anywhere' }}>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 10 }}>
        Proteção dos resultados e da identidade · Versão{' '}
        {PRIVACY_POLICY_VERSION}
      </Typography>
      {sections.map(([title, text]) => (
        <Box component="section" key={title} sx={{ mb: 12 }}>
          <Typography
            component="h2"
            variant="h6"
            color="text.main"
            sx={{ mb: 4 }}
          >
            {title}
          </Typography>
          <Typography
            color="text.main"
            sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}
          >
            {text}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export function PsychosocialPrivacyPolicyButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SActionButton
        appearance="command"
        startIcon={<PrivacyTipOutlinedIcon sx={{ fontSize: 18 }} />}
        onClick={() => setOpen(true)}
      >
        Política de privacidade
      </SActionButton>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="md"
        aria-labelledby="psychosocial-policy-title"
        PaperProps={{ sx: { borderRadius: '24px', maxHeight: '90dvh' } }}
      >
        <DialogTitle
          id="psychosocial-policy-title"
          sx={{ color: 'text.main', pr: 30 }}
        >
          Política de privacidade psicossocial
          <IconButton
            aria-label="Fechar política de privacidade"
            onClick={() => setOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8, color: 'text.main' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <PsychosocialPrivacyPolicyContent />
        </DialogContent>
        <Box sx={{ px: 12, pb: 10 }}>
          <SModalButtons
            onClose={() => setOpen(false)}
            buttons={[{ text: 'Fechar' }]}
          />
        </Box>
      </Dialog>
    </>
  );
}
