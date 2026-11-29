import { transcribeAiAnalyzeHierarchyAudio } from '@v2/services/security/hierarchy/ai-analyze-hierarchy-risk.service';
import React, { useRef, useState } from 'react';
import CheckRounded from '@mui/icons-material/CheckRounded';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  Typography,
} from '@mui/material';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import { AiAnalyzeGuidanceAudioField } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/AiAnalyzeGuidanceAudioField';
import { appendTranscribedGuidance } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/append-transcribed-guidance.util';
import { transcribeAiAnalyzeGseAudio } from '@v2/services/security/homogeneous-group/ai-analyze-gse/service/transcribe-ai-analyze-gse-audio.service';
import { GSE_AI_ANALYZE_NO_WORKSPACE_MESSAGE } from 'components/organisms/modals/ModalAddGHO/gse-ai-analyze.constants';
import type { RiskFactorAiSelectedField } from './risk-factors-ai-scope.util';

const GROUPS: Array<{
  title: string;
  fields: Array<{ field: RiskFactorAiSelectedField; label: string }>;
}> = [
  {
    title: 'Fontes geradoras',
    fields: [{ field: 'generateSource', label: 'Fontes geradoras' }],
  },
  {
    title: 'Medidas de controle existentes',
    fields: [
      { field: 'existingEngineeringMeasures', label: 'EPC / Engenharia' },
      {
        field: 'existingAdministrativeMeasures',
        label: 'Medidas administrativas',
      },
    ],
  },
  {
    title: 'Recomendações',
    fields: [
      { field: 'recommendedEngineeringMeasures', label: 'EPC / Engenharia' },
      {
        field: 'recommendedAdministrativeMeasures',
        label: 'Medidas administrativas',
      },
    ],
  },
  {
    title: 'Probabilidade',
    fields: [{ field: 'probability', label: 'Probabilidade efetiva' }],
  },
];

const ALL_FIELDS = GROUPS.flatMap((group) =>
  group.fields.map(({ field }) => field),
);

type Props = {
  riskName: string;
  target: {
    kind: 'gse' | 'characterization' | 'hierarchy';
    hierarchyType?: string;
    companyId: string;
    workspaceId: string;
    entityId: string;
    missingWorkspace?: boolean;
  };
  onClose: () => void;
  onGenerate: (configuration: {
    selectedFields: RiskFactorAiSelectedField[];
    userGuidance: string;
  }) => void;
};

