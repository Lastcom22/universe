/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import Header from '@/layout/Header';
import { AppBar, Toolbar } from '@mui/material';
import Head from 'next/head';
import { lazy, Suspense, type ReactNode, useEffect, useState } from 'react';
import Loader from '@/components/ui-component/Loader';
import pageMenu from '@/menu-items/idea-menu';
import { useTranslations } from 'next-intl';
import { Button } from '@mui/material';
import '@fortawesome/fontawesome-svg-core/styles.css';
import Link from 'next/link';
import Footer from '@/components/ui-component/Footer';
import { useRouter } from 'next/router';
import { faLightbulb } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import React from 'react';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { PlatformTitle } from '@/utils/title';

const Widgets = lazy(() => import('@/components/widgets'));

const MenuPage = ({ settings }: { settings: EdgeConfig; withCmsMenu?: boolean }) => {
  const t = useTranslations('Header.menu');
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  //settings
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';
  const isHackia = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hackia';

  if (cmsDisabled && !isMobile) return <></>;

  const roomDisabled = settings?.rooms.disabled === 'true';

  const filteredLinks = pageMenu.children?.filter((link) => {
    return !(link.id === 'room' && roomDisabled);
  });

  return (
    <>
      <div className="flex w-full justify-center gap-4 bg-neutral-200 p-3 text-sm ">
        <div className="flex gap-4 text-sm sm:w-2/3 sm:items-center sm:justify-center">
          {filteredLinks?.map((item) => {
            const isActive = router.pathname === item.url;
            return (
              <Link
                className={`max-md:hidden max-sm:hidden ${isActive ? 'border-t-2 border-secondary' : ''}`}
                href={item.url ?? ''}
                key={item.id}
              >
                {t(item.id)}
              </Link>
            );
          })}
        </div>
        <div className="flex max-sm:w-full sm:justify-end">
          <Button
            className={`${isHackia ? 'bg-[#ff6200] hover:bg-[#E45801]' : 'bg-secondary hover:bg-secondaryDark'} p-2 text-xs capitalize text-white max-sm:w-full`}
            onClick={() => {
              router.push('/ideas/activity-choose').catch((err) => console.log(err));
            }}
          >
            {t('share_idea')}
            <FontAwesomeIcon icon={faLightbulb as IconProp} size="sm" className="ml-1" />
          </Button>
        </div>
      </div>
    </>
  );
};

const MainLayout = ({
  children,
  widgets,
  withMenu,
  settings,
  empty,
  withCmsMenu,
  fullWidth
}: {
  children: ReactNode;
  settings: EdgeConfig;
  widgets?: boolean;
  withMenu?: boolean;
  fullWidth?: boolean;
  withCmsMenu?: boolean;
  empty?: boolean;
}) => {
  //settings
  const header_wrapper = env.NEXT_PUBLIC_HEADER_WRAPPER;
  const lineHeader = env.NEXT_PUBLIC_LINE_HEADER_COLOR;
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';
  const isHotusa = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hotusa';

  const title = PlatformTitle(settings);
  //const subTitle = settings.home.subTitle;
  // const description = settings.home.description;
  // const url = settings.home.url ?? '';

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
        <meta property="og:url" content={'https://universe-demos.vercel.app'} />
        <meta name="twitter:card" content={'summary_large_image'} />
        <meta name="twitter:title" content={'demos'} />
        <meta name="twitter:description" content={'Esta es una app para hacer pruevas de ideas4All'} />
        <meta name="twitter:image" content={'https://universe-demos.vercel.app/assets/images/logo.png'} />
        <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
      </Head>
      <div className="m-auto w-full bg-body py-5" style={{ position: 'relative', zIndex: 1 }}>
        <AppBar
          enableColorOnDark
          position="fixed"
          color="inherit"
          elevation={0}
          className={`${lineHeader ? 'border-b-2 border-headerLine' : ''} bg-header`}
          classes={{ root: 'z-40' }}
          sx={{ background: header_wrapper ? `url(${header_wrapper})` : 'white', backgroundSize: isHotusa ? '540px' : 'cover' }}
        >
          <Toolbar sx={{ p: '10px' }}>
            <Header empty={empty} settings={settings} />
          </Toolbar>
        </AppBar>
        <div className={`${cmsDisabled ? 'bottom-0' : 'sm:ideation-top max-sm:bottom-0'} fixed z-20 w-full `}>
          {withMenu && <MenuPage withCmsMenu={withCmsMenu} settings={settings} />}
        </div>
        {widgets && (
          <Suspense fallback={<Loader />}>
            <Widgets settings={settings} />
          </Suspense>
        )}
        {!widgets && (
          <main className="bg-background flex min-h-screen flex-col items-center">
            <div className={`${fullWidth ? 'max-w-[100rem] ': 'container flex max-w-6xl'} flex-col items-center justify-center gap-12 py-16 sm:mt-20`}>
              <div className={`mt-6 w-full ${fullWidth ? '': 'p-4'} `}>
                <div>{children}</div>
              </div>
            </div>
          </main>
        )}
      </div>
      <div>
        <Footer settings={settings} />
      </div>
    </>
  );
};

export default MainLayout;
MainLayout.messages = ['MainLayout', 'PlatformTitle', 'Footer', ...Header.messages];
