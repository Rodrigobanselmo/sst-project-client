import { ModalKeyEnum } from '@v2/hooks/useModal';

export interface SModalWrapperProps {
  onSubmit?: () => void;
  children: React.ReactNode;
  minWidthDesk?: string | number;
  maxWidthDesk?: string | number;
  title: React.ReactNode;
  loading?: boolean;
  modalKey: ModalKeyEnum;
  semiFullScreen?: boolean;
  rounded?: boolean;
  fullBleedHeader?: boolean;
  closeButtonOptions?: {
    text?: string;
    appearance?: 'glass' | 'brand-light' | 'brand-heavy';
    onClick?: () => void;
  };
  dangerButtonOptions?: {
    text?: string;
    onClick: () => void;
  };
  submitButtonOptions?: {
    appearance?: 'glass' | 'brand-light' | 'brand-heavy';
    text?: string;
  };
}
