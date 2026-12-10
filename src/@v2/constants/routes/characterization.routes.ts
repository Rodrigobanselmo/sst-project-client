export const CharacterizationRoutes = {
  CHARACTERIZATION: {
    BROWSE: 'v2/companies/:companyId/workspaces/:workspaceId/characterizations',
    DEVELOPMENT_PENDENCIES:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/development-pendencies',
    DEVELOPMENT_WAIVER_REVOKE:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/development-pendencies/waivers/:waiverId/revoke',
    EDIT_MANY:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/many',
    AI_ANALYZE:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-analyze',
    CATALOG_ONLY_AI_IDENTIFICATION_HISTORY:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/catalog-only-ai-identification-history',
    EXISTING_CONTROL_SUGGESTION:
      'v2/companies/:companyId/workspaces/:workspaceId/risk-factor-data/:riskFactorDataId/existing-control-suggestions/:action',
    AI_ANALYZE_TRANSCRIBE:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-analyze/transcribe',
    AI_CHARACTERIZATION_ASSIST:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-characterization-assist',
    AI_CHARACTERIZATION_ASSIST_ARCHITECTURE_PREVIEW:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-characterization-assist/architecture-preview',
    AI_RISK_INVENTORY_SUMMARY:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-risk-inventory-summary',
    AI_CHARACTERIZATION_ASSIST_TRACES:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-characterization-assist/traces',
    AI_CHARACTERIZATION_ASSIST_TRACE_APPLY:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-characterization-assist/traces/:traceId/apply',
    AI_CHARACTERIZATION_ASSIST_TRACE_MARK_SAVED:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-characterization-assist/traces/:traceId/mark-saved',
    AI_TEMPORARY_SOURCE_PARSE_PDF:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/ai-temporary-source/parse-pdf',
    TECHNICAL_RECORDS:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/technical-records',
    TECHNICAL_RECORD:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/technical-records/:recordId',
    TECHNICAL_RECORD_CAPTURE_SNAPSHOT:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/technical-records/capture-snapshot',
    TECHNICAL_RECORD_IMPORT_URL_SUGGESTIONS:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/technical-records/import-url-suggestions',
    TECHNICAL_RECORD_AI_EVIDENCE_SUGGESTIONS:
      'v2/companies/:companyId/workspaces/:workspaceId/characterizations/:characterizationId/technical-records/ai-evidence-suggestions',
  },
  PHOTO_RECOMMENDATION: {
    EDIT_MANY: 'v2/companies/:companyId/photo-recommendations/many',
  },
  STATUS: {
    ADD: 'v2/companies/:companyId/status',
    BROWSE: 'v2/companies/:companyId/status',
    EDIT: 'v2/companies/:companyId/status/:id',
    DELETE: 'v2/companies/:companyId/status/:id',
  },
  AI_PROFILE: {
    BROWSE: 'v2/companies/:companyId/characterization-ai-profiles',
    ADMIN_BROWSE: 'v2/companies/:companyId/characterization-ai-profiles/admin',
    READ: 'v2/companies/:companyId/characterization-ai-profiles/:profileId',
    DUPLICATE:
      'v2/companies/:companyId/characterization-ai-profiles/:profileId/duplicate',
    STATUS:
      'v2/companies/:companyId/characterization-ai-profiles/:profileId/status',
    DEFAULT: 'v2/companies/:companyId/characterization-ai-profiles/default',
    TYPE_DEFAULT:
      'v2/companies/:companyId/characterization-ai-profiles/type-defaults/:type',
    TRANSCRIBE:
      'v2/companies/:companyId/characterization-ai-profiles/transcribe',
    DRAFT: 'v2/companies/:companyId/characterization-ai-profiles/draft',
  },
} as const;
