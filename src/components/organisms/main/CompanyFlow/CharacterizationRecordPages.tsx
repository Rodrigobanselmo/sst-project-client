import { getRecordPageNavigationItems } from './record-page-navigation-items';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { GridNavigationSelector } from './GridNavigationSelector';
import { Box } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useWizard } from 'react-use-wizard';
import { useCharacterizationRecord } from './CharacterizationRecordContext';

/** Rendered inside the editor's Wizard so changing pages preserves its draft. */
export function CharacterizationRecordPages({
  kind,
  enabled,
  options,
  fallback,
}: {
  kind: 'gse' | 'element';
  enabled: boolean;
  options: Array<{ label: string; disabled?: boolean }>;
  fallback: ReactNode;
}) {
  const record = useCharacterizationRecord();
  const { activeStep, goToStep, isLoading } = useWizard();
  if (!enabled || !record) return <>{fallback}</>;
  if (!record.pagesTarget || record.kind !== kind) return null;
  // Display priority is independent of the editor's historical step indices.
  const pageOrder = kind === 'gse' ? [2, 0, 1] : [4, 0, 1, 3, 2];
  const orderedOptions = options
    .map((option, index) => ({ option, index }))
    .sort(
      (a, b) =>
        (pageOrder.indexOf(a.index) < 0
          ? options.length
          : pageOrder.indexOf(a.index)) -
        (pageOrder.indexOf(b.index) < 0
          ? options.length
          : pageOrder.indexOf(b.index)),
    );
  if (record.compactPreview) {
    return createPortal(
      <CompactNavigationPreviewContext.Provider value={true}>
        <GridNavigationSelector
          id={`${kind}-record-pages`}
          title={
            kind === 'gse'
              ? 'Páginas do GSE'
              : 'Páginas do elemento caracterizado'
          }
          presentation="node"
          activeId={String(activeStep)}
          items={getRecordPageNavigationItems({
            pages: orderedOptions,
            activeStep,
            loading: isLoading,
            goToStep,
          })}
        />
      </CompactNavigationPreviewContext.Provider>,
      record.pagesTarget,
    );
  }
  return createPortal(
    <Box
      component="nav"
      aria-label={`Páginas ${kind === 'gse' ? 'do GSE' : 'do elemento caracterizado'}`}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        width: '100%',
        gap: 3,
        minWidth: 0,
      }}
    >
      {orderedOptions.map(({ option, index }) => (
        <SActionButton
          key={option.label}
          data-compact-navigation-node="true"
          data-navigation-circuit-group="record-pages"
          data-nav-active={activeStep === index ? 'true' : 'false'}
          appearance={activeStep === index ? 'brand-light' : 'glass'}
          aria-current={activeStep === index ? 'page' : undefined}
          disabled={isLoading || option.disabled}
          onClick={() => {
            if (index !== activeStep) void goToStep(index);
          }}
          sx={{
            justifyContent: 'center',
            textAlign: 'center',
            whiteSpace: 'normal',
            flex: '1 0 auto',
            maxWidth: '100%',
            minWidth: 0,
            minHeight: 34,
          }}
        >
          {option.label}
        </SActionButton>
      ))}
    </Box>,
    record.pagesTarget,
  );
}
