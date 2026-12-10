import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Tooltip } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SText from 'components/atoms/SText';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import { useMutDeleteManyRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutDeleteManyRiskData';

export function RemoveRiskOriginButton({
  riskData,
  riskName,
  riskGroupId,
}: {
  riskData: IRiskData;
  riskName: string;
  riskGroupId?: string;
}) {
  const { preventDelete } = usePreventAction();
  const remove = useMutDeleteManyRiskData();
  const groupId = riskData.riskFactorGroupDataId || riskGroupId;
  return (
    <Tooltip title="Remover vínculo desta origem" arrow>
      <span
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <SActionButton
          appearance="command"
          aria-label={`Remover vínculo da origem ${riskData.origin || ''} do risco ${riskName}`}
          disabled={!groupId || !riskData.id || remove.isLoading}
          loading={remove.isLoading}
          sx={{ minWidth: 32, p: 2, color: 'error.main' }}
          onClick={() => {
            if (!groupId || !riskData.id || remove.isLoading) return;
            preventDelete(
              async () => {
                await remove.mutateAsync({
                  ids: [riskData.id],
                  riskFactorGroupDataId: groupId,
                  companyId: riskData.companyId,
                  ...(riskData.workspaceId
                    ? { workspaceId: riskData.workspaceId }
                    : {}),
                });
              },
              <SText fontSize={14}>
                Remover o vínculo do risco <b>{riskName}</b> com a origem{' '}
                <b>{riskData.origin}</b>? O cadastro da origem será mantido.
                Esta ação não pode ser desfeita.
              </SText>,
              {
                title: 'Remover vínculo da origem?',
                confirmText: 'Remover vínculo',
                confirmCancel: 'Cancelar',
              },
            );
          }}
        >
          <DeleteOutlineIcon fontSize="small" />
        </SActionButton>
      </span>
    </Tooltip>
  );
}
