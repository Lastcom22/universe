/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { LAYOUT, type Props } from '@/constants';
import AuthGuard from '@/utils/route-guard/AuthGuard';
import GuestGuard from '@/utils/route-guard/GuestGuard';
import MainLayout from './MainLayout';
import MinimalLayout from './MinimalLayout';

export default function Layout({ variant = LAYOUT.main, children }: Props) {
  const layouts = {
    [LAYOUT.minimal]: <MinimalLayout>{children}</MinimalLayout>,
    [LAYOUT.noauth]: (
      <GuestGuard>
        <MinimalLayout>{children}</MinimalLayout>
      </GuestGuard>
    ),
    [LAYOUT.main]: (
      <AuthGuard>
        <MainLayout>{children}</MainLayout>
      </AuthGuard>
    ),
    [LAYOUT.widgets]: (
      <AuthGuard>
        <MainLayout widgets>{children}</MainLayout>
      </AuthGuard>
    )
  };
  if (!layouts.hasOwnProperty(variant)) return <></>;
  return layouts[variant]!;
}

Layout.messages = ['Layout', ...MainLayout.messages];
