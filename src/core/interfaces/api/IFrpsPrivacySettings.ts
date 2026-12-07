export type MedicalRegistrationStatus = {
  accountLinked: boolean;
  eligible: boolean;
  issues: string[];
};
export const medicalRegistrationIssueLabels: Record<string, string> = {
  ACCOUNT_NOT_LINKED: 'Nenhum cadastro profissional salvo está vinculado a esta conta.',
  PROFESSIONAL_INACTIVE: 'O cadastro profissional está inativo.',
  NOT_DOCTOR: 'A profissão do cadastro deve ser Médico.',
  CRM_MISSING: 'Adicione um conselho CRM ao cadastro profissional.',
  CRM_INVALID: 'CRM inválido: informe de 1 a 8 dígitos, começando de 1 a 9. Zeros como 00000 não são aceitos.',
  CRM_UF_INVALID: 'Informe uma UF brasileira válida para o CRM.',
};

export type FrpsParticipantGrant = { userId: number; level: 'IDENTITY' | 'ANSWERS' };
export type FrpsRiskAnalysisAiMinParticipants = 1 | 2 | 3;

export type IFrpsPrivacySettings = {
  indicatorsMinParticipants: 3;
  riskAnalysisAiMinParticipants: FrpsRiskAnalysisAiMinParticipants;
  riskAnalysisAiMinParticipantsIsDefault: boolean;
  allowPartialResults: boolean;
  aiGenerationAdditionalLevels?: number[];
  aiGenerationEffectiveAdditionalLevels?: number[];
  aiGenerationInheritedSources?: {companyId: string; name: string; levels: number[]}[];
  canEdit: boolean;
  restrictParticipantIdentity?: boolean;
  participantGrants?: FrpsParticipantGrant[];
  eligibleUsers?: { userId:number; name:string; email:string; medicalRegistrationStatus?: MedicalRegistrationStatus; medicalRegistration?: {councilType:string;councilUF:string;councilId:string}|null }[];
};

export type IUpdateFrpsPrivacySettings = {
  confirmRiskMinimumReduction?: boolean;
  aiGenerationAdditionalLevels?: number[];
  restrictParticipantIdentity?: boolean;
  participantGrants?: FrpsParticipantGrant[];
  confirmIndividualAccess?: boolean;
  allowPartialResults?: boolean;
  riskAnalysisAiMinParticipants?: FrpsRiskAnalysisAiMinParticipants;
};
