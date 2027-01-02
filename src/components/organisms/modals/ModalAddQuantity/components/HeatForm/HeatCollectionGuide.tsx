import { Explain } from './HeatExplanation';
import React from 'react';
import { Typography } from '@mui/material';
import type { HeatAssessment } from 'core/utils/heat-assessment';

function nho(page: number, label: string) {
  return (
    <a
      href={'/biblioteca/fundacentro-nho-06-2025.pdf#page=' + (page + 1)}
      target="_blank"
      rel="noopener noreferrer"
    >
      NHO 06 (2025), {label}, p. {page}
    </a>
  );
}

function guide(
  title: string,
  content: React.ReactNode[],
  sources: React.ReactNode,
  context?: string,
) {
  return (
    <Explain title={title} context={context}>
      {content.map((text, i) => (
        <Typography variant="body2" key={i}>
          {text}
        </Typography>
      ))}
      <Typography variant="body2">
        <strong>Consulte a fonte</strong> · {sources}
      </Typography>
    </Explain>
  );
}

function identification(detail: string, independent: boolean) {
  const records = nho(35, 'item 8.2');
  switch (detail) {
    case 'Vínculos':
      return guide(
        'Quem pode ser representado por esta coleta?',
        [
          'Compare tarefas, fontes de calor, condições térmicas e tempos de exposição antes de associar a ficha. Duas pessoas com o mesmo cargo podem trabalhar em condições diferentes.',
          'Por exemplo, um operador que acompanha a caldeira no local e outro que trabalha em sala climatizada podem ter exposições distintas. O vínculo, por si só, não comprova equivalência.',
        ],
        nho(23, 'item 6.1'),
      );
    case 'Data da coleta':
      return guide(
        'Por que a data da medição importa?',
        [
          'Use o dia em que as medições ocorreram em campo. Essa data permite localizar a série de leituras e conferir, no item 2.1, qual certificado se aplicava ao medidor naquele dia.',
          'Se a ficha foi digitada depois, mantenha a data original da medição. Em uma série que atravessa a meia-noite, confira também os horários no item 1.3.',
        ],
        records,
      );
    case 'Profissionais da coleta':
      return guide(
        'Quem identificar como profissional da coleta?',
        [
          'Indique quem realizou a coleta em campo. Essa identificação facilita esclarecer como o equipamento foi posicionado e como as leituras foram obtidas. A autoria do relatório e a responsabilidade pela avaliação devem ser verificadas separadamente.',
        ],
        <>
          {records} · {nho(42, 'item 11')}
        </>,
      );
    case 'Observações da coleta':
      return guide(
        'Quais observações ajudam a interpretar os dados?',
        [
          'Descreva fatos que possam mudar a interpretação da série. Indique o momento, o que ocorreu e a situação térmica afetada.',
          'Exemplo fictício — Das 14h10 às 14h20, a porta do forno permaneceu aberta durante o carregamento. Registre os tempos e as leituras também nos campos próprios.',
        ],
        records,
      );
    default:
      return guide(
        'Como identificar a coleta para uma conferência futura?',
        [
          'Escolha um nome que diferencie a tarefa e o local, como “Manutenção da bomba na casa de caldeiras”. Use a data de campo para distinguir medições realizadas em dias diferentes.',
          'Confira quem foi exposto a condições semelhantes antes de criar vínculos. ' +
            (independent
              ? 'Identifique os profissionais da coleta e registre'
              : 'Registre') +
            ' acontecimentos que ajudem a interpretar os resultados, como mudanças na ventilação ou no processo.',
        ],
        <>
          {nho(23, 'item 6.1')} · {records} · {nho(42, 'item 11')}
        </>,
      );
  }
}

