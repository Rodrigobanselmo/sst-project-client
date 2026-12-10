import { Box, BoxProps } from '@mui/material';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { EmployeesTable } from 'components/organisms/tables/EmployeesTable/EmployeesTable';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';

export interface IEmployeeStage extends Partial<BoxProps> {}

export const EmployeeStage = ({ ...props }: IEmployeeStage) => {
  const { data: company, isLoading } = useQueryCompany();
  const { onStackOpenModal } = useModal();

  return (
    <Box {...props}>
      <EmployeesTable
        hideModal
        stickyHeader
        toolbarActions={
          <SActionButton
            appearance="command"
            startIcon={<ScheduleIcon />}
            disabled={isLoading || !company.id}
            onClick={() =>
              onStackOpenModal(ModalEnum.COMPANY_EDIT, {
                ...company,
                initialNavigation: { tab: 6 },
              })
            }
          >
            Turnos da empresa
          </SActionButton>
        }
      />
    </Box>
  );
};
