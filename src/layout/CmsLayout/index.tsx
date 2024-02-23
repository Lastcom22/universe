import { AppBar, Toolbar } from '@mui/material';
import Head from 'next/head';
import { type ReactNode } from 'react';
import Header from './Header';
import { env } from '@/env.mjs';
import {type EdgeConfig } from '@/types/edge_config';

const CmsLayout = ({ children, settings }: { children: ReactNode; settings: EdgeConfig }) => {
  return (
    <>
      <Head>
        <title>Admin Area</title>
        <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
      </Head>
      <div className="m-auto w-full bg-body">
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
