/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ReactElement } from 'react';
import { get } from '@vercel/edge-config';
import { type GetServerSidePropsContext } from 'next';

import { getUserLocaleMessages } from '@/utils/messages';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import BagForm from '@/components/admin/config/bags/BagForm';
import Admin from '..';

function Page() {
  return <BagForm mode='create' />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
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
