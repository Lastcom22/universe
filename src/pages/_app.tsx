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
import Head from 'next/head';
import { env } from '@/env.mjs';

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
            <Suspense fallback={<Loader />}>
              <Head>
                <title>Demos</title>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="description" content={'Esta es una app para hacer pruevas de ideas4All'} />
                <meta property="og:title" content={'demos'} />
                <meta property="og:description" content={'Esta es una app para hacer pruevas de ideas4All'} />
                <meta property="og:image" content={'https://universe-demos.vercel.app/assets/images/logo.png'} />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:url" content={'https://universe-demos.vercel.app'} />
                <meta name="twitter:card" content={'summary_large_image'} />
                <meta name="twitter:title" content={'demos'} />
                <meta name="twitter:description" content={'Esta es una app para hacer pruevas de ideas4All'} />
                <meta name="twitter:image" content={'https://universe-demos.vercel.app/assets/images/logo.png'} />
                <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
              </Head>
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
