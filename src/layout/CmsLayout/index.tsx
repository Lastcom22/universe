import { AppBar, Toolbar } from '@mui/material';
import { type ReactNode } from 'react';
import Header from './Header';
import {type EdgeConfig } from '@/types/edge_config';

const CmsLayout = ({ children, settings }: { children: ReactNode; settings: EdgeConfig; namePage?: string }) => {
  //const title = AdminTitle(settings, namePage);
  // const subTitle = settings.home.subTitle;
  // const description = settings.home.description;
  // const url = settings.home.url ?? '';

  return (
    <>
      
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