function readings(route: number, situations: HeatAssessment['situations']) {
  const row = route ? situations[Math.floor((route - 1) / 6)] : undefined;
  const part = route ? (route - 1) % 6 : -1;
  const variable = row?.mode === 'VARIABLE';
  const detailed = row?.mode === 'DETAILED';
  const method = nho(32, 'item 8.2');
  if (part === 1)
    return guide(
      'Como escolher o modo de leitura?',
      [
        'Use o modo simplificado se o medidor forneceu o IBUTG representativo ou uma série de IBUTGs. Use o detalhado quando tiver as temperaturas dos sensores. Preserve os dados originais e identifique a estratégia de medição utilizada.',
        'A céu aberto, verifique se o sol atinge diretamente o trabalhador. Com carga solar direta, o cálculo inclui a temperatura de bulbo seco, além das temperaturas de globo e de bulbo úmido natural.',
      ],
      <>
        {nho(10, 'item 5.1')} · {method}
      </>,
    );
  if (part === 2)
    return guide(
      'Quando termina a estabilização preliminar?',
      [
        'Observe a evolução das temperaturas após posicionar o conjunto. Ao se aproximarem de um patamar, inicie a sequência que permitirá verificar a estabilidade. O tempo de espera, sozinho, não comprova que os sensores estabilizaram.',
        'Essa duração descreve a preparação do equipamento. Mantenha no planejamento o tempo em que o trabalhador permaneceu naquela condição.',
      ],
      method,
    );
  if (part === 3)
    return guide(
      'Por que conferir o início e o fim das leituras?',
      [
        'Os horários permitem comparar a série com a operação observada e identificar lacunas ou mudanças de dia. Confira a sequência com o registro do aparelho.',
        'Por exemplo, cinco leituras a intervalos de um minuto, iniciadas às 14h00, terminam às 14h04. Há quatro intervalos entre a primeira e a última leitura.',
      ],
      <>
        {method} · {nho(35, 'item 8.2')}
      </>,
    );
  if (part === 4)
    return guide(
      'O que conferir ao transcrever as leituras?',
      [
        detailed || variable
          ? 'Confira cada linha com o mesmo instante no aparelho. Não misture temperaturas de horários diferentes. Verifique as colunas de bulbo úmido natural, globo e, quando aplicável, bulbo seco.'
          : row?.mode === 'DIRECT'
            ? 'Confira se o valor do equipamento representa a situação avaliada. Um pico isolado ou a última leitura do visor pode não representar o período.'
            : 'Preserve a ordem dos IBUTGs. Confira a unidade, os horários e eventuais lacunas antes de interpretar a série.',
        'Se houver um salto, confira o registro de campo e a condição de trabalho naquele instante antes de corrigir um possível erro de transcrição.',
      ],
      <>
        {nho(10, 'item 5.1')} · {nho(35, 'item 8.2')}
      </>,
    );
  if (part === 5 && variable)
    return guide(
      'A amostra representa as variações da exposição?',
      [
        'Na estratégia de amostragem para variações significativas, verifique se há pelo menos 20 medições consecutivas em intervalos fixos na hora mais desfavorável. Oscilações acentuadas podem exigir mais medições.',
        'Confira se a série abrange os ciclos reais da operação, inclusive os momentos de maior carga térmica. A contagem sozinha não demonstra representatividade.',
      ],
      <>
        {method} · {nho(33, 'item 8.2')}
      </>,
    );
  if (part === 5)
    return guide(
      detailed
        ? 'Como interpretar a estabilidade dos sensores?'
        : 'O que sustenta a declaração de estabilidade?',
      [
        'Na verificação por sensores, compare o maior e o menor valor de cada sensor na mesma sequência de pelo menos cinco leituras consecutivas, minuto a minuto. A amplitude deve ficar em até 0,4 °C por sensor.',
        detailed
          ? 'Por exemplo, uma série entre 28,1 e 28,5 °C tem amplitude de 0,4 °C. Confira também os demais sensores antes de aceitar o trecho.'
          : 'O IBUTG é um índice calculado. Valores próximos desse índice, isoladamente, não demonstram a estabilidade de cada sensor. Confira o procedimento de campo antes de confirmar.',
      ],
      method,
    );
  return guide(
    'Como saber se as leituras representam a exposição?',
    [
      'Confira se o conjunto foi posicionado onde o trabalhador recebe calor e se a operação estava nas condições observadas no planejamento. Evite que o próprio avaliador bloqueie a fonte.',
      'Em condições estáveis, confira a evolução de cada sensor. Se houver variações térmicas significativas, examine a estratégia de amostragem e se a série acompanha os ciclos da operação.',
      'O intervalo registrado pelo aparelho documenta as leituras. A permanência em 1.2 indica quanto tempo aquela condição representa na hora crítica.',
    ],
    <>
      {nho(31, 'itens 8.1 e 8.2')} · {method} · {nho(33, 'item 8.2')}
    </>,
  );
}

