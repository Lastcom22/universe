import { type ReactElement } from 'react';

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
