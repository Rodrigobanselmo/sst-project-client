import type { Adoption, HeatSource } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
import { hasHeatMeasurement } from 'core/utils/heat-measurement-history';
import { heatChangeError } from 'core/utils/heat-validity';

export type ApplicationIssue = { id: string; name: string; message: string };

export function heatApplicationIssues(
  selected: Adoption[],
  sources: HeatSource[] | undefined,
  failed = false,
): ApplicationIssue[] {
  return selected.flatMap((item, index) => {
    const row = sources?.find(source => source.id === item.id);
    const name = row?.name || 'Vínculo selecionado ' + (index + 1);
    let message = '';
    if (failed) message = 'Não foi possível consultar o vínculo. Tente atualizar a lista.';
    else if (!sources) message = 'Aguarde a consulta dos vínculos.';
    else if (!row) message = 'Vínculo indisponível. Atualize a lista e confira a seleção.';
    else if (row.updatedAt !== item.updatedAt)
      message = 'A avaliação mudou. Reabra a ficha e confira a aplicação.';
    else if (hasHeatMeasurement(row.json)) {
      message = item.intent
        ? heatChangeError(item, row.json?.heatMeasurementTimeline?.effectiveFrom)
        : 'Escolha substituir a medição atual ou adicionar uma nova medição.';
    } else if (item.intent || item.previousEndOn)
      message = 'A medição anterior mudou. Confira o vínculo e refaça a seleção.';
    return message ? [{ id: item.id, name, message }] : [];
  });
}

export function applicationIssueCount(count: number) {
  return count === 1 ? '1 vínculo com pendência de aplicação' : count + ' vínculos com pendências de aplicação';
}
