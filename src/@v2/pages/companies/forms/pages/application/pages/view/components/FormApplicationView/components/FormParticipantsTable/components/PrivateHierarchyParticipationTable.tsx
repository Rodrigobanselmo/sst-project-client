import { createPortal } from 'react-dom';
import {
  QuestionParticipationTable,
  type ParticipationQuestionGroup,
} from './QuestionParticipationTable';
import { stripHtmlForDisplay } from '../../FormQuestionsDashboard/components/FormRisksAnalysis/frps-explainability/strip-html-for-display.util';
import { OrganizeParticipantsView } from './OrganizeParticipantsView';
import type { ParticipantsViewMode } from '@v2/models/form/helpers/form-participants-hierarchy-grouping.config';
import { Fragment, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { groupedParticipantsTableSx } from './grouped-participants.styles';
import { HierarchyExpandButton } from './HierarchyExpandButton';
import { COMBINED_HIERARCHY_GROUPING_CONFIGS } from '@v2/models/form/helpers/form-participants-combined-hierarchy-grouping.config';
import { resolveCombinedLevelLabel } from '@v2/models/form/helpers/form-hierarchy-type-presentation.util';
import type { CombinedHierarchyLevelKind } from '@v2/models/form/helpers/form-participants-aggregate-by-combined-hierarchy';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';

type Level = { kind: CombinedHierarchyLevelKind; key: string; label: string };
type Aggregate = {
  levels: Level[];
  eligibleTotal: number;
  respondents: number | null;
};
type Node = {
  key: string;
  label: string;
  kind: string;
  depth: number;
  total: number;
  responded: number | null;
  children: Node[];
};
export function PrivateHierarchyParticipationTable({
  data,
  sectorId = '',
  questionGroups = [],
  questionId = '',
  onQuestionChange,
  responseTotal = 0,
  renderExport: renderExportContent,
  exportContainer,
}: {
  data?: { complete: boolean; rows: Aggregate[]; responseBased?: boolean };
  sectorId?: string;
  questionGroups?: ParticipationQuestionGroup[];
  questionId?: string;
  onQuestionChange?: (id: string) => void;
  responseTotal?: number;
  exportContainer?: HTMLElement | null;
  renderExport?: (
    rows: {
      label: string;
      total: number;
      responded: number | null;
      depth: number;
    }[],
    title: string,
    search: string,
  ) => React.ReactNode;
}) {
  const renderExport = (
    ...args: Parameters<NonNullable<typeof renderExportContent>>
  ) => {
    if (!renderExportContent) return null;
    const button = renderExportContent(...args);
    return exportContainer ? createPortal(button, exportContainer) : null;
  };
  const labels = useHierarchyTypeLabels();
  const [mode, setMode] = useState<ParticipantsViewMode>('grouped');
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const options = useMemo(
    () => [
      ...(
        [
          'ESTABLISHMENT',
          'DIRECTORY',
          'MANAGEMENT',
          'SECTOR',
          'SUB_SECTOR',
        ] as CombinedHierarchyLevelKind[]
      ).map((kind) => ({
        id: kind === 'SECTOR' ? 'grouped' : `grouped_${kind.toLowerCase()}`,
        kinds: [kind],
      })),
      ...COMBINED_HIERARCHY_GROUPING_CONFIGS.map((c) => ({
        id: c.viewMode,
        kinds: c.levels.map((l) => l.kind),
      })),
    ],
    [],
  );
  const kinds = useMemo(
    () => options.find((o) => o.id === mode)?.kinds || ['SECTOR'],
    [options, mode],
  );
  const groups = useMemo(() => {
    const root: Node[] = [];
    for (const row of data?.rows || []) {
      if (
        sectorId &&
        !row.levels.some(
          (level) => level.kind === 'SECTOR' && level.key === sectorId,
        )
      )
        continue;
      const path = kinds.map((kind) => {
        const level = row.levels.find((l) => l.kind === kind);
        return {
          kind,
          key: level?.key || 'missing',
          label:
            level?.label ||
            `Sem ${resolveCombinedLevelLabel(kind as CombinedHierarchyLevelKind, labels).toLocaleLowerCase('pt-BR')}`,
        };
      });
      if (
        search &&
        !path.some((l) =>
          l.label
            .toLocaleLowerCase('pt-BR')
            .includes(search.toLocaleLowerCase('pt-BR')),
        )
      )
        continue;
      let children = root;
      let prefix = '';
      path.forEach((level, depth) => {
        prefix += JSON.stringify([level.kind, level.key]);
        let node = children.find((n) => n.key === prefix);
        if (!node) {
          node = {
            ...level,
            key: prefix,
            depth,
            total: 0,
            responded: 0,
            children: [],
          };
          children.push(node);
        }
        node.total += row.eligibleTotal;
        node.responded =
          node.responded === null || row.respondents === null
            ? null
            : node.responded + row.respondents;
        children = node.children;
      });
    }
    const sort = (nodes: Node[]) => {
      nodes.sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
      nodes.forEach((n) => sort(n.children));
    };
    sort(root);
    return root;
  }, [data, kinds, search, labels, sectorId]);
  const allKeys = (nodes: Node[]): string[] =>
    nodes.flatMap((n) => [n.key, ...allKeys(n.children)]);
  const flat = kinds.length === 1;
  const renderNode = (node: Node): React.ReactNode => (
    <Fragment key={node.key}>
      <TableRow
        data-hierarchy-level={node.kind}
        data-hierarchy-leaf={!node.children.length}
      >
        <TableCell sx={{ pl: 4 + node.depth * 14 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {!!node.children.length && (
              <HierarchyExpandButton
                expanded={!collapsed.has(node.key)}
                label={node.label}
                onClick={() =>
                  setCollapsed((old) => {
                    const next = new Set(old);
                    next.has(node.key)
                      ? next.delete(node.key)
                      : next.add(node.key);
                    return next;
                  })
                }
              />
            )}
            <Typography fontWeight={node.children.length ? 700 : 400}>
              {node.label}
            </Typography>
          </Box>
        </TableCell>
        {!data?.responseBased && (
          <TableCell align="center">{node.total}</TableCell>
        )}
        <TableCell align="center">{node.responded ?? 'Protegido'}</TableCell>
        {!data?.responseBased && (
          <TableCell align="center">
            {node.responded === null
              ? 'Protegido'
              : Math.max(0, node.total - node.responded)}
          </TableCell>
        )}
        {!data?.responseBased && (
          <TableCell align="center">
            {node.responded === null
              ? 'Protegido'
              : node.total === 0
                ? '—'
                : `${((100 * node.responded) / node.total).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}
          </TableCell>
        )}
      </TableRow>
      {!collapsed.has(node.key) && node.children.map(renderNode)}
    </Fragment>
  );
  if (!data)
    return (
      <Box>
        {renderExport?.([], 'Participação', search)}
        <Alert severity="info">Carregando agrupamentos de participação…</Alert>
      </Box>
    );
  if (!data.complete && !questionId)
    return (
      <Box>
        {renderExport?.([], 'Participação', search)}
        <Alert severity="info">
          O recorte excede o limite de leitura completa. Os agrupamentos foram
          ocultados para evitar totais parciais.
        </Alert>
      </Box>
    );
  return (
    <Box sx={{ mt: 6 }}>
      <Box
        sx={{
          display: 'flex',
          gap: 4,
          flexWrap: 'wrap',
          mb: 6,
          alignItems: 'center',
        }}
      >
        {renderExport?.(
          (function flatten(nodes: Node[]): Node[] {
            return nodes.flatMap((node) => [node, ...flatten(node.children)]);
          })(groups),
          kinds
            .map((kind) =>
              resolveCombinedLevelLabel(
                kind as CombinedHierarchyLevelKind,
                labels,
              ),
            )
            .join(' / '),
          search,
        )}
        <Box sx={{ minWidth: 280, flex: 1 }}>
          <OrganizeParticipantsView
            value={mode}
            showEstablishment
            sectorResponses={data.responseBased}
            hierarchyOnly
            questionGrouping={
              onQuestionChange
                ? {
                    value: questionId,
                    options: questionGroups.map((group) => ({
                      id: group.id,
                      label: stripHtmlForDisplay(group.label),
                    })),
                    onChange: onQuestionChange,
                  }
                : undefined
            }
            onChange={(value) => {
              setMode(value);
              setCollapsed(new Set());
              setPage(1);
            }}
          />
        </Box>
        <TextField
          size="small"
          label="Pesquisar agrupamentos"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{
            flex: 1,
            minWidth: 220,
            '& .MuiOutlinedInput-root': { borderRadius: '999px' },
          }}
        />
        {!questionId && !flat && (
          <>
            <Button
              sx={{ borderRadius: '999px' }}
              onClick={() => setCollapsed(new Set())}
            >
              Expandir todos
            </Button>
            <Button
              sx={{ borderRadius: '999px' }}
              onClick={() => setCollapsed(new Set(allKeys(groups)))}
            >
              Recolher todos
            </Button>
          </>
        )}
      </Box>
      {questionId && questionGroups.some((group) => group.id === questionId) ? (
        <QuestionParticipationTable
          group={questionGroups.find((group) => group.id === questionId)!}
          total={responseTotal}
          search={search}
        />
      ) : (
        <>
          <Box sx={{ overflowX: 'auto' }}>
            <Table
              size="small"
              sx={[
                groupedParticipantsTableSx as any,
                {
                  minWidth: 650,
                  '& .MuiTableHead-root .MuiTableCell-root': {
                    fontWeight: 700,
                  },
                  ...(flat
                    ? {
                        borderCollapse: 'separate',
                        borderSpacing: '0 8px',
                        '&& .MuiTableBody-root .MuiTableRow-root[data-hierarchy-leaf="true"] > .MuiTableCell-root':
                          {
                            borderTop: '1px solid',
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                          },
                        '&& .MuiTableBody-root .MuiTableCell-root:first-child':
                          {
                            borderLeft: '1px solid',
                            borderLeftColor: 'divider',
                          },
                        '&& .MuiTableBody-root .MuiTableCell-root:last-child': {
                          borderRight: '1px solid',
                          borderRightColor: 'divider',
                        },
                        '&& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root':
                          { borderColor: 'primary.main' },
                      }
                    : {}),
                },
              ]}
            >
              <TableHead>
                <TableRow>
                  <TableCell>
                    {kinds
                      .map((k) =>
                        resolveCombinedLevelLabel(
                          k as CombinedHierarchyLevelKind,
                          labels,
                        ),
                      )
                      .join(' / ')}
                  </TableCell>
                  {!data.responseBased && (
                    <TableCell align="center">Participantes</TableCell>
                  )}
                  <TableCell align="center">
                    {data.responseBased ? 'Respostas' : 'Responderam'}
                  </TableCell>
                  {!data.responseBased && (
                    <TableCell align="center">Não responderam</TableCell>
                  )}
                  {!data.responseBased && (
                    <TableCell align="center">Adesão</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {groups
                  .slice((page - 1) * pageSize, page * pageSize)
                  .map(renderNode)}
                {!groups.length && (
                  <TableRow>
                    <TableCell colSpan={5}>
                      Nenhum agrupamento encontrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              flexWrap: 'wrap',
              mt: 4,
            }}
          >
            <Typography variant="body2">
              {groups.length} agrupamento(s)
            </Typography>
            <FormControl size="small">
              <InputLabel>Por página</InputLabel>
              <Select
                label="Por página"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[15, 25, 50, 100].map((n) => (
                  <MenuItem key={n} value={n}>
                    {n}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              Anterior
            </Button>
            <Typography>{page}</Typography>
            <Button
              disabled={page * pageSize >= groups.length}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
}
