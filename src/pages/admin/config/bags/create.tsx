/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import CreateSacks from '@/components/admin/bags/CreateSacks';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page() {
  return <CreateSacks />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage='settings' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export default Page;
Page.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  return {
    props: {
      messages,
      setting
    }
  };
}
