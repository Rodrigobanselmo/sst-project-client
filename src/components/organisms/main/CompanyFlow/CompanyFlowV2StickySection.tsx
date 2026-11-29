import { ReactNode } from 'react';

import { CompanyFlowStickySubheader } from './CompanyFlowStickySubheader';

type Props = {
  chrome: ReactNode;
  tableHeader?: ReactNode;
  children: ReactNode;
  belowModuleTabs?: boolean;
  shieldRows?: boolean;
  dividerWidth?: number;
  dividerColor?: string;
};

/**
 * Sticky do chrome de tabelas v2 (busca, filtros, cabeçalho de colunas)
 * no fluxo empresarial, alinhado ao CompanyFlowTableSection das tabelas legadas.
 */
export function CompanyFlowV2StickySection({
  chrome,
  tableHeader,
  children,
  belowModuleTabs = false,
  shieldRows = false,
  dividerWidth,
  dividerColor,
}: Props): JSX.Element {
  return (
    <>
      <CompanyFlowStickySubheader belowModuleTabs={belowModuleTabs} shieldRows={shieldRows} dividerWidth={dividerWidth} dividerColor={dividerColor}>
        {chrome}
        {tableHeader}
      </CompanyFlowStickySubheader>
      {children}
    </>
  );
}
