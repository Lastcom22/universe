import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { getUserLocaleMessages } from '@/utils/messages';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import NotificationUpdate from '@/components/admin/config/notifications/NotificationUpdate';

function Page() {
  return <NotificationUpdate />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="notifications" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['Notification', 'Unauthorized', ...Layout.messages];

export default Page;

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
