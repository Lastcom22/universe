/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import UpdateBag from '@/components/admin/bags/UpdateBag';
import { prisma } from '@/server/db';
import type { Bag, BagToLanguage } from '@prisma/client';

export type bagUpdate = Bag & {
  bagInfo: BagToLanguage[];
};

function Page({ bag }: { bag: bagUpdate }) {
  return <UpdateBag bag={bag} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export default Page;
Page.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query as { id: string };

  const bag = await prisma.bag.findUnique({
    where: {
      id: id,
    },
    include: {
      bagInfo: true
    }
  });

  if (!bag) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      bag: {
        ...bag,
        createdAt: bag.createdAt.getTime(),
        updatedAt: bag.createdAt.getTime()
      }
    }
  };
}
