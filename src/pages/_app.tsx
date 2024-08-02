/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextPage } from 'next';
import { type ReactElement, type ReactNode, Suspense } from 'react';
import { type NextWebVitalsMetric, type AppProps } from 'next/app';
import { type Session } from 'next-auth';
import { SessionProvider } from 'next-auth/react';
import { Open_Sans } from 'next/font/google';
import { type AbstractIntlMessages, NextIntlProvider } from 'next-intl';
import { api } from '@/utils/api';
import '@/styles/globals.css';
import ErrorBoundary from '@/components/ErrorBoundary';
import { getLogger } from '@/utils/logging/logUtils';
import MuiLicense from '@/contexts/MUILicense';
import Loader from '@/components/ui-component/Loader';
import { Analytics } from '@vercel/analytics/react';
import MetaTags from '@/components/head/HeadMetadata';

const openSans = Open_Sans({ subsets: ['latin'] });

export type LayoutProps = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type PageProps = {
  messages: AbstractIntlMessages;
  now: number;
  session: any;
};
type NewAppProps = Omit<AppProps<PageProps>, 'pageProps'> & {
  pageProps: PageProps;
  Component: LayoutProps;
};

export function reportWebVitals(metric: NextWebVitalsMetric) {
  const logger = getLogger('vitals');
  logger.debug(metric);
}

function MyApp({ Component, pageProps: { session, messages, now, ...pageProps } }: NewAppProps) {
  const getLayout = Component.getLayout ?? ((page: ReactElement) => page);
  
  return (
    <NextIntlProvider messages={messages} now={new Date(now)}>
      <MuiLicense>
        <ErrorBoundary>
          <div className={openSans.className}>
            <Suspense fallback={<Loader/>}>
            <MetaTags />
            <SessionProvider session={session as Session}>{getLayout(<Component {...pageProps} />)}</SessionProvider>
            </Suspense>
          </div>
          <Analytics />
        </ErrorBoundary>
      </MuiLicense>
    </NextIntlProvider>
  );
}

export default api.withTRPC(MyApp);