export function RiskFactorAiConfigurationDialog({
  riskName,
  target,
  onClose,
  onGenerate,
}: Props) {
  const [selectedFields, setSelectedFields] = useState<
    RiskFactorAiSelectedField[]
  >(() => [...ALL_FIELDS]);
  const allSelected = ALL_FIELDS.every((field) =>
    selectedFields.includes(field),
  );
  const [userGuidance, setUserGuidance] = useState('');
  const [audioBusy, setAudioBusy] = useState(false);
  const submitted = useRef(false);
  const blocked =
    !selectedFields.length ||
    audioBusy ||
    target.missingWorkspace ||
    !target.workspaceId;

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="risk-ai-configuration-title"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          m: '12px',
          width: 'calc(100% - 24px)',
          maxHeight: 'calc(100dvh - 24px)',
          bgcolor: 'background.paper',
          color: 'text.main',
          '& .MuiTypography-root, & .MuiFormControlLabel-label': {
            color: 'text.main',
          },
          '& .MuiCheckbox-root': {
            color: 'text.secondary',
            '&.Mui-checked': { color: 'primary.main' },
          },
          '& .MuiOutlinedInput-root': {
            borderRadius: '16px',
            color: 'text.main',
          },
          '& button': { borderRadius: '999px', textTransform: 'none' },
        },
      }}
    >
      <DialogTitle
        id="risk-ai-configuration-title"
        sx={{
          p: { xs: 8, sm: 12 },
          fontWeight: 600,
          fontSize: { xs: 20, sm: 24 },
          color: 'text.main',
        }}
      >
        Analisar fator de risco com IA
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ p: { xs: 8, sm: 12 }, borderColor: 'divider' }}
      >
        <Typography
          variant="body2"
          sx={{ mb: 6, color: 'text.secondary', overflowWrap: 'anywhere' }}
        >
          {riskName}
        </Typography>
        {(target.missingWorkspace || !target.workspaceId) && (
          <Alert severity="info" sx={{ mb: 2 }}>
            {GSE_AI_ANALYZE_NO_WORKSPACE_MESSAGE}
          </Alert>
        )}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 4,
            mb: 6,
          }}
        >
          <Typography variant="subtitle1">
            O que você deseja analisar?
          </Typography>
          <Button
            variant="text"
            size="small"
            sx={{ ml: 'auto', textTransform: 'none', color: 'text.secondary' }}
            onClick={() =>
              setSelectedFields((current) =>
                ALL_FIELDS.every((field) => current.includes(field))
                  ? []
                  : [...ALL_FIELDS],
              )
            }
          >
            {allSelected ? 'Desmarcar todos' : 'Marcar todos'}
          </Button>
        </Box>
        {GROUPS.map((group) => (
          <Box
            key={group.title}
            component="fieldset"
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '16px',
              p: 6,
              m: 0,
              mb: 6,
              bgcolor: 'action.hover',
              minWidth: 0,
            }}
          >
            <Typography component="legend" variant="subtitle2">
              {group.title}
            </Typography>
            <FormGroup>
              {group.fields.map(({ field, label }) => (
                <FormControlLabel
                  key={field}
                  label={label}
                  control={
                    <Checkbox
                      checkedIcon={
                        <CheckRounded
                          sx={{
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                            borderRadius: '4px',
                            fontSize: 20,
                          }}
                        />
                      }
                      checked={selectedFields.includes(field)}
                      onChange={(_, checked) =>
                        setSelectedFields((current) =>
                          checked
                            ? [...current, field]
                            : current.filter((item) => item !== field),
                        )
                      }
                    />
                  }
                />
              ))}
            </FormGroup>
          </Box>
        ))}
        <AiAnalyzeGuidanceAudioField
          label="Orientações adicionais para a IA (opcional)"
          companyId={target.companyId}
          workspaceId={target.workspaceId}
          characterizationId={
            target.kind === 'characterization' ? target.entityId : undefined
          }
          transcribe={
            target.kind === 'hierarchy'
              ? ({ audio, fileName }) =>
                  transcribeAiAnalyzeHierarchyAudio({
                    companyId: target.companyId,
                    workspaceId: target.workspaceId,
                    hierarchyId: target.entityId,
                    hierarchyType: target.hierarchyType!,
                    audio,
                    fileName,
                  })
              : target.kind === 'gse'
                ? ({ audio, fileName }) =>
                    transcribeAiAnalyzeGseAudio({
                      companyId: target.companyId,
                      workspaceId: target.workspaceId,
                      gseId: target.entityId,
                      audio,
                      fileName,
                    })
                : undefined
          }
          value={userGuidance}
          onChange={setUserGuidance}
          disabled={!target.workspaceId || target.missingWorkspace}
          onBusyChange={setAudioBusy}
          onTranscription={(text) =>
            setUserGuidance((current) =>
              appendTranscribedGuidance(current, text),
            )
          }
        />
      </DialogContent>
      <DialogActions
        sx={{
          p: { xs: 8, sm: 12 },
          gap: 4,
          flexWrap: 'wrap',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <SButton
          text="Cancelar"
          schema={{ color: 'text.main', borderColor: 'divider' }}
          buttonProps={{ sx: { minHeight: '42px', px: 7 } }}
          variant="outlined"
          size="s"
          onClick={onClose}
        />
        <SButton
          text="Gerar sugestões com IA"
          schema={{
            color: 'primary.contrastText',
            backgroundColor: 'primary.main',
            borderColor: 'primary.main',
          }}
          buttonProps={{ sx: { minHeight: '42px', px: 7 } }}
          variant="contained"
          size="s"
          disabled={!!blocked}
          onClick={() => {
            if (blocked || submitted.current) return;
            submitted.current = true;
            onGenerate({ selectedFields, userGuidance });
          }}
        />
      </DialogActions>
    </Dialog>
  );
}
