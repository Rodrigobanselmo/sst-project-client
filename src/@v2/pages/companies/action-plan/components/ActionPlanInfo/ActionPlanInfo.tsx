import { Box, ButtonBase, Collapse, Typography } from '@mui/material';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { useId, useState } from 'react';
import { SIconEdit } from '@v2/assets/icons/SIconEdit/SIconEdit';
import { SIconButton } from '@v2/components/atoms/SIconButton/SIconButton';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { useFetchReadActionPlanInfo } from '@v2/services/security/action-plan/action-plan-info/read-action-plan-info/hooks/useFetchReadActionPlanInfo';
import { useActionPlanInfoActions } from '../../hooks/useActionPlanInfoActions';

const Detail = ({ label, text }: { label: string; text: string }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography
      component="div"
      sx={{ color: 'text.secondary', fontSize: 13, mb: 3 }}
    >
      {label}
    </Typography>
    <Typography
      component="div"
      sx={{
        color: 'text.primary',
        fontSize: 15,
        fontWeight: 500,
        overflowWrap: 'anywhere',
      }}
    >
      {text}
    </Typography>
  </Box>
);

export const ActionPlanInfo = ({
  mb,
  companyId,
  workspaceId,
}: {
  mb: number[];
  companyId: string;
  workspaceId: string;
}) => {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const { data, isLoading } = useFetchReadActionPlanInfo({
    companyId,
    workspaceId: workspaceId,
  });

  const { onAddActionPlanInfo } = useActionPlanInfoActions({
    companyId,
    workspaceId,
  });

  if (isLoading) {
    return <SSkeleton height={92} sx={{ mb, borderRadius: '999px' }} />;
  }

  if (!data || !workspaceId) {
    return null;
  }

  return (
    <SPaper
      mb={mb}
      shadow={false}
      sx={{
        backgroundColor: 'transparent',
        borderRadius: expanded ? '24px' : { xs: '32px', sm: '999px' },
        transition: 'border-radius 180ms ease',
        '&:hover, &:focus-within': { borderColor: 'primary.main' },
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          pr: { xs: 6, sm: 10 },
        }}
      >
        <ButtonBase
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={detailsId}
          aria-label={
            expanded
              ? 'Recolher informações do plano de ação'
              : 'Expandir informações do plano de ação'
          }
          sx={{
            flex: 1,
            minWidth: 0,
            textAlign: 'left',
            borderRadius: 'inherit',
            p: { xs: 8, sm: 10 },
            display: 'grid',
            gridTemplateColumns: {
              xs: '24px minmax(0, 1fr)',
              sm: '24px minmax(0, 1fr)',
            },
            gap: 6,
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: -3,
            },
          }}
        >
          <ArrowRightIcon
            sx={{
              color: 'text.secondary',
              transform: expanded ? 'rotate(90deg)' : 'none',
              transition: 'transform 180ms ease',
            }}
          />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(3, minmax(0, 1fr))',
              },
              gap: { xs: 6, sm: 10 },
              alignItems: 'start',
            }}
          >
            <Detail label="Coordenador" text={data.coordinatorName} />
            <Detail
              label="Início da vigência"
              text={data.validityStartFormatted}
            />
            <Detail
              label="Fim do plano de ação"
              text={data.validityEndFormatted}
            />
          </Box>
        </ButtonBase>
        <SIconButton
          onClick={onAddActionPlanInfo}
          tooltip="Editar configurações do plano de ação"
          iconButtonProps={{
            'aria-label': 'Editar configurações do plano de ação',
            sx: {
              color: 'text.secondary',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '50%',
              '&:hover': { borderColor: 'primary.main', color: 'text.primary' },
              '&.Mui-focusVisible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 2,
              },
            },
          }}
        >
          <SIconEdit fontSize={22} />
        </SIconButton>
      </Box>
      <Collapse in={expanded} id={detailsId}>
        <Box
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            p: { xs: 8, sm: 12 },
          }}
        >
          <Typography
            component="h2"
            sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary', mb: 8 }}
          >
            Prazos por nível de risco
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(4, minmax(0, 1fr))',
              },
              gap: 8,
            }}
          >
            <Detail
              label="Risco muito alto"
              text={`${data.periods.monthsLevel_5} meses`}
            />
            <Detail
              label="Risco alto"
              text={`${data.periods.monthsLevel_4} meses`}
            />
            <Detail
              label="Risco médio"
              text={`${data.periods.monthsLevel_3} meses`}
            />
            <Detail
              label="Risco baixo"
              text={`${data.periods.monthsLevel_2} meses`}
            />
          </Box>
        </Box>
      </Collapse>
    </SPaper>
  );
};
