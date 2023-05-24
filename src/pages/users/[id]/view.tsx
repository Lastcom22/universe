/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ReactElement, lazy, useState, Suspense } from 'react';
import { useSession } from 'next-auth/react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ViewUser from '@/components/user/ViewUser';

function Page() {
    return <ViewUser />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>
};


Page.messages = ['ViewUser', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
