/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { GUARDS, LAYOUT, type Props } from '@/constants';
import AdminGuard from '@/utils/route-guard/AdminGuard';
import AuthGuard from '@/utils/route-guard/AuthGuard';
import GuestGuard from '@/utils/route-guard/GuestGuard';
import CmsLayout from '@/layout/CmsLayout';
import MainLayout from '@/layout/MainLayout';
import MinimalLayout from '@/layout/MinimalLayout';
import BackofficeGuard from '@/utils/route-guard/BackofficeGuard';
import CmsGuard from '@/utils/route-guard/CmsGuard';
import { type ReactElement } from 'react';
import CookieConsentComponent from '@/components/ui-component/CookieConsentComponent';
import AnalyticsLayout from './AnalyticsLayout';
import DashboardGuard from '@/utils/route-guard/DashboardGuard';
import ExpertGuard from '@/utils/route-guard/ExpertGuard';
import { type EdgeConfig } from '@/types/edge_config';
import RepositoryGuard from '@/utils/route-guard/RepositoryGuard';
import PagesGuard from '@/utils/route-guard/PageGuard';
import { useSession } from 'next-auth/react';
import Loader from '@/components/ui-component/Loader';

const BaseGuard = ({ children }: { children: ReactElement | null }): JSX.Element => {
  const { status } = useSession();
  if (status === 'loading') return <Loader />;
  return <>{children}</>;
};

const getGuard = (guard: string) => {
  const guardComponents = {
    [GUARDS.AUTH]: AuthGuard,
    [GUARDS.ADMIN]: AdminGuard,
    [GUARDS.BACKOFFICE]: BackofficeGuard,
    [GUARDS.CMS]: CmsGuard,
    [GUARDS.DASHBOARD]: DashboardGuard,
    [GUARDS.EXPERT]: ExpertGuard,
    [GUARDS.GUEST]: GuestGuard,
    [GUARDS.REPOSITORIES]: RepositoryGuard,
    [GUARDS.PAGES]: PagesGuard,
    [GUARDS.SimplePage]: BaseGuard
  };

  return guardComponents.hasOwnProperty(guard) ? guardComponents[guard]! : BaseGuard;
};

export default function Layout({ variant = LAYOUT.main, fullWidth, namePage, requiredUser = false, children, guard = GUARDS.AUTH }: Props) {
  const GuardComponent = getGuard(guard);
  const settings = children.props.setting as EdgeConfig;
  const clearHeaderInPage = settings?.cms?.pages_have_a_clean_layout === 'true';

  const layouts = {
    [LAYOUT.minimal]: (
      <AuthGuard>
        <MinimalLayout settings={settings}>{children}</MinimalLayout>
      </AuthGuard>
    ),
    [LAYOUT.noauth]: (
      <GuestGuard>
        <MinimalLayout settings={settings} unauthorized>
          {children}
          <CookieConsentComponent />
        </MinimalLayout>
      </GuestGuard>
    ),
    [LAYOUT.main]: (
      <AuthGuard requiredUser={requiredUser}>
        <MainLayout settings={settings} withMenu withCmsMenu>
          {children}
          <CookieConsentComponent />
        </MainLayout>
      </AuthGuard>
    ),
    [LAYOUT.withoutMenu]: (
      <AuthGuard>
        <MainLayout settings={settings} withCmsMenu>
          {children}
          <CookieConsentComponent />
        </MainLayout>
      </AuthGuard>
    ),
    [LAYOUT.widgets]: (
      <AuthGuard>
        <MainLayout settings={settings} widgets>
          {children}
          <CookieConsentComponent />
        </MainLayout>
      </AuthGuard>
    ),
    [LAYOUT.cms]: (
      <GuardComponent>
        <CmsLayout settings={settings} namePage={namePage}>
          {children}
          <CookieConsentComponent />
        </CmsLayout>
      </GuardComponent>
    ),
    [LAYOUT.analytics]: (
      <GuardComponent>
        <AnalyticsLayout>
          {children}
          <CookieConsentComponent />
        </AnalyticsLayout>
      </GuardComponent>
    ),
    [LAYOUT.pages]: (
      <GuardComponent>
        <MainLayout empty={clearHeaderInPage} settings={settings} fullWidth={fullWidth}>
          {children}
          <CookieConsentComponent />
        </MainLayout>
      </GuardComponent>
    ),
    [LAYOUT.pageWithMenu]: (
      <GuardComponent>
        <MainLayout settings={settings} withMenu fullWidth={fullWidth}>
          {children}
          <CookieConsentComponent />
        </MainLayout>
      </GuardComponent>
    ),
    [LAYOUT.base]: (
      <GuardComponent>
        <MinimalLayout settings={settings} unauthorized>
          {children}
          <CookieConsentComponent />
        </MinimalLayout>
      </GuardComponent>
    )
  };
  if (!layouts.hasOwnProperty(variant)) return <></>;
  return layouts[variant]!;
}

Layout.messages = ['Header', 'Layout', 'Cookie', 'PlatformTitle', 'Analytics', ...MainLayout.messages];
