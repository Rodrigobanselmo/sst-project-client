import React, { useEffect, useRef, useState } from 'react';

import { Box, IconButton, TextField } from '@mui/material';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { SText } from '@v2/components/atoms/SText/SText';

export type AiRiskSectionHeaderProps = {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
};

export const AiRiskSectionHeader: React.FC<AiRiskSectionHeaderProps> = ({
  children,
  variant = 'primary',
  icon,
}) => {
  const isPrimary = variant === 'primary';

  return (
    <Box
      sx={{
        backgroundColor: isPrimary ? 'background.default' : 'transparent',
        border: isPrimary ? '1px solid' : undefined,
        borderColor: isPrimary ? 'divider' : 'transparent',
        px: isPrimary ? 4 : 0,
        mt: isPrimary ? 8 : 0,
        borderRadius: '20px',
        mb: isPrimary ? 4 : 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          backgroundColor: isPrimary ? 'background.default' : 'transparent',
          py: 2,
        }}
      >
        {icon && (
          <Box sx={{ color: isPrimary ? 'text.secondary' : 'text.secondary' }}>
            {icon}
          </Box>
        )}

        <SText
          variant="body2"
          sx={{
            color: isPrimary ? 'text.primary' : 'text.primary',
            fontSize: isPrimary ? '13px' : '12px',
            fontWeight: 400,
            textTransform: 'none',
            letterSpacing: '0.5px',
          }}
        >
          {children}
        </SText>
      </Box>
    </Box>
  );
};

export type AiRiskRemovableTagProps = {
  label: string;
  onRemove: () => void;
  onEdit?: (newValue: string) => void;
  editable?: boolean;
};

export const AiRiskRemovableTag: React.FC<AiRiskRemovableTagProps> = ({
  label,
  onRemove,
  onEdit,
  editable = true,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(label);
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      const input = inputRef.current.querySelector('input');
      if (input) {
        input.focus();
        setTimeout(() => {
          input.select();
        }, 0);
      }
    }
  }, [isEditing]);

  const handleSave = () => {
    if (onEdit && editValue.trim() !== label) {
      onEdit(editValue.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(label);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.stopPropagation();
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      handleCancel();
    }
  };

  const handleClick = () => {
    if (editable && onEdit) {
      setIsEditing(true);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 4,
        px: 0,
        py: 2,
        border: 0,
        backgroundColor: 'transparent',
        width: '100%',
        minWidth: 0,
        mb: 0,
      }}
    >
      <IconButton
        size="small"
        aria-label={`Remover ${label}`}
        onClick={onRemove}
        sx={{
          p: 0.5,
          minWidth: 'auto',
          width: 24,
          height: 24,
          order: 2,
          flexShrink: 0,
          color: 'text.secondary',
          '&:hover': {
            backgroundColor: 'divider',
            color: 'text.primary',
          },
        }}
      >
        <CancelOutlinedIcon sx={{ fontSize: 16 }} />
      </IconButton>

      {isEditing ? (
        <TextField
          ref={inputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          variant="standard"
          multiline
          inputProps={{ 'aria-label': 'Editar sugestão' }}
          size="small"
          sx={{
            flex: 1,
            '& .MuiInput-root': {
              fontSize: '0.875rem',
              '&:before': {
                borderBottom: 'none',
              },
              '&:after': {
                borderBottom: '2px solid',
                borderColor: 'primary.main',
              },
              '&:hover:not(.Mui-disabled):before': {
                borderBottom: 'none',
              },
            },
            '& .MuiInput-input': {
              padding: 0,
              color: 'text.primary',
              lineHeight: 1.4,
            },
          }}
        />
      ) : (
        <SText
          variant="body2"
          onClick={handleClick}
          role={editable && onEdit ? 'button' : undefined}
          tabIndex={editable && onEdit ? 0 : undefined}
          aria-label={
            editable && onEdit ? `Editar sugestão: ${label}` : undefined
          }
          onKeyDown={(event) => {
            if (
              editable &&
              onEdit &&
              (event.key === 'Enter' || event.key === ' ')
            ) {
              event.preventDefault();
              handleClick();
            }
          }}
          sx={{
            color: 'text.primary',
            fontSize: '0.875rem',
            flex: 1,
            wordBreak: 'break-word',
            lineHeight: 1.65,
            minWidth: 0,
            outlineOffset: '4px',
            cursor: editable && onEdit ? 'pointer' : 'default',
            '&:hover, &:focus-visible':
              editable && onEdit
                ? {
                    textDecoration: 'underline',
                    textDecorationStyle: 'dotted',
                    textDecorationColor: 'text.secondary',
                    textUnderlineOffset: '4px',
                  }
                : {},
          }}
        >
          {label}
        </SText>
      )}
    </Box>
  );
};
