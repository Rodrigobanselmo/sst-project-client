import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import { SSearchActionBar } from 'components/atoms/SSearchActionBar';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import StarOutlineIcon from '@mui/icons-material/StarOutline';
import { editorCommandSearchSx } from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { SText } from '@v2/components/atoms/SText/SText';
import { useFetchBrowseCharacterizationAiProfilesAdmin } from '@v2/services/security/characterization/characterization-ai-profile/hooks/useFetchBrowseCharacterizationAiProfilesAdmin';
import { useMutateCharacterizationAiProfile } from '@v2/services/security/characterization/characterization-ai-profile/hooks/useMutateCharacterizationAiProfile';
import type { CharacterizationAiProfileDto } from '@v2/services/security/characterization/characterization-ai-profile/service/characterization-ai-profile.types';
import {
  Alert,
  Box,
  Chip,
  InputAdornment,
  MenuItem,
  Menu,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
} from '@mui/material';
import { CompanyFlowStickySubheader } from 'components/organisms/main/CompanyFlow/CompanyFlowStickySubheader';
import { CharacterizationSummarySection } from 'components/organisms/main/CompanyFlow/CharacterizationSummarySection';
import { STabs } from 'components/molecules/STabs';
import {
  COMPANY_SST_PATHNAME,
  COMPANY_SST_STAGE,
  getAssistenteGseHref,
  getCharacterizationAiProfilesHref,
  getCharacterizationAiProfilesNavStep,
  getCharacterizationSubareaNavItems,
  getChemicalProductsHref,
} from 'core/constants/characterization-navigation.constants';
import { characterizationMap } from 'core/constants/maps/characterization.map';
import { useAccess } from 'core/hooks/useAccess';
import { useRouter } from 'next/router';
import { useMemo, useState } from 'react';

import { CharacterizationAiProfileAssistedDialog } from './CharacterizationAiProfileAssistedDialog';
import { CharacterizationAiProfileFormDialog } from './CharacterizationAiProfileFormDialog';
import { CharacterizationAiProfileTypeDefaultsDialog } from './CharacterizationAiProfileTypeDefaultsDialog';

function readErrorMessage(err: unknown): string {
  const message = (err as { response?: { data?: { message?: unknown } } })
    ?.response?.data?.message;
  if (Array.isArray(message)) return message.join(' ');
  if (typeof message === 'string') return message;
  return 'Ocorreu um erro inesperado.';
}

function formatTypes(
  types: CharacterizationAiProfileDto['recommendedCharacterizationTypes'],
) {
  if (!types?.length) return '—';
  return types.map((t) => characterizationMap[t]?.name ?? t).join(', ');
}

