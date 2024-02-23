import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { prisma } from '@/server/db';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { LAYOUT } from '@/constants';
import {type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

function Page({ success }: { success: boolean }) {
  const t = useTranslations('ActivateUser');

  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <div className={`w-96 rounded bg-white p-8 shadow-md ${success ? 'bg-green-100' : 'bg-red-100'}`}>
        {success ? (
          <>
            <h2 className="mb-4 text-2xl font-semibold">{t('successfully_activated')}</h2>
            <p className="text-secondary my-5">{t('account_verified_message')}</p>
            <Link href="/login">
              <span className="mt-4 text-primary hover:underline">{t('go_to_login')}</span>
            </Link>
          </>
        ) : (
          <>
            <h2 className="mb-4 text-2xl font-semibold">{t('error_activating')}</h2>
            <p className="text-red-600">{t('error_message')}</p>
          </>
        )}
      </div>
    </div>
  );
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

Page.messages = ['ActivateUser', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  const { id } = context.query;

  const user = await prisma.user.findFirst({
    where: {
      id: id as string
    }
  });

  if (!user) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }
  let success = false;

  if (!user.emailVerified) {
    const updatedUser = await prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        emailVerified: new Date(),
        confirmed: true
      }
    });
    if (updatedUser.emailVerified) {
      success = true;
    }
  }

  return {
    props: {
      messages,
      setting,
      success
    }
  };
}
