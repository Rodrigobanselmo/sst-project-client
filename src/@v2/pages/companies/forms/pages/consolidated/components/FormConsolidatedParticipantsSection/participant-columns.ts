import type { ConsolidatedParticipantsViewMode } from '@v2/models/enterprise/company-group/consolidated-view-participants.helpers';

export const listColumns = [
  ['name', 'Nome'],
  ['cpf', 'CPF'],
  ['email', 'E-mail'],
  ['phone', 'Telefone'],
  ['company', 'Empresa'],
  ['workspace', 'Estabelecimento'],
  ['sector', 'Setor'],
  ['hierarchy', 'Hierarquia'],
  ['office', 'Cargo'],
  ['response', 'Resposta'],
].map(([value, label]) => ({ value, label }));

export function participantColumns(mode: ConsolidatedParticipantsViewMode) {
  if (mode === 'list') return listColumns;
  const label =
    mode === 'grouped_company'
      ? 'Empresa'
      : mode === 'grouped_workspace'
        ? 'Estabelecimento'
        : mode === 'grouped_sector'
          ? 'Setor'
          : 'Hierarquia';
  return [
    { value: 'group', label },
    ...(mode === 'grouped_company'
      ? [
          { value: 'fantasy', label: 'Nome fantasia' },
          { value: 'cnpj', label: 'CNPJ' },
        ]
      : []),
    { value: 'total', label: 'Participantes' },
    { value: 'responded', label: 'Responderam' },
    { value: 'notResponded', label: 'Não responderam' },
    { value: 'rate', label: 'Taxa' },
    { value: 'bar', label: 'Resposta' },
  ];
}