export function CharacterizationAiProfilesPageContent({
  companyId,
}: {
  companyId: string;
}) {
  const router = useRouter();
  const { isMaster } = useAccess();

  const canManage = isMaster;

  const [search, setSearch] = useState('');
  const [statusAnchor, setStatusAnchor] = useState<HTMLElement | null>(null);
  const [isActiveFilter, setIsActiveFilter] = useState<
    'all' | 'true' | 'false'
  >('all');

  const { data, isLoading, isError, error, refetch, isFetching } =
    useFetchBrowseCharacterizationAiProfilesAdmin(
      {
        companyId,
        search: search || undefined,
        isActive: isActiveFilter,
        page: 1,
        limit: 100,
      },
      canManage,
    );

  const { duplicate, setStatus, setDefault } =
    useMutateCharacterizationAiProfile();

  const [formOpen, setFormOpen] = useState(false);
  const [assistedOpen, setAssistedOpen] = useState(false);
  const [typeDefaultsOpen, setTypeDefaultsOpen] = useState(false);
  const [editingProfile, setEditingProfile] =
    useState<CharacterizationAiProfileDto | null>(null);

  const navItems = getCharacterizationSubareaNavItems({
    showAiProfiles: isMaster,
  });
  const aiProfilesNavStep = getCharacterizationAiProfilesNavStep();
  const profiles = data?.data ?? [];
  const activeProfiles = useMemo(
    () => profiles.filter((p) => p.isActive),
    [profiles],
  );

  const handleEdit = (profile: CharacterizationAiProfileDto) => {
    setEditingProfile(profile);
    setFormOpen(true);
  };

  const handleDuplicate = async (profile: CharacterizationAiProfileDto) => {
    const name = window.prompt(
      'Nome do especialista duplicado:',
      `${profile.name} (cópia)`,
    );
    if (name === null) return;
    try {
      await duplicate.mutateAsync({
        companyId,
        profileId: profile.id,
        name: name.trim() || undefined,
      });
    } catch (err) {
      window.alert(readErrorMessage(err));
    }
  };

  const handleToggleStatus = async (profile: CharacterizationAiProfileDto) => {
    try {
      await setStatus.mutateAsync({
        companyId,
        profileId: profile.id,
        isActive: !profile.isActive,
      });
    } catch (err) {
      window.alert(readErrorMessage(err));
    }
  };

  const handleSetDefault = async (profile: CharacterizationAiProfileDto) => {
    try {
      await setDefault.mutateAsync({
        companyId,
        profileId: profile.isCompanyDefault ? null : profile.id,
      });
    } catch (err) {
      window.alert(readErrorMessage(err));
    }
  };

  const handleNavChange = (_: unknown, step: number) => {
    const item = navItems[step];
    if (!item) return;
    const tabWorkspaceId = router.query.tabWorkspaceId as string | undefined;

    if (
      item.kind === 'external' &&
      item.id === 'characterization-ai-profiles'
    ) {
      return;
    }
    if (item.kind === 'external' && item.id === 'chemical-products') {
      void router.push(getChemicalProductsHref({ companyId, tabWorkspaceId }));
      return;
    }
    if (item.kind === 'external' && item.id === 'assistente-gse') {
      void router.push(getAssistenteGseHref({ companyId, tabWorkspaceId }));
      return;
    }
    if (item.kind === 'tab') {
      void router.push({
        pathname: COMPANY_SST_PATHNAME,
        query: {
          companyId,
          stage: COMPANY_SST_STAGE,
          active: String(item.tab),
          ...(tabWorkspaceId ? { tabWorkspaceId } : {}),
        },
      });
    }
  };

  if (!canManage) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="warning">
          Acesso restrito a usuários MASTER. Somente administradores do sistema
          podem gerenciar especialistas de IA da Caracterização.
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        '& .MuiOutlinedInput-root': { borderRadius: '999px' },
        '& .MuiAlert-root': { borderRadius: '28px', px: 8, py: 5 },
      }}
    >
      <CharacterizationSummarySection />

      <SSearchActionBar
        sx={{ mt: 10, mb: 8 }}
        search={
          <TextField
            placeholder="Pesquisar especialistas..."
            inputProps={{ 'aria-label': 'Pesquisar especialistas de IA' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              ...editorCommandSearchSx,
              '&&': { width: { xs: '100%', sm: 280 } },
            }}
          />
        }
      >
        <SActionButton
          appearance="command"
          startIcon={<FilterAltOutlinedIcon />}
          aria-haspopup="menu"
          aria-expanded={Boolean(statusAnchor)}
          title={`Status: ${isActiveFilter === 'all' ? 'Todos' : isActiveFilter === 'true' ? 'Ativos' : 'Inativos'}`}
          onClick={(event) => setStatusAnchor(event.currentTarget)}
        >
          Status
        </SActionButton>
        <SActionButton
          appearance="command"
          startIcon={<TuneOutlinedIcon />}
          onClick={() => setTypeDefaultsOpen(true)}
          disabled={!activeProfiles.length}
        >
          Defaults por tipo
        </SActionButton>
        <SActionButton
          appearance="command"
          startIcon={<AutoAwesomeOutlinedIcon />}
          onClick={() => {
            setEditingProfile(null);
            setAssistedOpen(true);
          }}
        >
          Criar com assistência
        </SActionButton>
        <SActionButton
          appearance="brand-icon"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingProfile(null);
            setFormOpen(true);
          }}
        >
          Novo especialista
        </SActionButton>
      </SSearchActionBar>
      <Menu
        anchorEl={statusAnchor}
        open={Boolean(statusAnchor)}
        onClose={() => setStatusAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              backgroundImage: 'none',
            },
          },
        }}
      >
        {(
          [
            ['all', 'Todos'],
            ['true', 'Ativos'],
            ['false', 'Inativos'],
          ] as const
        ).map(([value, label]) => (
          <MenuItem
            key={value}
            selected={isActiveFilter === value}
            sx={{ color: 'text.primary', fontSize: 13 }}
            onClick={() => {
              setIsActiveFilter(value);
              setStatusAnchor(null);
            }}
          >
            {label}
          </MenuItem>
        ))}
      </Menu>

      {isLoading || isFetching ? (
        <SFlex gap={1} direction="column">
          <SSkeleton height={48} />
          <SSkeleton height={48} />
          <SSkeleton height={48} />
        </SFlex>
      ) : null}

      {isError ? (
        <Alert
          severity="error"
          action={
            <SActionButton size="small" onClick={() => void refetch()}>
              Tentar novamente
            </SActionButton>
          }
        >
          {readErrorMessage(error)}
        </Alert>
      ) : null}

      {!isLoading && !isError && profiles.length === 0 ? (
        <Box
          sx={{
            py: 8,
            color: 'text.secondary',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          Nenhum especialista encontrado. Crie um especialista manualmente ou
          use a assistência para gerar um rascunho.
        </Box>
      ) : null}

      {!isLoading && !isError && profiles.length > 0 ? (
        <Box
          sx={{
            overflowX: 'auto',
          }}
        >
          <Table
            size="small"
            sx={{
              borderCollapse: 'collapse',
              bgcolor: 'transparent',
              '& thead th': {
                color: 'text.primary',
                fontWeight: 600,
                borderBottom: '2px solid',
                borderColor: 'text.primary',
              },
              '& tbody td': {
                borderBottom: '1px solid',
                borderColor: 'divider',
                py: 6,
              },
              '& tbody tr:hover': { bgcolor: 'action.hover' },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Especialista</TableCell>
                <TableCell>Categoria</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Versão</TableCell>
                <TableCell>Tipos recomendados</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {profiles.map((profile) => (
                <TableRow key={profile.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <SText fontSize={14} fontWeight={600}>
                        {profile.name}
                      </SText>
                      {profile.isCompanyDefault ? (
                        <Chip
                          label="Padrão empresa"
                          size="small"
                          color="primary"
                        />
                      ) : null}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <SText fontSize={13}>{profile.category || '—'}</SText>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={profile.isActive ? 'Ativo' : 'Inativo'}
                      size="small"
                      color={profile.isActive ? 'success' : 'default'}
                      variant={profile.isActive ? 'filled' : 'outlined'}
                    />
                  </TableCell>
                  <TableCell>v{profile.version}</TableCell>
                  <TableCell>
                    <Tooltip
                      title={formatTypes(
                        profile.recommendedCharacterizationTypes,
                      )}
                    >
                      <SText fontSize={13} lineNumber={2}>
                        {formatTypes(profile.recommendedCharacterizationTypes)}
                      </SText>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={0.5}
                      justifyContent="flex-end"
                    >
                      <SActionButton
                        size="small"
                        appearance="command"
                        startIcon={<EditOutlinedIcon />}
                        onClick={() => handleEdit(profile)}
                      >
                        Editar
                      </SActionButton>
                      <SActionButton
                        size="small"
                        appearance="command"
                        startIcon={<ContentCopyOutlinedIcon />}
                        onClick={() => void handleDuplicate(profile)}
                        disabled={duplicate.isPending}
                      >
                        Duplicar
                      </SActionButton>
                      <SActionButton
                        size="small"
                        appearance="command"
                        startIcon={<PowerSettingsNewIcon />}
                        onClick={() => void handleToggleStatus(profile)}
                        disabled={setStatus.isPending}
                      >
                        {profile.isActive ? 'Inativar' : 'Ativar'}
                      </SActionButton>
                      <SActionButton
                        size="small"
                        appearance="command"
                        startIcon={<StarOutlineIcon />}
                        onClick={() => void handleSetDefault(profile)}
                        disabled={setDefault.isPending || !profile.isActive}
                      >
                        {profile.isCompanyDefault
                          ? 'Remover padrão'
                          : 'Definir padrão'}
                      </SActionButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : null}

      <CharacterizationAiProfileFormDialog
        open={formOpen}
        companyId={companyId}
        profile={editingProfile}
        onClose={() => {
          setFormOpen(false);
          setEditingProfile(null);
        }}
      />

      <CharacterizationAiProfileAssistedDialog
        open={assistedOpen}
        companyId={companyId}
        activeProfiles={activeProfiles}
        onClose={() => setAssistedOpen(false)}
      />

      <CharacterizationAiProfileTypeDefaultsDialog
        open={typeDefaultsOpen}
        companyId={companyId}
        profiles={profiles}
        onClose={() => setTypeDefaultsOpen(false)}
      />
    </Box>
  );
}
