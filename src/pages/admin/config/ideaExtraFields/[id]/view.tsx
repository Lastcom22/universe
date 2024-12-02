import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import DetailIdeaExtraField from '@/components/admin/config/ideaExtraField/DetailIdeaExtraField';
import { prisma } from '@/server/db';
import type { IdeaExtraField } from '@prisma/client';
import { LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page({ ideaExtraField }: { ideaExtraField: IdeaExtraField }) {
  return <DetailIdeaExtraField ideaExtrafield={ideaExtraField} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms}>
      {page}
    </Layout>
  );
};

Page.messages = ['ViewPermission', 'CreateEditExtraFields', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const ideaExtraField = await prisma.ideaExtraField.findUniqueOrThrow({
    where: { id: id as string }
  });

  if (!ideaExtraField) {
    return {
      redirect: {
        permanet: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      ideaExtraField: {
        ...ideaExtraField,
        createdAt: ideaExtraField.createdAt.getTime(),
        updatedAt: ideaExtraField.updatedAt.getTime()
      }
    }
  };
}
