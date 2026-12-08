import { alpha } from '@mui/material/styles';
import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';
import KeyboardArrowDownOutlinedIcon from '@mui/icons-material/KeyboardArrowDownOutlined';
import KeyboardArrowUpOutlinedIcon from '@mui/icons-material/KeyboardArrowUpOutlined';
import { Box, Stack, Typography } from '@mui/material';
import { SIconDelete } from '@v2/assets/icons';
import { SIconAdd } from '@v2/assets/icons/SIconAdd/SIconAdd';
import { SIconUnfolderMore } from '@v2/assets/icons/SIconUnfolderMore/SIconUnfolderMore';
import { SIconButton } from '@v2/components/atoms/SIconButton/SIconButton';
import { SEditorForm } from '@v2/components/forms/controlled/SEditorForm/SEditorForm';
import { SInputForm } from '@v2/components/forms/controlled/SInputForm/SInputForm';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';
import { SAccordionBody } from '@v2/components/organisms/SAccordion/components/SAccordionBody/SAccordionBody';
import { SPopperArrow } from '@v2/components/organisms/SPopper/SPopper';
import { SPopperMenu } from '@v2/components/organisms/SPopper/addons/SPopperMenu/SPopperMenu';
import { SPopperMenuItem } from '@v2/components/organisms/SPopper/addons/SPopperMenuItem/SPopperMenuItem';
import { SMoreOptionsIcon } from 'assets/icons/SMoreOptionsIcon/SMoreOptionsIcon';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import ViewWeekOutlinedIcon from '@mui/icons-material/ViewWeekOutlined';
import { useRef, useState } from 'react';

interface SFormSectionProps {
  sectionIndex: number;
  sectionNumber: number;
  children: React.ReactNode;
  sectionMetadata?: React.ReactNode;
  questionsHeader?: React.ReactNode;
  labelSectionFields?: boolean;
  onDeleteSection?: () => void;
  onMoveSectionUp?: () => void;
  onMoveSectionDown?: () => void;
  onAddNewQuestion?: () => void;
  onAddFromLibrary?: () => void;
  onAddBlockFromLibrary?: () => void;
  onMinimizeSection?: () => void;
  title: (index: number) => string;
  isMinimized?: boolean;
  hideInputTitle?: boolean;
  descriptionPlaceholder?: string;
}

