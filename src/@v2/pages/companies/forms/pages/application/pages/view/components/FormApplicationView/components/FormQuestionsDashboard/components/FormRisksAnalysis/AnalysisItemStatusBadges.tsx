import { Box, Tooltip } from '@mui/material';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import AssignmentLateOutlinedIcon from '@mui/icons-material/AssignmentLateOutlined';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import LibraryAddOutlinedIcon from '@mui/icons-material/LibraryAddOutlined';
import type { AnalysisItemInventoryEntry } from '@v2/models/form/models/form-questions-answers-analysis/form-questions-answers-analysis-browse.model';

export const AnalysisItemStatusBadges = ({
  itemStatus,
}: {
  itemStatus?: AnalysisItemInventoryEntry;
}) => {
  if (!itemStatus) return null;
  const indicators = [
    {
      title: itemStatus.existsInInventory
        ? 'Incluído no inventário'
        : 'Não incluído no inventário',
      description: itemStatus.existsInInventory
        ? 'Este item já está vinculado ao inventário deste risco neste setor, inclusive quando foi reutilizado um cadastro equivalente.'
        : 'Este item ainda não está vinculado ao inventário deste risco neste setor. Use a ação de aceitar e adicionar para incluí-lo.',
      icon: itemStatus.existsInInventory ? (
        <FactCheckOutlinedIcon />
      ) : (
        <AssignmentLateOutlinedIcon />
      ),
      active: itemStatus.existsInInventory,
    },
    ...(typeof itemStatus.existsInCatalog === 'boolean'
      ? [
          {
            title: itemStatus.existsInCatalog
              ? 'Existe no catálogo'
              : 'Não cadastrado no catálogo',
            description: itemStatus.existsInCatalog
              ? 'Há um cadastro correspondente ou equivalente disponível para reutilização. Isso, por si só, não significa que o item foi incluído neste risco e setor.'
              : 'Não foi identificado um cadastro correspondente no catálogo disponível. A inclusão pode exigir cadastrar o item.',
            icon: itemStatus.existsInCatalog ? (
              <LibraryBooksOutlinedIcon />
            ) : (
              <LibraryAddOutlinedIcon />
            ),
            active: itemStatus.existsInCatalog,
          },
        ]
      : []),
  ];
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
      {indicators.map((indicator) => (
        <Tooltip
          key={indicator.title}
          arrow
          title={
            <Box>
              <Box sx={{ fontWeight: 700, mb: '4px' }}>{indicator.title}</Box>
              <Box>{indicator.description}</Box>
            </Box>
          }
        >
          <Box
            component="span"
            role="img"
            aria-label={indicator.title}
            tabIndex={0}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: 1,
              cursor: 'help',
              color: indicator.active ? 'success.main' : 'text.secondary',
              '& svg': { fontSize: '18px' },
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
              },
            }}
          >
            {indicator.icon}
          </Box>
        </Tooltip>
      ))}
    </Box>
  );
};
