import { MutationDecisionDialog } from '@v2/features/sst-operational/MutationDecisionDialog';
import { AiAccountingNotice } from '@v2/features/ai-accounting/AiAccountingNotice';
import { SstEditSessionBanner } from '@v2/features/sst-operational/SstEditSessionBanner';
import { CatalogDecisionDialog } from '@v2/features/sst-operational/CatalogDecisionDialog';
import { StructuralDecisionDialog } from '@v2/features/sst-operational/StructuralRevisionDialog';
import '../polyfills/findDOMNode'; // Must be first — patches ReactDOM.findDOMNode for draft-js (React 19)
import '../core/styles/react-datepicker.css';
import '../core/styles/cronStyles.css';
import '../core/styles/react-draft-wysiwyg.css';
import 'dayjs/locale/pt-br';
import '../@v2/features/ai-chat/styles/ai-chat-variables.css';
/** Landing /site — escopada ao prefixo .lp */
import '../@v2/pages/site/styles/landing.css';
/** Apresentação comercial — escopada ao prefixo .lp-pres */
import '../@v2/pages/site/presentation/styles/presentation.css';
import { Analytics } from '@vercel/analytics/react';
import * as dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';

import DefaultLayout from '../layouts/default/layout';
import DefaultProviders from '../layouts/default/providers';

dayjs.locale('pt-br');
dayjs.extend(customParseFormat);
dayjs.extend(relativeTime);

function MyApp({ Component, pageProps }: AppProps) {
  const { pathname } = useRouter();
  return (
    <DefaultProviders>
      <AiAccountingNotice />
      <MutationDecisionDialog />
      <CatalogDecisionDialog />
      <StructuralDecisionDialog />
      <DefaultLayout>
        <SstEditSessionBanner />
        <Component {...pageProps} />
        {!pathname.includes('/canal') && !['/autorizacao-privacidade', '/politica-privacidade-psicossocial'].includes(pathname) && <Analytics />}
      </DefaultLayout>
    </DefaultProviders>
  );
}

export default MyApp;
