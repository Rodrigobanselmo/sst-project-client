import { Autocomplete, TextField } from '@mui/material';
import { useQuery } from 'react-query';
import { br, expires, equipmentUrl, loadEquipment, Item } from './equipment';

function identify(x: Item) {
  return [x.descricao, x.marca, x.modelo, 'Série ' + x.serie]
    .filter(Boolean)
    .join(' · ');
}
export function HeatEquipmentPicker({
  company,
  workspace,
  instrument,
  onPick,
  onDismiss,
}: {
  onDismiss?: () => void;
  company: string;
  workspace: string;
  instrument: string;
  onPick: (instrument: string, calibration: string) => void;
}) {
  const url = equipmentUrl(company, workspace);
  const { data, isLoading, isError } = useQuery(
    ['ho-equipment', company, workspace],
    () => loadEquipment(url),
    { staleTime: 0, refetchOnMount: 'always' },
  );
  const options = (data || [])
    .map((r) => r.details)
    .filter(
      (x) =>
        x.tipo === 'Termômetro e multifunção' &&
        /stress|estresse|globo|ibutg/i.test(x.descricao + ' ' + x.modelo),
    );
  return (
    <Autocomplete
      sx={{ gridColumn: '1 / -1' }}
      openOnFocus={!!onDismiss}
      onClose={onDismiss}
      options={options}
      loading={isLoading}
      value={
        onDismiss
          ? null
          : options.find((x) => identify(x) === instrument) || null
      }
      getOptionLabel={(x) =>
        x.serie +
        ' · ' +
        x.marca +
        ' ' +
        x.modelo +
        ' · ' +
        (x.estado === 'Não informado'
          ? 'Estado operacional não informado'
          : x.estado)
      }
      getOptionDisabled={(x) => /defeito|fora de uso/i.test(x.estado)}
      onChange={(_, x) => {
        if (!x) {
          if (!onDismiss) onPick('', '');
          return;
        }
        onPick(
          identify(x),
          'SIMULAÇÃO · ' +
            x.certificado +
            ' · ' +
            x.laboratorio +
            ' · Calibração em ' +
            br(x.data) +
            ' · Vencimento em ' +
            expires(x),
        );
      }}
      noOptionsText="Nenhum medidor compatível"
      loadingText="Carregando inventário…"
      renderInput={(params) => (
        <TextField
          {...params}
          autoFocus={!!onDismiss}
          label="Buscar medidor pelo número de série"
          helperText={
            isError
              ? 'Inventário indisponível. Use os campos manuais.'
              : 'Dados de teste sem validade técnica. Ao selecionar, você substitui a identificação e a calibração abaixo.'
          }
        />
      )}
    />
  );
}
