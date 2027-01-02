import { Box, Stack, Tooltip } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  Annex13Timeline,
  Annex13SubTimeline,
} from 'components/organisms/modals/ModalAddActivity/components/Annex13Timeline';
import { HeatNavigationStatus as NavigationStatus } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatNavigationStatus';

export type FieldItem = {
  id: string;
  number: string;
  title: string;
  help: string;
  state: 'complete' | 'pending' | 'info' | 'optional';
  statusLabel: string;
  preliminary?: boolean;
  pending: string[];
  alerts: string[];
};

export function fieldNavigation(
  label: string,
  titles: string[],
  sections: FieldItem[][],
  active: string,
  disabled: boolean,
  select: (id: string, key?: string) => void,
  details?: React.ReactNode,
  shortcutField?: (id: string, msg: string) => string | undefined,
) {
  const step = sections.findIndex((group) =>
    group.some((item) => item.id === active),
  );
  const all = sections.flat();
  const index = all.findIndex((item) => item.id === active);
  function status(i: number, item?: FieldItem, complete?: boolean) {
    const shortcuts = (key: 'pending' | 'alerts') =>
      (item ? [item] : sections[i]).flatMap((row) =>
        row[key].map((message) => ({
          id: row.id,
          step: i,
          field: shortcutField?.(row.id, message),
          label: row.number + ' · ' + message,
        })),
      );
    return (
      <NavigationStatus
        context={item?.title ?? titles[i]}
        pending={shortcuts('pending')}
        alerts={shortcuts('alerts')}
        disabled={disabled}
        open={(target) => select(target.id, target.field)}
        status={
          item?.statusLabel ??
          (complete
            ? 'Concluída'
            : sections[i].some((row) => row.state === 'pending')
              ? undefined
              : 'Consulta')
        }
      />
    );
  }
  function arrow(back: boolean) {
    const target = all[index + (back ? -1 : 1)];
    const text = target
      ? (back ? 'Voltar' : 'Avançar') +
        ' para ' +
        target.number +
        ' — ' +
        target.title
      : back
        ? 'Início da ficha'
        : 'Fim da ficha';
    const Icon = back ? ArrowBack : ArrowForward;
    return (
      <Tooltip title={text} arrow placement="top">
        <Box component="span" sx={{ display: 'inline-flex' }}>
          <SActionButton
            type="button"
            appearance={back ? 'brand-light' : 'glass'}
            aria-label={text}
            disabled={!target || disabled}
            onClick={() => target && select(target.id)}
            sx={{ minWidth: 36, width: 36, height: 36, p: 0 }}
          >
            <Icon fontSize="small" />
          </SActionButton>
        </Box>
      </Tooltip>
    );
  }
  const count = sections[step].reduce(
    (sum, row) => sum + row.pending.length,
    0,
  );
  return {
    top: (
      <Annex13Timeline
        completion={sections.map(
          (group) =>
            group.every(
              (item) => item.state !== 'pending' && !item.preliminary,
            ) && group.some((item) => item.state === 'complete'),
        )}
        compact
        matchSubstepMarkers
        step={step}
        accessible={titles.length - 1}
        label={'Etapas da ficha de ' + label}
        steps={titles.map((label) => ({ label }))}
        sections={sections}
        disabled={disabled}
        onSelect={(i) => select(sections[i][0].id)}
        renderStepStatus={(i, done) => status(i, undefined, done)}
      />
    ),
    side: (
      <Annex13SubTimeline
        step={step}
        stepLabel={titles[step]}
        summary={
          <Box sx={{ fontSize: 12 }}>
            Etapa {step + 1} ·{' '}
            {count === 0
              ? 'Sem pendências'
              : count === 1
                ? '1 pendência'
                : count + ' pendências'}
          </Box>
        }
        sections={sections[step]}
        active={active}
        renderDetails={(id) => (id === active ? details : null)}
        disabled={disabled}
        onSelect={select}
        renderItemStatus={(item) =>
          status(
            step,
            sections[step].find((row) => row.id === item.id),
          )
        }
      />
    ),
    arrows: (
      <Stack
        component="nav"
        aria-label={'Navegação da ficha de ' + label}
        direction="row"
        gap={2}
        sx={{ borderLeft: 1, borderColor: 'divider', pl: 5 }}
      >
        {arrow(true)}
        {arrow(false)}
      </Stack>
    ),
  };
}
