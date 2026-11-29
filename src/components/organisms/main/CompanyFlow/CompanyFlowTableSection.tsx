import { ReactNode } from 'react';

import { STable } from 'components/atoms/STable';
import { STableProps } from 'components/atoms/STable/types';

import { CompanyFlowStickySubheader } from './CompanyFlowStickySubheader';

type Props = {
  chrome?: ReactNode;
  columns: string;
  loading?: STableProps['loading'];
  rowsNumber?: STableProps['rowsNumber'];
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Conteúdo complementar entre o sticky chrome e o corpo rolável da tabela. */
  supplementary?: ReactNode;
  /** Cola o chrome abaixo das abas do módulo (Caracterização, Documentos). */
  belowModuleTabs?: boolean;
  shieldRows?: boolean;
  dividerWidth?: number;
  dividerColor?: string;
};

/**
 * Separa o chrome da tabela (título, busca, cabeçalho de colunas) do corpo rolável,
 * mantendo o chrome sticky abaixo das abas do módulo no fluxo empresarial.
 */
export function CompanyFlowTableSection({
  chrome,
  columns,
  loading,
  rowsNumber,
  header,
  footer,
  children,
  supplementary,
  belowModuleTabs = false,
  shieldRows = false,
  dividerWidth = 1,
  dividerColor = 'divider',
}: Props): JSX.Element {
  if (supplementary) {
    return (
      <>
        <CompanyFlowStickySubheader belowModuleTabs={belowModuleTabs} shieldRows={shieldRows} dividerWidth={dividerWidth} dividerColor={dividerColor}>
          {chrome}
        </CompanyFlowStickySubheader>
        {supplementary}
        <STable columns={columns} loading={loading} rowsNumber={rowsNumber}>
          {header}
          {children}
        </STable>
        {footer}
      </>
    );
  }

  return (
    <>
      <CompanyFlowStickySubheader belowModuleTabs={belowModuleTabs} shieldRows={shieldRows} dividerWidth={dividerWidth} dividerColor={dividerColor}>
        {chrome}
        <STable columns={columns} loading={false} rowsNumber={rowsNumber} {...(shieldRows ? { pb: 0 } : {})}>
          {header}
        </STable>
      </CompanyFlowStickySubheader>
      <STable columns={columns} loading={loading} rowsNumber={rowsNumber}>
        {children}
      </STable>
      {footer}
    </>
  );
}
