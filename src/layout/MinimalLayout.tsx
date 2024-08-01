import { type FC, type ReactNode } from 'react';
import { AppBar, Toolbar } from '@mui/material';
import Footer from '@/components/ui-component/Footer';
import Header from '@/layout/Header';
import Head from 'next/head';
import { env } from '@/env.mjs';
import {type EdgeConfig } from '@/types/edge_config';
import { PlatformTitle } from '@/utils/title';
interface Props {
  children: ReactNode;
  unauthorized?: boolean;
  settings: EdgeConfig;
}
const header_wrapper = env.NEXT_PUBLIC_HEADER_WRAPPER;
const lineHeader = env.NEXT_PUBLIC_LINE_HEADER_COLOR;
const isHotusa = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hotusa';

// ==============================|| MINIMAL LAYOUT ||============================== //

const MinimalLayout: FC<Props> = ({ children, unauthorized, settings }) => {
  const emptyHeader = settings.login.authenticate_with_clean_layout === 'true';
  const title = PlatformTitle(settings);

  //const subTitle = settings.home.subTitle;
  //const description = settings.home.description;
  //const url = settings.home.url ?? '';
  //const image = settings.home.image ?? '';

  return (
    <>
      <Head>
        <title>{title}</title>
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
      <AppBar
        enableColorOnDark
        position="fixed"
        color="inherit"
        className={`${lineHeader ? 'border-b-2 border-headerLine bg-body' : ''} bg-header`}
        elevation={0}
        sx={{ background: header_wrapper ? `url(${header_wrapper})` : 'white', backgroundSize: isHotusa ? '' :  'cover' }}
      >
        <Toolbar sx={{ p: '10px' }}>
          <Header empty={emptyHeader} unauthorized={unauthorized} settings={settings}/>
        </Toolbar>
      </AppBar>
      <main className="flex min-h-screen flex-col items-center justify-center bg-body">
        <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
      </main>
      <Footer settings={settings} />
    </>
  );
};

export default MinimalLayout;
