import { IGhoState } from 'store/reducers/hierarchy/ghoSlice';

import { IGho } from 'core/interfaces/api/IGho';

import { ViewsDataEnum } from '../../utils/view-data-type.constant';

export interface SideSelectViewContentProps {
  toolbarCommands?: boolean;
  ghoQuery: IGho[];
  viewDataType: ViewsDataEnum;
  inputRef: React.RefObject<HTMLInputElement | null>;
  handleAddGHO?: () => Promise<void>;
  handleEditGHO: (data: IGho) => void;
  handleSelectGHO: (
    gho: IGho | null,
    hierarchies: string[],
  ) =>
    | {
        payload: Partial<IGhoState>;
        type: string;
      }
    | undefined;
}
