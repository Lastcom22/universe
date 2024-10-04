import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import CreatePage from '@/components/admin/categories';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page() {
  return <CreatePage />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="category" variant={LAYOUT.cms} guard={GUARDS.EXPERT}>
      {page}
    </Layout>
  );
};

export default Page;
Page.messages = ['AdminCategories', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
