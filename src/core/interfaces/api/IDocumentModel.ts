import { DocumentModelClassificationEnum } from 'project/enum/document-model-classification.enum';
import { InlineStyleTypeEnum } from 'project/enum/document-model.enum';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { StatusEnum } from 'project/enum/status.enum';

export enum DocModelPageOrientation {
  PORTRAIT = 'portrait',
  LANDSCAPE = 'landscape',
}

export enum DocModelAlignmentType {
  START = 'start',
  END = 'end',
  CENTER = 'center',
  BOTH = 'both',
  JUSTIFIED = 'both',
  DISTRIBUTE = 'distribute',
  LEFT = 'left',
  RIGHT = 'right',
}

interface IBase {
  documentSemantics?: {
    psychosocial?: 'INCLUDED' | 'EXCLUDED';
    method?: 'COPSOQ_III' | 'OTHER';
    establishment?: 'OWN' | 'THIRD_PARTY' | 'BOTH';
    matrix?: 'STANDARD' | 'CUSTOM';
    program?: 'GRO_PGR' | 'PGR';
    edition?: 'ESSENTIAL' | 'COMPLETE';
    nr18?: true;
    backup?: true;
  };
  removeWithSomeEmptyVars?: string[];
  removeWithAllEmptyVars?: string[];
  removeWithAllValidVars?: string[];
  addWithAllVars?: string[];
}

export interface IInlineStyleRange {
  offset: number;
  length: number;
  style: InlineStyleTypeEnum;
  value?: string;
}

export interface IEntityRange {
  offset: number;
  length: number;
  data?: {
    type: string;
    mutability: string;
    data: {
      url: string;
      targetOption: string;
    };
  };
}

export type IDocumentModelElement = {
  documentSemantics?: IBase['documentSemantics'];
  id: string;
  type: string;
  text: string;
  url?: string | null;
  level?: number;
  width?: number;
  size?: number;
  color?: string;
  align?: DocModelAlignmentType;
  /** Espaçamento entre linhas (ex.: 1 = simples, 1.46 = padrão). */
  lineHeight?: number;
  lineHeightBlock?: number[];
  inlineStyleRangeBlock?: IInlineStyleRange[][];
  entityRangeBlock?: IEntityRange[][];
  /** Only used by SECTION_BREAK. Applies to the following content. */
  orientation?: DocModelPageOrientation;
} & IBase;

export type IDocumentModelSection = {
  id: string;
  type: string;
  label?: string;
  hasChildren?: boolean;
  children?: IDocumentModelElement[];
  footerText?: string;
  text?: string;
  version?: string;
  imgPath?: string;
  properties?: {
    page?: {
      margin?: {
        left?: number;
        right?: number;
        top?: number;
        bottom?: number;
      };
      size?: {
        orientation: DocModelPageOrientation;
      };
    };
  };
} & IBase;

export type IDocumentModelGroup = {
  label?: string;
  data: IDocumentModelSection[];
  children?: Record<string, IDocumentModelElement[]>;
};

export type IDocVariables = Record<
  string,
  {
    label: string;
    value?: string;
    type: string;
  }
>;

export type IDocumentModelData = {
  variables: IDocVariables['string'][];
  sections: IDocumentModelGroup[];
};

export interface IDocumentModelFull {
  document: IDocumentModelData;
  variables: Record<
    string,
    IDocVariables['string'] & {
      active?: boolean;
      isBoolean?: boolean;
    }
  >;
  elements: Record<
    string,
    {
      type: string;
      order: number;
      label: string;
      text: string;
      active?: boolean;
      isParagraph?: boolean;
      isBullet?: boolean;
    }
  >;
  sections: Record<
    string,
    {
      type: string;
      label: string;
      active?: boolean;
      text?: string;
      isSection?: boolean;
      isBreakSection?: boolean;
    }
  >;
}

export interface IDocumentModel {
  id: number;
  name: string;
  description: string;
  companyId: string;
  system: boolean;
  status: StatusEnum;
  classifications?: DocumentModelClassificationEnum[];
  contentMetadata?: {
    requiresPsychosocialApplication: boolean;
    method: 'COPSOQ_III' | 'OTHER' | null;
    evidence: string[];
    structureProfile?: 'GRO_PGR' | 'ESSENTIAL' | null;
    structureEvidence?: string[];
    visitProfile?: 'FIELD_VISIT' | 'SUPPLIED_DATA' | 'CONFLICT' | null;
    establishmentProfile?: 'THIRD_PARTY' | 'BOTH' | null;
    matrixProfile?: 'STANDARD' | null;
    classificationSources?: Partial<
      Record<
        DocumentModelClassificationEnum,
        {
          blockId?: string;
          sectionId?: string;
          blockType: string;
          label: string;
          reason: string;
          excerpt?: string;
          basis: 'CONTENT' | 'BLOCK_CONFIGURATION';
        }[]
      >
    >;
    pendingClassifications?: DocumentModelClassificationEnum[];
    derivedClassifications: DocumentModelClassificationEnum[];
    issues: string[];
  };
  created_at: Date;
  updated_at: Date;
  type: DocumentTypeEnum;
  builderWorkspaceId?: string;
  dataJson?: IDocumentModelData;
  errorParse?: any;
}

export type IDocVariablesAllType = IDocVariables &
  IDocumentModelFull['variables'];
