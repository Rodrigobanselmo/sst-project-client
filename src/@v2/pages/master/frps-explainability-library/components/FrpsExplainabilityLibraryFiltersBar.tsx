import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import { SActionButton as Button } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import SearchIcon from '@mui/icons-material/Search';
import {
  Badge,
  Dialog,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  TextField,
} from '@mui/material';
import type { FrpsCatalogAdminFilterOptions } from '@v2/services/forms/frps-explainability-library';
import { useState } from 'react';

import type { FrpsLibraryUrlFilters } from '../frps-explainability-library-filters.util';

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'NEVER_GENERATED', label: 'Nunca gerado' },
  { value: 'DRAFT_AI', label: 'Rascunho' },
  { value: 'VALIDATED', label: 'Validado' },
  { value: 'REJECTED', label: 'Rejeitado' },
] as const;

const CATALOG_TYPE_OPTIONS = [
  { value: '', label: 'Todos os tipos' },
  { value: 'SOURCE', label: 'Fonte' },
  { value: 'ADM', label: 'Administrativa' },
  { value: 'ENG', label: 'Engenharia' },
] as const;

const ORIGIN_OPTIONS = [
  { value: 'ALL', label: 'Todas as origens' },
  { value: 'GLOBAL', label: 'Global' },
  { value: 'LOCAL', label: 'Local' },
] as const;

const TRI_STATE_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'true', label: 'Com' },
  { value: 'false', label: 'Sem' },
] as const;

type Props = {
  filters: FrpsLibraryUrlFilters;
  filterOptions?: FrpsCatalogAdminFilterOptions;
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;
  onSearchCommit: () => void;
  onFiltersChange: (next: FrpsLibraryUrlFilters) => void;
  onGeneralCatalog: () => void;
  onRestoreDefaultScope: () => void;
};

function triStateToFilter(value: string): boolean | null {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
}

function filterToTriState(value: boolean | null): string {
  if (value === true) return 'true';
  if (value === false) return 'false';
  return '';
}

function countActiveFilters(filters: FrpsLibraryUrlFilters): number {
  return (
    Number(Boolean(filters.riskType)) +
    Number(Boolean(filters.riskSubTypeEnum || filters.riskSubTypeId)) +
    Number(Boolean(filters.riskId)) +
    Number(filters.origin !== 'ALL') +
    Number(Boolean(filters.companyId)) +
    Number(Boolean(filters.catalogType)) +
    Number(Boolean(filters.status)) +
    Number(filters.hasExplanation !== null) +
    Number(filters.hasEquivalence !== null)
  );
}

