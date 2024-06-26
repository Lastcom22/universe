import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import UpdateTag from '@/components/admin/tags/updateTag';
import { prisma } from '@/server/db';
import { type Tags } from '@prisma/client';

function Page({ tag }: { tag: Tags }) {
  return <UpdateTag tag={tag} />;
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
