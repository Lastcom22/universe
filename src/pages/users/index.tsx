/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ReactElement, lazy, useState, Suspense } from 'react';
import { useSession } from 'next-auth/react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ListUser from '@/components/user/ListUser';

function Page() {
    return <ListUser />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>
};


Page.messages = ['List', 'ListUser', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
