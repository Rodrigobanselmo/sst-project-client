import React, { useId, useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { initialReportState } from 'components/organisms/modals/ModalReport/ModalReport';
import { ModalEnum } from 'core/enums/modal.enums';
import { useAccess } from 'core/hooks/useAccess';
import { useModal } from 'core/hooks/useModal';
import { IReportJson, reports } from './report.constants';

const normalized = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');

/** Shared catalog: page and shortcut retain identical permissions and report filters. */
export function ReportAccordion() {
  const instanceId = useId();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | false>(false);
  const { onStackOpenModal } = useModal();
  const { isValidRoles, isValidPermissions } = useAccess();
  const query = normalized(search.trim());
  const groups = reports
    .filter(
      (group) =>
        isValidRoles(group.roles) && isValidPermissions(group.permissions),
    )
    .map((group) => ({
      ...group,
      reports: group.reports.filter(
        (report) =>
          isValidRoles(report.roles) &&
          isValidPermissions(report.permissions) &&
          (!query ||
            normalized(group.name + ' ' + report.name).includes(query)),
      ),
    }))
    .filter((group) => group.reports.length);
  const onSelectReport = (report: IReportJson['reports'][0]) => {
    onStackOpenModal(ModalEnum.MODAL_REPORT, {
      subtitle: report.name,
      report,
    } as Partial<typeof initialReportState>);
  };
  return (
    <Box>
      <SToolbarBar
        sx={{ width: '100%', mb: 10 }}
        search={
          <TextField
            variant="outlined"
            size="small"
            placeholder="Pesquisar relatórios"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            inputProps={{ 'aria-label': 'Pesquisar relatórios' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
            sx={toolbarSearchFieldSx}
          />
        }
      />
      <Box sx={{ display: 'grid', gap: 6 }}>
        {groups.map((group) => {
          const id =
            instanceId +
            '-report-group-' +
            reports.findIndex((item) => item.name === group.name);
          return (
            <Accordion
              key={group.name}
              disableGutters
              elevation={0}
              expanded={
                !!query || expanded === group.name || groups.length <= 2
              }
              onChange={(_, open) => setExpanded(open ? group.name : false)}
              sx={{
                bgcolor: 'transparent',
                backgroundImage: 'none',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '20px !important',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                id={id}
                aria-controls={id + '-content'}
                sx={{ px: 8, minHeight: 56 }}
              >
                <Typography color="text.primary" fontWeight={400}>
                  {group.name}
                </Typography>
              </AccordionSummary>
              <AccordionDetails
                id={id + '-content'}
                sx={{ px: 8, pb: 8, display: 'grid', gap: 4 }}
              >
                {group.reports.map((report) => (
                  <SActionButton
                    key={report.type}
                    appearance="glass"
                    startIcon={<DescriptionOutlinedIcon />}
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => onSelectReport(report)}
                    sx={{
                      minHeight: 48,
                      width: '100%',
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      whiteSpace: 'normal',
                      '& .MuiButton-endIcon': { ml: 'auto', pl: 4 },
                    }}
                  >
                    {report.name}
                  </SActionButton>
                ))}
              </AccordionDetails>
            </Accordion>
          );
        })}
        {!groups.length && (
          <Typography role="status" color="text.secondary" sx={{ py: 8 }}>
            Nenhum relatório disponível para esta pesquisa e suas permissões.
          </Typography>
        )}
      </Box>
    </Box>
  );
}
