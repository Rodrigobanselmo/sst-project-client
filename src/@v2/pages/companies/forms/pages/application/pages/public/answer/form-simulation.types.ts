import type { FormApplicationReadPublicModel } from '@v2/models/form/models/form-application/form-application-read-public.model';
import type { HierarchyTypeEnum } from '@v2/models/security/enums/hierarchy-type.enum';

export type FormSimulationExperience = {
  data: FormApplicationReadPublicModel;
  options: {
    hierarchies: {
      id: string;
      name: string;
      type: HierarchyTypeEnum;
      parentId: string;
    }[];
  };
  onComplete: (activeSeconds: number) => void;
};
