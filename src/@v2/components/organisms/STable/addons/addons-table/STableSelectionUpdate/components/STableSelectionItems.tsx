import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SIconClose } from '@v2/assets/icons/SIconClose/SIconClose';
import { SButton } from '@v2/components/atoms/SButton/SButton';

export interface STableSelectionItemsProps {
  onClick?: () => void;
  modern?: boolean;
  selectedNumber?: number;
}

export const STableSelectionItems = ({
  onClick,
  selectedNumber,
  modern = false,
}: STableSelectionItemsProps) => {
  if (modern)
    return (
      <SActionButton
        onClick={onClick}
        aria-label="Limpar seleção"
        endIcon={<SIconClose fontSize={16} />}
      >
        {selectedNumber}{' '}
        {selectedNumber === 1 ? 'item selecionado' : 'itens selecionados'}
      </SActionButton>
    );
  return (
    <SButton
      onClick={onClick}
      text={`${selectedNumber} itens selecionados`}
      rightIcon={() => <SIconClose fontSize={16} color="text.main" />}
      color="normal"
    />
  );
};
