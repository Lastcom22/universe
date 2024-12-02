import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '../../..';
import ViewAbuseReportTypes from '@/components/admin/config/abuseReportType/AbuseReportTypeView';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page({ id }: { id: string }) {
  return <ViewAbuseReportTypes id={id} />;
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

  const { id } = context.query;

  return {
    props: {
      messages,
      setting,
      id
    }
  };
}
