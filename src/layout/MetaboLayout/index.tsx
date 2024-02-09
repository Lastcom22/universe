import { AppBar, Toolbar } from '@mui/material';
import Head from 'next/head';
import { type ReactNode } from 'react';
import Header from './Header';
import { env } from '@/env.mjs';

const MetaboLayout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <Head>
        <title>Metabo</title>
        <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
      </Head>
      <div className="m-auto w-full">
        <AppBar enableColorOnDark position="fixed" color="inherit" className="bg-ColorHeaderMetabo text-white" elevation={0}>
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

export default MetaboLayout;
