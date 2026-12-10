import { SSearchSelectMultiple } from '@v2/components/forms/fields/SSearchSelect/SSearchSelectMultiple';
import { ICharacterizationFilterProps } from '@v2/components/organisms/STable/implementation/SCharacterizationTable/SCharacterizationTable.types';
import { Typography } from '@mui/material';

interface CharacterizationTableFilterStageProps {
  onFilterData: (props: ICharacterizationFilterProps) => void;
  stages: {
    id: number;
    name: string;
    color?: string;
  }[];
  selectedStages: {
    id: number;
    name: string;
    color?: string;
  }[];
}

export const CharacterizationTableFilterStage = ({
  selectedStages,
  stages,
  onFilterData,
}: CharacterizationTableFilterStageProps) => {
  return (
    <>
      <SSearchSelectMultiple
        label="Etapa"
        value={selectedStages}
        getOptionLabel={(option) => option?.name}
        getOptionValue={(option) => option?.id}
        onChange={(option) =>
          onFilterData({ stageIds: option.map((o) => o.id) })
        }
        onInputChange={(value) => console.log(value)}
        placeholder="selecione uma ou mais etapas"
        options={stages}
      />
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 4 }}>
        Este filtro usa somente etapas personalizadas. A etapa automática
        aparece na coluna e ainda não pode ser filtrada nem ordenada para toda
        a listagem.
      </Typography>
    </>
  );
};
