import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import ListUserExtraField from '@/components/userExtraField/ListUserExtraField';
import type { UserExtraField } from '@prisma/client';
import { prisma } from '@/server/db';
import { LAYOUT } from '@/constants';

function Page({userExtraFields}: {userExtraFields: UserExtraField[]}) {
  return <ListUserExtraField userExtraFields={userExtraFields} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['Permissions', 'CreateEditExtraFields', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const userExtraFields = await prisma.userExtraField.findMany({})

  if(!userExtraFields) {
    return {
      redirect: {
          permanet: false,
          destination: '/404'
      }
    }
  }

  return {
    props: {
      messages,
      userExtraFields: userExtraFields.map((u) => ({
        ...u,
        createdAt: u.createdAt.getTime(),
        updatedAt: u.updatedAt.getTime()
      }))
    }
  };
}
