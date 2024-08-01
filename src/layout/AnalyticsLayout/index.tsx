import { AppBar, Toolbar } from '@mui/material';
import Head from 'next/head';
import { type ReactNode } from 'react';
import Header from './Header';
import { env } from '@/env.mjs';

const AnalyticsLayout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <Head>
        <title>Analytics</title>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={'Esta es una app para hacer pruevas de ideas4All'} />
        <meta property="og:title" content={'demos'} />
        <meta property="og:description" content={'Esta es una app para hacer pruevas de ideas4All'} />
        <meta property="og:image" content={'https://universe-demos.vercel.app/assets/images/logo.png'} />
        <meta property="og:url" content={'https://universe-demos.vercel.app'} />
        <meta name="twitter:card" content={'summary_large_image'} />
        <meta name="twitter:title" content={'demos'} />
        <meta name="twitter:description" content={'Esta es una app para hacer pruevas de ideas4All'} />
        <meta name="twitter:image" content={'https://universe-demos.vercel.app/assets/images/logo.png'} />
        <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
      </Head>
      <div className="m-auto w-full">
        <AppBar enableColorOnDark position="fixed" color="inherit" className="bg-headerAnalytics text-white" elevation={0}>
          <Toolbar>
            <Header />
          </Toolbar>
        </AppBar>
        <main className="flex min-h-screen flex-col items-center bg-background mt-10">
          <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
        </main>
      </div>
    </>
  );
};

export default AnalyticsLayout;
