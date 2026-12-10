import { createContext, ReactNode, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { Box } from '@mui/material';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import SpeedOutlined from '@mui/icons-material/SpeedOutlined';
import ChatOutlined from '@mui/icons-material/ChatOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { FormsNavigationBranch } from '../../../../../components/FormsNavigationBranch';

const PagesContext = createContext<{
  target: HTMLDivElement | null;
  setTarget: (target: HTMLDivElement | null) => void;
} | null>(null);

export function FormApplicationPagesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return (
    <PagesContext.Provider value={{ target, setTarget }}>
      {children}
    </PagesContext.Provider>
  );
}

export function FormApplicationPagesOutlet() {
  const context = useContext(PagesContext);
  return (
    <Box sx={{ pt: 6 }}>
      <FormsNavigationBranch columns={1} compact>
        <Box sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}>
          Páginas do formulário aplicado
        </Box>
        <div ref={context?.setTarget} />
      </FormsNavigationBranch>
    </Box>
  );
}

const icons = [
  BarChartOutlined,
  SpeedOutlined,
  ChatOutlined,
  FactCheckOutlined,
  AccountTreeOutlined,
  GroupsOutlined,
  DescriptionOutlined,
  PlayCircleOutline,
];

/** The dashboard retains its filters and state; only navigation moves to the central tree. */
export function FormApplicationPagesNavigation({
  options,
  value,
  onChange,
  fallback,
}: {
  options: ReadonlyArray<{ value: number; label: string }>;
  value: number;
  onChange: (value: number) => void;
  fallback: ReactNode;
}) {
  const context = useContext(PagesContext);
  if (!context) return <>{fallback}</>;
  if (!context.target) return null;
  return createPortal(
    <Box
      component="nav"
      aria-label="Páginas do formulário aplicado"
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, minWidth: 0 }}
    >
      {options.map((option) => {
        const Icon = icons[option.value - 1];
        return (
          <SActionButton
            key={option.value}
            appearance={value === option.value ? 'brand-light' : 'glass'}
            startIcon={<Icon />}
            aria-current={value === option.value ? 'page' : undefined}
            onClick={() => {
              if (value !== option.value) onChange(option.value);
            }}
            sx={{
              minHeight: 34,
              minWidth: 0,
              maxWidth: '100%',
              whiteSpace: 'normal',
            }}
          >
            {option.label}
          </SActionButton>
        );
      })}
    </Box>,
    context.target,
  );
}