export function HeatCollectionGuide({
  section,
  detail,
  route,
  assessment,
  independent,
}: {
  section: string;
  detail: string;
  route: number;
  assessment?: HeatAssessment | null;
  independent: boolean;
}) {
  if (section === 'identification') return identification(detail, independent);
  if (!assessment) return null;
  if (section === 'planning')
    return guide(
      route
        ? 'Como definir a permanência nesta situação?'
        : 'Como distribuir os 60 minutos mais críticos?',
      [
        'Considere o calor do ambiente e o esforço físico em conjunto. O maior IBUTG isolado pode ocorrer durante uma tarefa leve. Compare os períodos de trabalho para identificar a hora consecutiva de maior sobrecarga.',
        'Exemplo fictício — Em uma hora, o trabalhador passa 20 minutos junto ao forno, 25 na bancada e outros 15 junto ao forno nas mesmas condições. O forno representa 35 minutos e a bancada, 25. Conte cada minuto uma única vez.',
        'Se o esforço mudar, preserve a duração de cada atividade para estimar a taxa metabólica. Não some o tempo de estabilização do aparelho como uma permanência adicional.',
      ],
      <>
        {nho(24, 'item 6.2')} · {nho(16, 'item 5.3')} ·{' '}
        <a
          href="/biblioteca/nr15-texto-oficial-2025.pdf#page=5"
          target="_blank"
          rel="noopener noreferrer"
        >
          NR-15, Anexo 3, itens 2.4 e 2.4.1
        </a>
      </>,
      assessment.situations.length === 1
        ? 'Uma situação térmica. Confira se ela representa todo o período crítico.'
        : assessment.situations.length > 1
          ? assessment.situations.length +
            ' situações térmicas. Confira se há intervalos contados mais de uma vez.'
          : undefined,
    );
  if (section === 'readings') return readings(route, assessment.situations);
  if (section !== 'activities') return null;
  const part = route ? (route - 1) % 3 : -1;
  if (part === 1)
    return guide(
      'Como descrever o esforço observado?',
      [
        'Descreva o que a pessoa fez, em que postura, quais partes do corpo utilizou e se houve deslocamento ou transporte de carga. Inclua peso e velocidade somente quando conhecidos.',
        'Exemplo fictício — Em pé, o mecânico reaperta os parafusos da bomba com uma chave manual, usando os dois braços. A descrição permite comparar o esforço com as atividades da tabela.',
      ],
      nho(35, 'item 8.2'),
    );
  return guide(
    part === 2
      ? 'Como escolher a atividade análoga?'
      : 'Como a atividade e a permanência influenciam o resultado?',
    [
      'A atividade real descreve a tarefa observada. A atividade análoga é a referência da tabela que mais se aproxima do esforço físico. Compare postura, movimentos, carga e ritmo. O nome do cargo sozinho não determina a escolha.',
      'A escolha fornece a taxa metabólica em watts (W). Confira a sugestão do modo guiado com o que ocorreu em campo. Se a tarefa foi executada no posto, por exemplo, verifique se uma opção de caminhada com carga realmente se aplica.',
      'A média considera a duração de cada atividade na mesma hora usada para o IBUTG. Exemplo fictício — 40 minutos a 150 W e 20 minutos a 300 W resultam em 200 W. Confira as permanências em 1.2.',
    ],
    <>
      {nho(11, 'item 5.2, Quadro 1')} · {nho(16, 'item 5.3')} ·{' '}
      <a
        href="/biblioteca/nr15-texto-oficial-2025.pdf#page=5"
        target="_blank"
        rel="noopener noreferrer"
      >
        NR-15, Anexo 3, itens 2.2 e 2.2.1
      </a>
    </>,
  );
}