export function FrpsExplainabilityLibraryFiltersBar({
  filters,
  filterOptions,
  searchDraft,
  onSearchDraftChange,
  onSearchCommit,
  onFiltersChange,
  onGeneralCatalog,
  onRestoreDefaultScope,
}: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const subtypes = (filterOptions?.subtypes ?? []).filter((subtype) =>
    filters.riskType ? subtype.riskType === filters.riskType : true,
  );
  const risks = (filterOptions?.risks ?? []).filter((risk) => {
    if (filters.riskType && risk.riskType !== filters.riskType) return false;
    if (
      filters.riskSubTypeId != null &&
      !risk.subTypeIds.includes(filters.riskSubTypeId)
    ) {
      return false;
    }
    if (filters.riskSubTypeEnum) {
      const subtype = filterOptions?.subtypes.find(
        (item) => item.subTypeEnum === filters.riskSubTypeEnum,
      );
      if (subtype && !risk.subTypeIds.includes(subtype.id)) return false;
    }
    return true;
  });
  const companies = filterOptions?.companies ?? [];
  const activeFilterCount = countActiveFilters(filters);

  return (
    <>
      <SToolbarBar
        mb={2}
        search={
          <TextField
            size="small"
            placeholder="Pesquisar itens"
            inputProps={{ 'aria-label': 'Pesquisar itens' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            value={searchDraft}
            onChange={(event) => onSearchDraftChange(event.target.value)}
            onBlur={onSearchCommit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onSearchCommit();
            }}
            sx={toolbarSearchFieldSx}
          />
        }
      >
        <Badge
          color="primary"
          badgeContent={activeFilterCount}
          invisible={activeFilterCount === 0}
        >
          <Button
            appearance="command"
            startIcon={<FilterAltOutlinedIcon />}
            aria-pressed={activeFilterCount > 0}
            aria-label={
              activeFilterCount
                ? `Filtros, ${activeFilterCount} ${
                    activeFilterCount === 1 ? 'ativo' : 'ativos'
                  }`
                : 'Filtros'
            }
            onClick={() => setFiltersOpen(true)}
          >
            {activeFilterCount ? `Filtros (${activeFilterCount})` : 'Filtros'}
          </Button>
        </Badge>
        <Button appearance="glass" onClick={onGeneralCatalog}>
          Catálogo geral
        </Button>
        <Button appearance="command" onClick={onRestoreDefaultScope}>
          Psicossocial
        </Button>
      </SToolbarBar>

      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Filtros</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            size="small"
            label="Categoria"
            value={filters.riskType || ''}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                riskType: event.target.value || null,
                riskSubTypeEnum: null,
                riskSubTypeId: null,
                riskId: null,
                generalCatalog: false,
                page: 1,
              })
            }
            sx={{ mt: 2, mb: 4 }}
          >
            <MenuItem value="">Todas</MenuItem>
            {(filterOptions?.categories ?? []).map((category) => (
              <MenuItem key={category.value} value={category.value}>
                {category.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Subtipo"
            value={filters.riskSubTypeEnum || ''}
            onChange={(event) => {
              const value = event.target.value;
              const match = subtypes.find(
                (item) => (item.subTypeEnum || String(item.id)) === value,
              );
              onFiltersChange({
                ...filters,
                riskSubTypeEnum: value || null,
                riskSubTypeId: match?.id ?? null,
                riskId: null,
                generalCatalog: false,
                page: 1,
              });
            }}
            sx={{ mb: 4 }}
          >
            <MenuItem value="">Todos</MenuItem>
            {subtypes.map((subtype) => (
              <MenuItem
                key={subtype.id}
                value={subtype.subTypeEnum || String(subtype.id)}
              >
                {subtype.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Fator"
            value={filters.riskId || ''}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                riskId: event.target.value || null,
                generalCatalog: false,
                page: 1,
              })
            }
            sx={{ mb: 4 }}
          >
            <MenuItem value="">Todos</MenuItem>
            {risks.map((risk) => (
              <MenuItem key={risk.id} value={risk.id}>
                {risk.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Origem"
            value={filters.origin}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                origin: event.target.value as FrpsLibraryUrlFilters['origin'],
                companyId:
                  event.target.value === 'GLOBAL' ? null : filters.companyId,
                page: 1,
              })
            }
            sx={{ mb: 4 }}
          >
            {ORIGIN_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Empresa"
            value={filters.companyId || ''}
            disabled={filters.origin === 'GLOBAL'}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                companyId: event.target.value || null,
                page: 1,
              })
            }
            sx={{ mb: 4 }}
          >
            <MenuItem value="">Todas</MenuItem>
            {companies.map((company) => (
              <MenuItem key={company.id} value={company.id}>
                {company.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Tipo"
            value={filters.catalogType || ''}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                catalogType: (event.target.value ||
                  null) as FrpsLibraryUrlFilters['catalogType'],
                page: 1,
              })
            }
            sx={{ mb: 4 }}
          >
            {CATALOG_TYPE_OPTIONS.map((option) => (
              <MenuItem key={option.value || 'all'} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Status"
            value={filters.status || ''}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                status: (event.target.value ||
                  null) as FrpsLibraryUrlFilters['status'],
                page: 1,
              })
            }
            sx={{ mb: 4 }}
          >
            {STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value || 'all'} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Explicação"
            value={filterToTriState(filters.hasExplanation)}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                hasExplanation: triStateToFilter(event.target.value),
                page: 1,
              })
            }
            sx={{ mb: 4 }}
          >
            {TRI_STATE_OPTIONS.map((option) => (
              <MenuItem key={option.value || 'all'} value={option.value}>
                {option.value === ''
                  ? 'Com/sem explicação'
                  : `${option.label} explicação`}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="Equivalência"
            value={filterToTriState(filters.hasEquivalence)}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                hasEquivalence: triStateToFilter(event.target.value),
                page: 1,
              })
            }
          >
            {TRI_STATE_OPTIONS.map((option) => (
              <MenuItem key={option.value || 'all'} value={option.value}>
                {option.value === ''
                  ? 'Com/sem equivalência'
                  : `${option.label} equivalência`}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[{ text: 'Fechar', onClick: () => setFiltersOpen(false) }]}
        />
      </Dialog>
    </>
  );
}
