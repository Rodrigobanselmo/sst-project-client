import {
  FormParticipantsRecorteExportButton,
  type AggregateRecorte,
} from './FormParticipantsRecorteExportButton';
import type { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import type { IFormParticipantsAdherenceEvolutionModel } from '@v2/models/form/models/form-participants/form-participants-adherence-evolution.model';
import type { ParticipationQuestionGroup } from './QuestionParticipationTable';
import { stripHtmlForDisplay } from '../../FormQuestionsDashboard/components/FormRisksAnalysis/frps-explainability/strip-html-for-display.util';
const escape = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
export function PrivateParticipationRecorteExport({
  companyId,
  applicationId,
  formApplication,
  summary,
  rows,
  title,
  responseBased,
  question,
  responseTotal,
  search = '',
  evolution,
  disabled,
}: {
  disabled?: boolean;
  companyId: string;
  applicationId: string;
  formApplication?: FormApplicationReadModel;
  summary: AggregateRecorte['summary'];
  rows: {
    label: string;
    total: number;
    responded: number | null;
    depth: number;
  }[];
  title: string;
  responseBased: boolean;
  question?: ParticipationQuestionGroup;
  responseTotal: number;
  search?: string;
  evolution?: IFormParticipantsAdherenceEvolutionModel;
}) {
  const selected = question
    ? [
        ...question.options.map((option) => ({
          label: stripHtmlForDisplay(option.label),
          responses: option.responses,
        })),
        {
          label: 'Sem resposta a esta pergunta',
          responses: Math.max(0, responseTotal - question.answered),
        },
      ].filter(
        (row) =>
          !search ||
          row.label
            .toLocaleLowerCase('pt-BR')
            .includes(search.toLocaleLowerCase('pt-BR')),
      )
    : undefined;
  const heading = question ? stripHtmlForDisplay(question.label) : title;
  const tableRows = selected
    ? selected
        .map(
          (row) =>
            `<tr><td>${escape(row.label)}</td><td class="num">${row.responses}</td><td class="num">${responseTotal ? ((100 * row.responses) / responseTotal).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '—'}</td></tr>`,
        )
        .join('')
    : rows
        .map(
          (row) =>
            `<tr><td style="padding-left:${8 + row.depth * 16}px">${escape(row.label)}</td>${responseBased ? '' : `<td class="num">${row.total}</td>`}<td class="num">${row.responded ?? 'Protegido'}</td>${responseBased ? '' : `<td class="num">${row.responded === null ? 'Protegido' : Math.max(0, row.total - row.responded)}</td><td class="num">${row.responded === null ? 'Protegido' : row.total ? ((100 * row.responded) / row.total).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '—'}</td>`}</tr>`,
        )
        .join('');
  const note = question
    ? `Distribuição das respostas recebidas; os percentuais não representam adesão ao público previsto de cada grupo.${question.multiple ? ' A pergunta aceita várias opções; a soma pode superar 100%.' : ''}`
    : responseBased
      ? 'Respostas recebidas por estrutura informada, sem vínculo com empregados.'
      : 'Dados agregados conforme as permissões de acesso. Valores protegidos permanecem ocultos.';
  const tableHtml = `<h2>${escape(heading)}</h2><p class="note">${note}</p><table><thead><tr><th>${question ? 'Resposta à pergunta' : escape(title)}</th>${!question && !responseBased ? '<th>Participantes</th>' : ''}<th>${question || responseBased ? 'Respostas' : 'Responderam'}</th>${question ? '<th>Distribuição das respostas</th>' : responseBased ? '' : '<th>Não responderam</th><th>Taxa</th>'}</tr></thead><tbody>${tableRows || '<tr><td>Nenhum grupo disponível neste recorte.</td></tr>'}</tbody></table>`;
  return (
    <FormParticipantsRecorteExportButton
      disabled={disabled}
      companyId={companyId}
      applicationId={applicationId}
      formApplication={formApplication}
      filters={{}}
      orderBy={[]}
      hierarchyLabels={search ? `Pesquisa de agrupamentos: ${search}` : heading}
      viewMode="grouped"
      evolution={evolution}
      aggregate={{
        summary,
        tableHtml,
        title: 'Recorte de participação — ' + heading,
      }}
    />
  );
}
