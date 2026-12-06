/* eslint-disable @typescript-eslint/no-explicit-any */
import { ReactNode } from 'react';

import { BoxProps } from '@mui/material';

export type IWizardProps = BoxProps;

export interface IWizardLeadProps extends BoxProps {
  startIndex?: number;
  slug?: string;
  schemas: any[];
  defaultValues?: Record<string, unknown>;
  containerRef?: React.MutableRefObject<any>;
  header?: ReactNode;
}

export type StepProps = {
  slug?: string;
  trackingEvent?: string;
  prevStepRef?: React.MutableRefObject<number>;
};
