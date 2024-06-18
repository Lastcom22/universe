import { AppBar, Toolbar } from '@mui/material';
import Head from 'next/head';
import { type ReactNode } from 'react';
import Header from './Header';
import { env } from '@/env.mjs';
import {type EdgeConfig } from '@/types/edge_config';
import { AdminTitle } from '@/utils/title';

const CmsLayout = ({ children, settings, namePage }: { children: ReactNode; settings: EdgeConfig; namePage?: string }) => {
  const title = AdminTitle(settings, namePage);
  const subTitle = settings.home.subTitle;
  const description = settings.home.description;
  const url = settings.home.url ?? '';

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={subTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={env.NEXT_PUBLIC_LOGO_HEADER} />
        <meta property="og:url" content={url} />
        <meta name="twitter:card" content={'summary_large_image'} />
        <meta name="twitter:title" content={subTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={env.NEXT_PUBLIC_LOGO_HEADER} />
        <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
      </Head>
      <div className="m-auto w-full bg-[#ededed]">
        <AppBar enableColorOnDark position="fixed" color="inherit" className="bg-blue-500 text-white" elevation={0}>
          <Toolbar>
            <Header settings={settings}/>
          </Toolbar>
        </AppBar>
        <main className="flex min-h-screen flex-col items-center bg-background mt-10">
          <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
        </main>
      </div>
    </>
  );
};

export default CmsLayout;
