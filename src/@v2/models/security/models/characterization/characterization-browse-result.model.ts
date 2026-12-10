import { dateUtils } from '@v2/utils/date-utils';
import { CharacterizationTypeEnum } from '../../enums/characterization-type.enum';
import { HierarchyTypeEnum } from '../../enums/hierarchy-type.enum';
import { CharacterizationStatusEnum } from '../../enums/characterization-status.enum';

export type ICharacterizationBrowseResultModel = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  type: CharacterizationTypeEnum;
  doneAt?: Date;
  order?: number;
  status: CharacterizationStatusEnum;
  profiles: { id: string; name: string }[];
  hierarchies: { id: string; name: string; type: HierarchyTypeEnum }[];
  risks: { id: string; name: string }[];
  photos: { id: string; url: string }[];
  stage?: { name: string; color?: string };
  hasDescription?: boolean;
  hasProcesses?: boolean;
  hasConsiderations?: boolean;
  hasInventorySummary?: boolean;
  descriptionPreview?: string;
  processesPreview?: string;
  considerationsPreview?: string;
  inventorySummaryPreview?: string;
  temperature?: string;
  moisturePercentage?: string;
  noiseValue?: string;
  luminosity?: string;
  stageSource?: 'MANUAL' | 'AUTOMATIC';
  automaticStage?: {
    key: string;
    label: string;
    tone: 'gray' | 'blue' | 'yellow' | 'red' | 'orange' | 'green';
  };
  essentialPendencies?: Array<'TECHNICAL_CONTENT' | 'OCCUPATIONAL_COVERAGE'>;
  risksWithoutEffectiveOffices?: boolean;
  developmentWaiverCaveat?: boolean;
  waivedPendencyLabels?: string[];
  waivedTargets?: string[];
  activeDevelopmentWaiverCount?: number;
  openPendencyCount?: number;
};

export class CharacterizationBrowseResultModel {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  type: CharacterizationTypeEnum;
  doneAt?: Date;
  order: string;
  status: CharacterizationStatusEnum;
  profiles: { id: string; name: string }[];
  hierarchies: { id: string; name: string; type: HierarchyTypeEnum }[];
  risks: { id: string; name: string }[];
  photos: { id: string; url: string }[];
  stage?: { name: string; color?: string };
  hasDescription: boolean;
  hasProcesses: boolean;
  hasConsiderations: boolean;
  hasInventorySummary: boolean;
  descriptionPreview?: string;
  processesPreview?: string;
  considerationsPreview?: string;
  inventorySummaryPreview?: string;
  temperature?: string;
  moisturePercentage?: string;
  noiseValue?: string;
  luminosity?: string;
  stageSource: 'MANUAL' | 'AUTOMATIC';
  automaticStage?: {
    key: string;
    label: string;
    tone: 'gray' | 'blue' | 'yellow' | 'red' | 'orange' | 'green';
  };
  essentialPendencies: Array<'TECHNICAL_CONTENT' | 'OCCUPATIONAL_COVERAGE'>;
  risksWithoutEffectiveOffices: boolean;
  developmentWaiverCaveat: boolean;
  waivedPendencyLabels: string[];
  waivedTargets: string[];
  activeDevelopmentWaiverCount: number;
  openPendencyCount: number;

  constructor(params: ICharacterizationBrowseResultModel) {
    this.id = params.id;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.name = params.name;
    this.type = params.type;
    this.doneAt = params.doneAt;
    this.order = String(params.order || '-');
    this.status = params.status;

    this.profiles = params.profiles ?? [];
    this.hierarchies = params.hierarchies ?? [];
    this.risks = params.risks ?? [];
    this.photos = params.photos ?? [];
    this.stage = params.stage;
    this.hasDescription = !!params.hasDescription;
    this.hasProcesses = !!params.hasProcesses;
    this.hasConsiderations = !!params.hasConsiderations;
    this.hasInventorySummary = !!params.hasInventorySummary;
    this.descriptionPreview = params.descriptionPreview || undefined;
    this.processesPreview = params.processesPreview || undefined;
    this.considerationsPreview = params.considerationsPreview || undefined;
    this.inventorySummaryPreview = params.inventorySummaryPreview || undefined;
    this.temperature = params.temperature?.trim() || undefined;
    this.moisturePercentage = params.moisturePercentage?.trim() || undefined;
    this.noiseValue = params.noiseValue?.trim() || undefined;
    this.luminosity = params.luminosity?.trim() || undefined;
    this.stageSource = params.stageSource ?? (params.stage ? 'MANUAL' : 'AUTOMATIC');
    this.automaticStage = params.automaticStage;
    this.essentialPendencies = params.essentialPendencies ?? [];
    this.risksWithoutEffectiveOffices = !!params.risksWithoutEffectiveOffices;
    this.developmentWaiverCaveat = !!params.developmentWaiverCaveat;
    this.waivedPendencyLabels = params.waivedPendencyLabels ?? [];
    this.waivedTargets = params.waivedTargets ?? [];
    this.activeDevelopmentWaiverCount = params.activeDevelopmentWaiverCount ?? 0;
    this.openPendencyCount = params.openPendencyCount ?? 0;
  }

  get formatedCreatedAt() {
    return {
      date: dateUtils(this.createdAt).format('DD/MM/YYYY'),
      fullTime: dateUtils(this.createdAt).format('DD/MM/YYYY HH:MM'),
    };
  }

  get formatedUpdatedAt() {
    return {
      date: dateUtils(this.updatedAt).format('DD/MM/YYYY'),
      fullTime: dateUtils(this.updatedAt).format('DD/MM/YYYY HH:MM'),
    };
  }

  get formatedDoneAt() {
    return this.doneAt ? dateUtils(this.doneAt).format('DD/MM/YYYY HH:MM') : '';
  }

  get isInactive() {
    return this.status === CharacterizationStatusEnum.INACTIVE;
  }

  /** Fonte para Resumo IA: Descrição ∨ Processos ∨ Considerações. */
  get canGenerateInventorySummary() {
    return (
      this.hasDescription || this.hasProcesses || this.hasConsiderations
    );
  }
}
