import { useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { api } from 'core/services/apiClient';
import { EffectivenessStatusEnum } from '@v2/models/security/enums/effectiveness-status.enum';
import { EffectivenessStatusTranslate } from '@v2/models/security/translations/effectiveness-status.translation';
import { formatEffectivenessReport } from '../helpers/format-effectiveness-report';
import {
  PlanningApplicationId,
  planningIdentifier,
} from './ActionPlanGroupPlanning';
type SavedReport = {
  id: string;
  createdAt: string;
  result: {
    effectivenessStatus: EffectivenessStatusEnum;
    effectivenessComment: string;
    evidenceIds: string[];
    evidence: { id: string; label: string }[];
  };
};
export function ActionPlanSavedEffectivenessReports({
  companyId,
  application,
}: {
  companyId: string;
  application: PlanningApplicationId;
}) {
  const [open, setOpen] = useState(false);
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const load = async (next?: string) => {
    setLoading(true);
    setError('');
    setOpen(true);
    try {
      const { data } = await api.post(
        `/v2/companies/${encodeURIComponent(companyId)}/action-plans/group-effectiveness/reports`,
        {
          application: planningIdentifier(application),
          ...(next ? { cursor: next } : {}),
        },
      );
      setReports((previous) =>
        next ? [...previous, ...data.reports] : data.reports,
      );
      setCursor(data.nextCursor);
    } catch {
      setError(
        'Não foi possível consultar os relatórios salvos. Tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <Box
      sx={{
        mt: '16px',
        pt: '16px',
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Button
        disabled={loading}
        onClick={() => (open ? setOpen(false) : void load())}
      >
        {open
          ? 'Ocultar relatórios salvos'
          : 'Consultar relatórios de eficácia salvos'}
      </Button>
      {open && (
        <Box
          sx={{
            mt: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <Typography sx={{ fontSize: 12 }}>
            Histórico das análises de IA desta aplicação. Consultar não consome
            IA e não altera a avaliação de eficácia. Cada relatório mantém o
            contexto e as referências da época em que foi salvo.
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {loading && <Typography>Carregando relatórios…</Typography>}
          {!loading && !error && !reports.length && (
            <Typography sx={{ fontSize: 13 }}>
              Nenhum relatório salvo nesta aplicação.
            </Typography>
          )}
          {reports.map((report) => {
            const formatted = formatEffectivenessReport(
              report.result.effectivenessComment,
              report.result.evidence,
            );
            return (
              <Box
                component="details"
                key={report.id}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '16px',
                  p: '12px 16px',
                  color: 'text.primary',
                }}
              >
                <Box
                  component="summary"
                  sx={{ cursor: 'pointer', fontWeight: 700 }}
                >
                  Análise de{' '}
                  {new Date(report.createdAt).toLocaleString('pt-BR')} ·{' '}
                  {
                    EffectivenessStatusTranslate[
                      report.result.effectivenessStatus
                    ]
                  }
                </Box>
                <Typography sx={{ fontSize: 12, mt: '12px' }}>
                  Resultado da IA registrado como relatório. Não substitui
                  automaticamente a avaliação de eficácia.
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    mt: '12px',
                    pl: '20px',
                    fontSize: 13,
                    lineHeight: 1.7,
                    overflowWrap: 'anywhere',
                    '& > li': { display: 'list-item', listStyleType: 'disc' },
                    '& > li + li': { mt: '8px' },
                  }}
                >
                  {formatted.text
                    .split(/\r?\n/)
                    .filter((line) => line.trim())
                    .map((line, i) => (
                      <li key={i}>
                        {line.trim().replace(/^(?:[•*-]|\d+[.)])\s+/, '')}
                      </li>
                    ))}
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: 13 }}>
                  Evidências citadas à época
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    pl: '20px',
                    fontSize: 12,
                    '& > li': { display: 'list-item', listStyleType: 'disc' },
                  }}
                >
                  {report.result.evidenceIds.map((id) => (
                    <li key={id}>{formatted.evidenceLabel(id)}</li>
                  ))}
                </Box>
                {!report.result.evidenceIds.length && (
                  <Typography sx={{ fontSize: 12 }}>
                    Nenhuma evidência citada.
                  </Typography>
                )}
              </Box>
            );
          })}
          {cursor && (
            <Button disabled={loading} onClick={() => void load(cursor)}>
              Carregar relatórios anteriores
            </Button>
          )}
          {error && (
            <Button disabled={loading} onClick={() => void load()}>
              Tentar consultar novamente
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}
