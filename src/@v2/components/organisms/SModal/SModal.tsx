import { Modal } from '@mui/material';
import { ModalKeyEnum, useModal, useModalState } from '@v2/hooks/useModal';

export const SModal = () => {
  const { closeModal } = useModal();
  const modals = useModalState((state) => state.modals);

  if (modals.length === 0) return null;

  return (
    <>
      {modals.map((modal) => {
        const { key, content } = modal;
        return (
          <Modal
            key={modal.key}
            open={true}
            onClose={() => closeModal(key)}
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              ...((key === ModalKeyEnum.EMPLOYEE_EDIT ||
                key === ModalKeyEnum.FORM_APPLICATION_DELETE_CONFIRM) && {
                '& > div:not(.MuiBackdrop-root)': {
                  borderRadius: '24px',
                  '&:focus': { outline: 'none' },
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: 2,
                  },
                },
              }),
            }}
          >
            <div>{content}</div>
          </Modal>
        );
      })}
    </>
  );
};
