import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const AdminConfig = () => {
  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        CONFIG
      </div>
    </>
  );
};

export default AdminConfig;
AdminConfig.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
AdminConfig.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminConfig.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  return {
    props: {
      messages,
      setting
    }
  };
}
