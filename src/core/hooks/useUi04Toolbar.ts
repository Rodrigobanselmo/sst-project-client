import { useRouter } from 'next/router';
import { isUi04ToolbarEnabled } from 'core/utils/ui04-toolbar-scope';

export function useUi04Toolbar(optIn: boolean): boolean {
  return isUi04ToolbarEnabled(optIn, useRouter().pathname);
}
