import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import ListUserExtraField from '@/components/admin/config/userExtraField/ListUserExtraField';
import type { UserExtraField } from '@prisma/client';
import { prisma } from '@/server/db';
import { LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page({ userExtraFields }: { userExtraFields: UserExtraField[] }) {
  return <ListUserExtraField userExtraFields={userExtraFields} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms}>
      {page}
    </Layout>
  );
};

Page.messages = ['Permissions', 'CreateEditExtraFields', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const userExtraFields = await prisma.userExtraField.findMany({
    orderBy: {
      position: 'asc'
    }
  });

  if (!userExtraFields) {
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
      userExtraFields: userExtraFields.map((u) => ({
        ...u,
        createdAt: u.createdAt.getTime(),
        updatedAt: u.updatedAt.getTime()
      }))
    }
  };
}
