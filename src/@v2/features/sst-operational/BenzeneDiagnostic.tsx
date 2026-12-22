import { useState } from 'react';
import { useQueryClient } from 'react-query';
import { Alert, Link, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { QueryEnum } from 'core/enums/query.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { BENZENE_SOURCE, BENZENE_PREVENTION_SOURCE, evaluateBenzene, isBenzeneRisk } from 'core/utils/benzene-assessment';

export function BenzeneDiagnostic({ risk, row, onEdit, disabled }: {risk: any; row: any; onEdit?: () => void; disabled?: boolean}) {
  const query = useQueryClient();
  const { companyId } = useGetCompanyId();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  if (!isBenzeneRisk(risk)) return null;
  const diagnostic = evaluateBenzene(row.activities, risk, row);
  return <Stack spacing={6} sx={{p:8, color:'text.primary', overflowWrap:'anywhere'}}>
    <Typography color="text.primary">Insalubridade — Benzeno — conclusão da avaliação</Typography>
    <Stack direction="row" flexWrap="wrap" gap={4}>
      {onEdit && <SActionButton onClick={onEdit} disabled={disabled}>Revisar enquadramento e posicionamento técnico</SActionButton>}
      <SActionButton loading={refreshing} onClick={async()=>{setRefreshing(true);setError('');try { await query.refetchQueries({active:true,predicate:q=>Array.isArray(q.queryKey) && q.queryKey[0]===QueryEnum.RISK_DATA && q.queryKey[1]===companyId}); } catch {setError('Não foi possível atualizar os dados da avaliação.');} finally {setRefreshing(false);} }}>Atualizar conclusão</SActionButton>
    </Stack>
    {error && <Alert severity="error">{error}</Alert>}
    <Alert severity={diagnostic.status === 'CHARACTERIZED' ? 'warning' : 'info'}>{diagnostic.text}</Alert>
    {row.activities?.benzeneAssessment?.justification && <Typography variant="body2" color="text.primary">Fundamentação registrada: {row.activities.benzeneAssessment.justification}</Typography>}
    <Typography variant="body2" color="text.secondary">O risco residual é uma projeção. Recomendações futuras não são tratadas como controles existentes nem como prova de neutralização. A gestão do Anexo 13-A permanece independente.</Typography>
    <Link href={BENZENE_SOURCE} target="_blank" rel="noopener">NR-15 · Anexo 13 · página 101</Link>
    <Link href="/biblioteca/nr15-texto-oficial-2025.pdf#page=2" target="_blank" rel="noopener">NR-15 · Eliminação e neutralização · página 2</Link>
    <Link href={BENZENE_PREVENTION_SOURCE} target="_blank" rel="noopener">NR-15 · Anexo 13-A · Gestão e prevenção · página 104</Link>
  </Stack>;
}
