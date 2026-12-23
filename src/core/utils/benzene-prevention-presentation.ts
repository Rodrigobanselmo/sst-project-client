import { BENZENE_PREVENTION_SOURCE, isBenzeneRisk } from './benzene-assessment';

export const BENZENE_PREVENTION_TITLE = 'Gestão da exposição ao benzeno — Anexo 13-A';
export const BENZENE_PREVENTION_NOTE =
  'As recomendações permanecem no plano de ação com seus próprios status. O registro de uma medida neste complemento não comprova sua implantação ou eficácia e não altera a conclusão de insalubridade nem o risco ocupacional atual.';

const statusLabel: Record<string, string> = {
  PENDING: 'Pendente',
  PROGRESS: 'Em andamento',
  DONE: 'Concluída',
  CANCELED: 'Cancelada',
  WATTING_APPROVAL: 'Aguardando aprovação',
  ACTIVE: 'Ativa',
  INACTIVE: 'Inativa',
};
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const names = (values: any[]) => [
  ...new Set(
    (values || [])
      .filter((value) => !value.isNotAnMeasure)
      .map((value) => text(value.name || value.medName || value.epi?.name))
      .filter((name) => name && !['Não aplicável', 'Não verificada', 'Não implementada'].includes(name)),
  ),
];

/** Read-only projection of the same risk occurrence; never promotes a recommendation to a control. */
export function benzenePreventionPresentation(risk: any, row: any) {
  if (!isBenzeneRisk(risk) && risk?.insalubridade !== 'BENZENO_13A') return null;
  const p = row?.activities?.benzenePrevention;
  const engineering = names(row?.engineeringMeasures || row?.engs || []);
  const administrative = names(row?.administrativeMeasures || row?.adms || []);
  const epis = names(row?.epis || []);
  const recommendations = (row?.recommendations || row?.recs || [])
    .filter((rec: any) => rec.origin !== 'EXISTING_CONTROL')
    .map((rec: any) => {
      const records = (row?.recommendationsData || row?.dataRecs || []).filter(
        (item: any) => (item.recommendationId || item.recMedId) === rec.id && (!row.workspaceId || !item.workspaceId || item.workspaceId === row.workspaceId),
      );
      const record = records.length === 1 ? records[0] : undefined;
      const status = text(record?.status);
      return {
        name: text(rec.name || rec.recName),
        status: records.length > 1 ? 'Consultar plano de ação por estabelecimento' : statusLabel[status] || status || 'Não informado',
        responsible: text(record?.responsibleName),
      };
    })
    .filter((rec: any) => rec.name);
  const fields: { label: string; value: string }[] = [
    {
      label: 'Aplicabilidade do Anexo 13-A',
      value: p?.applicability === 'APPLIES' ? 'Aplicável' : p?.applicability === 'OUTSIDE_SCOPE' ? 'Fora do campo de aplicação, conforme fundamento registrado' : 'A verificar',
    },
    { label: 'Fundamento da aplicabilidade', value: text(p?.scopeBasis) || 'Não informado.' },
    { label: 'Produto e composição', value: text(p?.composition) || 'Não informado.' },
    { label: 'PPEOB', value: text(p?.ppeob) || 'Não informado.' },
    { label: 'Avaliação da exposição', value: text(p?.exposureEvaluation) || 'Não informado.' },
  ];
  const controls = text(p?.controls);
  // Do not repeat a field containing exactly an already linked measure. Different free text is retained as context, never parsed into controls.
  if (controls && ![...engineering, ...administrative, ...epis].includes(controls)) fields.push({ label: 'Registro complementar sobre prevenção e controles', value: controls });
  fields.push(
    { label: 'Vigilância da saúde', value: text(p?.healthSurveillance) || 'Não informado.' },
    { label: 'Procedimentos e registros', value: text(p?.proceduresAndRecords) || 'Não informado.' },
  );
  return { title: BENZENE_PREVENTION_TITLE, engineering, administrative, epis, recommendations, fields, note: BENZENE_PREVENTION_NOTE, source: BENZENE_PREVENTION_SOURCE };
}
