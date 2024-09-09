/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextPage } from 'next';
import { type ReactElement, type ReactNode, Suspense } from 'react';
import { type NextWebVitalsMetric, type AppProps } from 'next/app';
import { type Session } from 'next-auth';
import { SessionProvider } from 'next-auth/react';
import { type AbstractIntlMessages, NextIntlProvider } from 'next-intl';
import { api } from '@/utils/api';
import '@/styles/globals.css';
import ErrorBoundary from '@/components/ErrorBoundary';
import { getLogger } from '@/utils/logging/logUtils';
import MuiLicense from '@/contexts/MUILicense';
import Loader from '@/components/ui-component/Loader';
import { Analytics } from '@vercel/analytics/react';
import MetaTags from '@/components/head/HeadMetadata';
import { env } from '@/env.mjs';
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material';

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

  const fontFamilies = {
    universe_bpd: 'NeoSansStd, sans-serif',
    universe_repsol: 'Repsol, sans-serif',
    default: 'sans-serif, sans-serif',
  };
  
  const fontWeights = {
    universe_repsol: 'bold',
  };
  
  const clientFontFamily = fontFamilies[env.NEXT_PUBLIC_CONFIG_CLIENT as keyof typeof fontFamilies] || fontFamilies.default;
  
  const clientFontWeight = fontWeights[env.NEXT_PUBLIC_CONFIG_CLIENT as keyof typeof fontWeights];
  
  const theme = createTheme({
    typography: {
      fontFamily: clientFontFamily,
      allVariants: {
        fontWeight: clientFontWeight || 'normal',
      },
    },
  });

  return (
    <NextIntlProvider messages={messages} now={new Date(now)}>
      <MuiLicense>
        <ErrorBoundary>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <div style={{ fontFamily: clientFontFamily }}>
              <Suspense fallback={<Loader />}>
                <MetaTags />
                <SessionProvider session={session as Session}>{getLayout(<Component {...pageProps} />)}</SessionProvider>
              </Suspense>
            </div>
            <Analytics />
          </ThemeProvider>
        </ErrorBoundary>
      </MuiLicense>
    </NextIntlProvider>
  );
}

export default api.withTRPC(MyApp);
