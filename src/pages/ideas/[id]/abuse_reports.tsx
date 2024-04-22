import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import CreateAbuseReport from '../../../components/idea/abuse_reports/CreateAbuseReports';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page({ id }: { id: string }) {
  return <CreateAbuseReport id={id} type="IDEA" />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};
Page.messages = ['AbuseReport', ...Layout.messages];

export default Page;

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
