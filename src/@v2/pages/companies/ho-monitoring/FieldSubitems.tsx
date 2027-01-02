import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Box, ButtonBase, Stack } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { HeatIdentificationLines as ConnectionLines } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatIdentificationLines';
import { heatTechnicalColor as activeColor } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-technical-color';

const targets = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-field-part]'));

function reveal(target: HTMLElement) {
  const control = target.querySelector<HTMLElement>(
    'input:not([type=hidden]):enabled,textarea:enabled,[role=combobox]:not([aria-disabled=true])',
  );
  if (!control) target.tabIndex = -1;
  (control ?? target).focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// The rendered fields determine both order and visibility, including conditional groups.
export function useFieldSubitems(
  page: number,
  busy: boolean,
  go: (page: number) => void,
) {
  const [root, ref] = useState<HTMLDivElement | null>(null);
  const [parts, setParts] = useState<string[]>([]);
  const [expanded, expand] = useState(true);
  const destination = useRef<string | undefined>(undefined);
  const listId = useId();
  const number = Math.floor(page / 10) + '.' + (page % 10);
  useLayoutEffect(() => {
    if (!root) return;
    const content = root.querySelector('section');
    if (!content) return;
    const sync = () => {
      const nodes = targets(root);
      // Adapt the ordered destinations to the existing connector without changing heat.
      const names = nodes.map((node, i) => {
        node.dataset.heatTarget = String(i + 1);
        return node.dataset.fieldPart!;
      });
      setParts((old) =>
        old.length === names.length && old.every((v, i) => v === names[i])
          ? old
          : names,
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(content, {
      childList: true,
      subtree: true,
      attributeFilter: ['data-field-part'],
    });
    return () => observer.disconnect();
  }, [root, page]);
  useEffect(() => {
    if (!root || !destination.current) return;
    const key = destination.current;
    const frame = requestAnimationFrame(() => {
      const node = Array.from(
        root.querySelectorAll<HTMLElement>('section [data-field-key]'),
      ).find((el) => el.dataset.fieldKey === key);
      if (node) reveal(node);
      destination.current = undefined;
    });
    return () => cancelAnimationFrame(frame);
  }, [root, page, expanded, parts]);

  type Visit = {
    page: number;
    target: string;
    top: number;
    expanded: boolean;
    opened: boolean[];
  };
  const [visits, setVisits] = useState<Visit[]>([]);
  const returning = useRef<Visit | null>(null);
  function jump(target: number, key?: string, origin = String(target)) {
    if (!root || busy) return;
    destination.current = key;
    setVisits([
      ...visits,
      {
        page,
        target: origin,
        top: root.parentElement?.scrollTop ?? 0,
        expanded,
        opened: Array.from(
          root.querySelectorAll('section details'),
          (d) => (d as HTMLDetailsElement).open,
        ),
      },
    ]);
    expand(true);
    go(target);
  }
  const last = visits[visits.length - 1];
  function back() {
    if (!last || busy) return;
    returning.current = last;
    setVisits(visits.slice(0, -1));
    expand(last.expanded);
    go(last.page);
  }
  useEffect(() => {
    const visit = returning.current;
    if (!root || !visit || visit.page !== page) return;
    const frame = requestAnimationFrame(() => {
      root
        .querySelectorAll<HTMLDetailsElement>('section details')
        .forEach((d, i) => {
          d.open = !!visit.opened[i];
        });
      root
        .querySelector<HTMLElement>(
          '[data-shortcut="' + visit.target + '"] button',
        )
        ?.focus({ preventScroll: true });
      if (root.parentElement) root.parentElement.scrollTop = visit.top;
      returning.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [root, page]);

  function select(id: string, key?: string) {
    destination.current = key;
    setVisits([]);
    returning.current = null;
    destination.current = key;
    expand(true);
    if (root && Number(id) === page && key && expanded) {
      const node = Array.from(
        root.querySelectorAll<HTMLElement>('section [data-field-key]'),
      ).find((el) => el.dataset.fieldKey === key);
      if (node) reveal(node);
      destination.current = undefined;
    }
    go(Number(id));
  }
  const connected = expanded && parts.length > 0;
  return {
    ref,
    jump,
    back,
    previous: last?.page,
    select,
    details: parts.length > 0 && (
      <Stack sx={{ ml: '30px', mt: 3, minWidth: 0 }}>
        <ButtonBase
          disabled={busy}
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          onClick={() => expand(!expanded)}
          sx={{
            alignSelf: 'flex-start',
            fontSize: 12,
            color: 'text.secondary',
            py: 2,
          }}
        >
          {expanded ? (
            <ExpandMore fontSize="small" />
          ) : (
            <ChevronRight fontSize="small" />
          )}{' '}
          Subitens
        </ButtonBase>
        {expanded && (
          <Stack
            id={listId}
            sx={{ borderLeft: 2, borderColor: 'divider', pl: 4 }}
          >
            {parts.map((name, i) => (
              <ButtonBase
                key={i}
                disabled={busy}
                data-heat-link={i + 1}
                onClick={() => {
                  const node = root && targets(root)[i];
                  if (node) reveal(node);
                }}
                sx={{
                  fontSize: 13,
                  lineHeight: 1.5,
                  py: 3,
                  alignSelf: 'flex-start',
                  textAlign: 'left',
                  overflowWrap: 'anywhere',
                  maxWidth: '100%',
                  justifyContent: 'flex-start',
                }}
              >
                {number}.{i + 1} {name}
              </ButtonBase>
            ))}
          </Stack>
        )}
      </Stack>
    ),
    lines: connected && (
      <ConnectionLines key={page + '-' + parts.length} activeRoute={0} />
    ),
    sx: {
      position: 'relative',
      display: 'grid',
      alignItems: 'start',
      '& > nav': { mr: { xs: '8px', md: 0 } },
      '&:has(nav .MuiStepButton-root[aria-current]:is(:hover,:focus-visible), [data-heat-target="0"]:hover) path[data-route="0"]':
        { opacity: 1, strokeWidth: 1.6 },
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '235px minmax(0,1fr)' },
      gap: 10,
      ...(connected && { columnGap: { md: 'clamp(72px, 9vw, 156px)' } }),
      '& [data-field-part]': { scrollMarginBlock: 16 },
      '& [data-field-part]:focus-visible': {
        outline: '2px solid',
        outlineColor: activeColor,
        outlineOffset: '-2px',
      },
      ...Object.fromEntries(
        parts.map((_, index) => {
          const i = index + 1;
          const match =
            ':has(:is([data-heat-link="' +
            i +
            '"],[data-heat-target="' +
            i +
            '"]):is(:hover,:focus-within))';
          return [
            '&' + match,
            {
              ['& path[data-route="' + i + '"]']: {
                opacity: 1,
                strokeWidth: 1.6,
              },
              ['& [data-heat-link="' + i + '"]']: {
                color: activeColor,
                textDecoration: 'underline',
              },
            },
          ];
        }),
      ),
    },
  };
}
