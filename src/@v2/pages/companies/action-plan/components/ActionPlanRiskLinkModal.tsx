import { useEffect, useRef, useState } from 'react';
import { useStore } from 'react-redux';
import { useRouter } from 'next/router';
import { useQueryClient } from '@tanstack/react-query';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
import { RiskToolV2 } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/RiskTool';
import { RiskLinkageAiProvider } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/RiskLinkageAiProvider';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/view-data-type.constant';
import { RiskToolV2SupportModals } from 'components/organisms/modals/ModalRiskToolV2';
import { getCharacterizationEntityRisksHref } from 'core/constants/characterization-navigation.constants';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { IGho } from 'core/interfaces/api/IGho';
import { useQueryAllRisk } from 'core/services/hooks/queries/useQueryRiskAll';
import { setGhoState } from 'store/reducers/hierarchy/ghoSlice';
import { setRiskAddState } from 'store/reducers/hierarchy/riskAddSlice';
import { AppState } from 'store';

export const ActionPlanRiskLinkModal = ({
  companyId,
  row,
  onClose,
}: {
  companyId: string;
  row: ActionPlanBrowseResultModel;
  onClose: () => void;
}) => {
  const dispatch = useAppDispatch();
  const { data: riskCatalog = [], isError: catalogError } = useQueryAllRisk();
  const riskFactor = riskCatalog.find((risk) => risk.id === row.risk.id);
  const store = useStore<AppState>();
  const previous = useRef({
    gho: store.getState().gho,
    riskAdd: store.getState().riskAdd,
  });
  const initialized = useRef(false);
  const router = useRouter();
  const [navigationAnchor, setNavigationAnchor] = useState<HTMLElement | null>(
    null,
  );
  const queryClient = useQueryClient();
  const { preventDiscardIf } = usePreventAction();
  const isEdited = useAppSelector((state) => state.riskAdd.isEdited);
  const isSaving = useAppSelector((state) => state.riskAdd.isSaving);
  const hierarchy = [
    'DIRECTORY',
    'MANAGEMENT',
    'SECTOR',
    'SUB_SECTOR',
    'OFFICE',
    'SUB_OFFICE',
  ].includes(row.origin.type);
  const viewData = hierarchy
    ? ViewsDataEnum.HIERARCHY
    : row.origin.type === 'HOMOGENEOUS_GROUP'
      ? ViewsDataEnum.GSE
      : row.origin.type === 'GENERAL'
        ? ViewsDataEnum.ENVIRONMENT
        : ViewsDataEnum.CHARACTERIZATION;

  const ready = useAppSelector(
    (state) =>
      state.gho.selected?.id === row.origin.id &&
      String(state.riskAdd.viewData) === viewData &&
      state.riskAdd.risk?.id === row.risk.id,
  );

  useEffect(() => {
    if (!riskFactor || initialized.current) return;
    initialized.current = true;
    const selected = {
      id: row.origin.id,
      name: row.origin.name,
      description: row.origin.name,
      childrenIds: [],
    } as unknown as IGho;
    dispatch(
      setGhoState({
        selected,
        data: selected,
        hierarchies: hierarchy ? [row.origin.id] : [],
        search: '',
        searchRisk: '',
        searchSelect: '',
      }),
    );
    dispatch(
      setRiskAddState({
        risk: riskFactor,
        risks: [riskFactor],
        viewData: viewData as never,
        isEdited: false,
      }),
    );
  }, [dispatch, hierarchy, row, viewData, riskFactor]);

  useEffect(() => {
    const snapshot = previous.current;
    return () => {
      initialized.current = false;
      dispatch(setGhoState(snapshot.gho));
      dispatch(setRiskAddState(snapshot.riskAdd));
      void queryClient.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN, companyId],
      });
    };
  }, [companyId, dispatch, queryClient]);

  const close = () => {
    if (!isSaving && !preventDiscardIf(isEdited, onClose)) onClose();
  };
  const characterizationQuery = new URLSearchParams({
    viewData,
    ghoId: row.origin.id,
    riskDataId: row.uuid.riskDataId,
    riskGroupId: row.riskGroupId || '',
  });
  const characterizationHref = `${getCharacterizationEntityRisksHref({ companyId, tabWorkspaceId: row.uuid.workspaceId })}&${characterizationQuery}`;
  const openCharacterization = () => {
    setNavigationAnchor(null);
    const navigate = () => {
      onClose();
      void router.push(characterizationHref);
    };
    if (!isSaving && !preventDiscardIf(isEdited, navigate)) navigate();
  };

  return (
    <>
      <Dialog
        open
        onClose={close}
        maxWidth={false}
        aria-labelledby="action-plan-risk-link-title"
        PaperProps={{
          sx: {
            width: { xs: 'calc(100vw - 16px)', md: 'calc(100vw - 48px)' },
            height: 'calc(100dvh - 48px)',
            maxWidth: 'none',
            maxHeight: 'calc(100dvh - 24px)',
            m: '12px',
            borderRadius: '24px',
            border: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        <DialogTitle
          id="action-plan-risk-link-title"
          sx={{
            pr: '64px',
            fontWeight: 700,
            fontSize: { xs: '20px', md: '22px' },
            color: 'text.primary',
            lineHeight: 1.35,
          }}
        >
          Vínculo de risco
          <Typography
            sx={{ fontSize: '14px', mt: '4px', color: 'text.secondary' }}
          >
            {row.originType}: {row.origin.name}
          </Typography>
          <IconButton
            aria-label="Fechar vínculo de risco"
            onClick={close}
            disabled={isSaving}
            sx={{ position: 'absolute', right: '16px', top: '16px' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            p: { xs: '8px', md: '16px' },
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          {ready && row.riskGroupId ? (
            <RiskLinkageAiProvider
              companyId={companyId}
              riskGroupId={row.riskGroupId}
            >
              <RiskToolV2
                riskGroupId={row.riskGroupId}
                riskContextCompanyId={companyId}
                embedded
                lockedViewData={viewData}
                lockedGhoId={row.origin.id}
                lockedGhoName={row.origin.name}
                hideViewSwitcher
                hideGhoPicker
                disableEditGho
                focusedRiskDataId={row.uuid.riskDataId}
              />
            </RiskLinkageAiProvider>
          ) : (
            <Box sx={{ m: 'auto' }}>
              {catalogError ? (
                <Typography>
                  Não foi possível carregar o fator de risco.
                </Typography>
              ) : (
                <CircularProgress />
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            p: '16px',
            gap: '8px',
            borderTop: '1px solid',
            borderColor: 'divider',
            flexWrap: 'wrap',
          }}
        >
          <SActionButton
            appearance="brand-light"
            onClick={(event) => setNavigationAnchor(event.currentTarget)}
            endIcon={<ExpandMoreIcon />}
            aria-haspopup="menu"
            aria-controls={
              navigationAnchor ? 'risk-characterization-navigation' : undefined
            }
            aria-expanded={Boolean(navigationAnchor)}
            disabled={isSaving}
          >
            Abrir na Caracterização
          </SActionButton>
          <Menu
            id="risk-characterization-navigation"
            anchorEl={navigationAnchor}
            open={Boolean(navigationAnchor)}
            onClose={() => setNavigationAnchor(null)}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <MenuItem onClick={openCharacterization} disabled={isSaving}>
              Abrir nesta aba
            </MenuItem>
            <MenuItem
              component="a"
              href={characterizationHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setNavigationAnchor(null)}
              disabled={isSaving}
            >
              Abrir em nova aba
            </MenuItem>
          </Menu>
          <SActionButton onClick={close} disabled={isSaving}>
            Fechar
          </SActionButton>
        </DialogActions>
      </Dialog>
      <RiskToolV2SupportModals />
    </>
  );
};
