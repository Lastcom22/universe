import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';
import { type Tags } from '@prisma/client';

import { getUserLocaleMessages } from '@/utils/messages';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import { prisma } from '@/server/db';
import TagForm from '@/components/admin/config/tags/TagForm';
import Admin from '..';

function Page({ tag }: { tag: Tags }) {
  return <TagForm mode='update' tag={tag} />;
}

export default Page;
Page.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query as { id: string };

  const tag = await prisma.tags.findUnique({
    where: {
      id: id
    }
  });

  if (!tag) {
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
      tag: {
        ...tag,
        createdAt: tag.createdAt.getTime(),
        updatedAt: tag.updatedAt.getTime()
      }
    }
  };
}
