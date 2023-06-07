/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { LAYOUT, type Props } from '@/constants';
import AdminGuard from '@/utils/route-guard/AdminGuard';
import AuthGuard from '@/utils/route-guard/AuthGuard';
import GuestGuard from '@/utils/route-guard/GuestGuard';
import CmsLayout from '@/layout/CmsLayout';
import MainLayout from '@/layout/MainLayout';
import MinimalLayout from '@/layout/MinimalLayout';
import { useTranslations } from 'next-intl';

export default function Layout({ variant = LAYOUT.main, children }: Props) {
  const t = useTranslations()
  const layouts = {
    [LAYOUT.minimal]: <MinimalLayout>{children}</MinimalLayout>,
    [LAYOUT.noauth]: (
      <GuestGuard>
        <MinimalLayout unauthorized>{children}</MinimalLayout>
      </GuestGuard>
    ),
    [LAYOUT.main]: (
      <AuthGuard>
        <MainLayout withMenu withCmsMenu>{children}</MainLayout>
      </AuthGuard>
    ),
    [LAYOUT.widgets]: (
      <AuthGuard>
        <MainLayout t={t} widgets>{children}</MainLayout>
      </AuthGuard>
    ),
    [LAYOUT.cms]: (
      <AdminGuard>
        <CmsLayout>{children}</CmsLayout>
      </AdminGuard>
    )
  };
  if (!layouts.hasOwnProperty(variant)) return <></>;
  return layouts[variant]!;
}

Layout.messages = ['Layout', ...MainLayout.messages];