export const SFormSectionHeader = ({
  sectionIndex,
  sectionNumber,
  onDeleteSection,
  onMoveSectionUp,
  onMoveSectionDown,
  onAddNewQuestion,
  onAddFromLibrary,
  onAddBlockFromLibrary,
  onMinimizeSection,
  isMinimized = false,
  children,
  sectionMetadata,
  questionsHeader,
  labelSectionFields = false,
  title,
  hideInputTitle = false,
  descriptionPlaceholder = 'Descrição da seção',
}: SFormSectionProps) => {
  const [isPopperOpen, setIsPopperOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const handleTogglePopper = () => {
    setIsPopperOpen(!isPopperOpen);
  };

  const handleClosePopper = () => {
    setIsPopperOpen(false);
  };

  const handleDeleteSection = () => {
    onDeleteSection?.();
    handleClosePopper();
  };

  const handleMinimizeSection = () => {
    onMinimizeSection?.();
    handleClosePopper();
  };

  return (
    <Stack gap={8} sx={{ minWidth: 0 }}>
      {/* Section Header */}
      <SAccordion
        accordionProps={{
          sx: {
            border: '1px solid',
            borderTop: '3px solid',
            borderColor: 'divider',
            borderTopColor: 'primary.main',
            borderRadius: '12px',
            boxShadow: 'none',
            '& .MuiAccordionSummary-root': { minHeight: '64px' },
            '& .MuiTypography-h5': { fontSize: '16px', lineHeight: 1.5 },
          },
        }}
        color="text.primary"
        fontWeight="600"
        title={title(sectionIndex)}
        expandIcon={null}
        expanded={true}
        onChange={() => {}}
        endComponent={
          <Box
            sx={{
              display: questionsHeader ? 'none' : 'flex',
              alignItems: 'center',
              gap: 1,
              ml: 'auto',
            }}
          >
            {onMoveSectionUp && (
              <SIconButton
                tooltip="Subir seção"
                onClick={onMoveSectionUp}
                iconButtonProps={{ 'aria-label': 'Subir seção' }}
              >
                <KeyboardArrowUpOutlinedIcon
                  sx={{ color: 'text.secondary', fontSize: 20 }}
                />
              </SIconButton>
            )}
            {onMoveSectionDown && (
              <SIconButton
                tooltip="Descer seção"
                onClick={onMoveSectionDown}
                iconButtonProps={{ 'aria-label': 'Descer seção' }}
              >
                <KeyboardArrowDownOutlinedIcon
                  sx={{ color: 'text.secondary', fontSize: 20 }}
                />
              </SIconButton>
            )}
            {onMinimizeSection && (
              <SIconButton
                iconButtonProps={{ ref: anchorRef }}
                onClick={handleMinimizeSection}
              >
                <SIconUnfolderMore fontSize={16} />
              </SIconButton>
            )}
            <SIconButton
              iconButtonProps={{ ref: anchorRef }}
              onClick={handleTogglePopper}
            >
              <SMoreOptionsIcon
                sx={{ color: 'text.secondary', fontSize: 20 }}
              />
            </SIconButton>
          </Box>
        }
      >
        <SAccordionBody>
          <Stack gap={4} my={8}>
            {hideInputTitle ? null : (
              <SInputForm
                label={labelSectionFields ? 'Título da seção' : undefined}
                placeholder="Título da seção"
                name={`sections.${sectionIndex}.title`}
              />
            )}
            {sectionMetadata}
            {isMinimized ? null : (
              <>
                {labelSectionFields && (
                  <Typography variant="caption" color="text.secondary">
                    Descrição da seção
                  </Typography>
                )}
                <SEditorForm
                  name={`sections.${sectionIndex}.description`}
                  placeholder={descriptionPlaceholder}
                  editorContainerProps={{
                    sx: {},
                  }}
                />
              </>
            )}
          </Stack>
        </SAccordionBody>
      </SAccordion>

      {/* Questions */}
      {isMinimized ? null : questionsHeader ? (
        <Box
          sx={{
            p: 8,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '24px',
            bgcolor: 'background.paper',
          }}
        >
          <Box
            sx={{ display: 'flex', alignItems: 'flex-start', gap: 4, mb: 8 }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>{questionsHeader}</Box>
            <SIconButton
              iconButtonProps={{
                ref: anchorRef,
                'aria-label': 'Opções das perguntas de perfil',
              }}
              onClick={handleTogglePopper}
            >
              <SMoreOptionsIcon sx={{ color: 'text.secondary' }} />
            </SIconButton>
          </Box>
          {children}
        </Box>
      ) : (
        children
      )}

      {/* Popper Menu */}
      <SPopperArrow
        isOpen={isPopperOpen}
        close={handleClosePopper}
        anchorEl={anchorRef}
        placement="bottom-end"
        sx={{
          borderRadius: '16px',
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <SPopperMenu
          sx={{
            px: 2,
            '& .MuiMenuItem-root': {
              borderRadius: '10px',
              color: 'text.primary',
            },
            '& .MuiMenuItem-root:hover, & .MuiMenuItem-root:focus, & .MuiMenuItem-root.Mui-focusVisible, & .MuiMenuItem-root.Mui-selected, & .MuiMenuItem-root:active':
              {
                backgroundColor: (theme) =>
                  alpha(
                    theme.palette.text.primary,
                    theme.palette.mode === 'dark' ? 0.16 : 0.1,
                  ),
                color: 'text.primary',
                boxShadow: (theme) =>
                  `inset 3px 0 0 ${getCompanyNavigationColor(theme)}`,
              },
          }}
        >
          {onAddNewQuestion && (
            <SPopperMenuItem
              text="Adicionar pergunta"
              onClick={onAddNewQuestion}
              icon={({ color }) => <SIconAdd color={color} fontSize={16} />}
            />
          )}
          {onAddFromLibrary && (
            <SPopperMenuItem
              text="Adicionar pergunta da biblioteca"
              onClick={() => {
                onAddFromLibrary();
                handleClosePopper();
              }}
              icon={({ color }) => (
                <LibraryBooksOutlinedIcon sx={{ color, fontSize: 18 }} />
              )}
            />
          )}
          {onAddBlockFromLibrary && (
            <SPopperMenuItem
              text="Adicionar conjunto de perguntas da biblioteca"
              onClick={() => {
                onAddBlockFromLibrary();
                handleClosePopper();
              }}
              icon={({ color }) => (
                <ViewWeekOutlinedIcon sx={{ color, fontSize: 18 }} />
              )}
            />
          )}
          {onMinimizeSection && (
            <SPopperMenuItem
              text={isMinimized ? 'Expandir seção' : 'Minimizar seção'}
              onClick={handleMinimizeSection}
              icon={({ color }) => (
                <SIconUnfolderMore color={color} fontSize={16} />
              )}
            />
          )}
          {onDeleteSection && (
            <SPopperMenuItem
              text="Excluir seção"
              onClick={handleDeleteSection}
              icon={({ color }) => <SIconDelete color={color} fontSize={16} />}
            />
          )}
        </SPopperMenu>
      </SPopperArrow>
    </Stack>
  );
};
