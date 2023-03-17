import type { NextPage } from 'next';
import type { ReactElement, ReactNode } from 'react';
import { type AppProps } from 'next/app';
import { type Session } from 'next-auth';
import { SessionProvider } from 'next-auth/react';
import { Open_Sans } from 'next/font/google';

import { api } from '@/utils/api';

import '@/styles/globals.css';
import ErrorBoundary from '@/components/ErrorBoundary';

const openSans = Open_Sans({ subsets: ['latin'] });

export type LayoutProps = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
};

interface Props {
  Component: LayoutProps;
}

function MyApp({ Component, pageProps: { session, ...pageProps } }: AppProps & Props) {
  const getLayout = Component.getLayout ?? ((page: ReactElement) => page);
  return (
    <ErrorBoundary>
      <div className={openSans.className}>
        <SessionProvider session={session as Session}>{getLayout(<Component {...pageProps} />)}</SessionProvider>
      </div>
    </ErrorBoundary>
  );
}

export default api.withTRPC(MyApp);
