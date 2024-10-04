import { AppBar, Toolbar } from '@mui/material';
import Head from 'next/head';
import { type ReactNode } from 'react';
import Header from './Header';
import { type EdgeConfig } from '@/types/edge_config';
import { AdminTitle } from '@/utils/title';

const CmsLayout = ({ children, settings, namePage }: { children: ReactNode; settings: EdgeConfig; namePage?: string }) => {
  const title = AdminTitle(settings, namePage);

  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>
      <div className="m-auto w-full bg-[#ededed]">
        <AppBar enableColorOnDark position="fixed" color="inherit" className="bg-blue-500 text-white" elevation={0}>
          <Toolbar>
            <Header settings={settings} />
          </Toolbar>
        </AppBar>
        <main className="bg-background mt-10 flex min-h-screen flex-col items-center">
          <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
        </main>
      </div>
    </>
  );
};

export default CmsLayout;
