import Layout from '@/layout';
import { type ReactElement } from 'react';
import { LAYOUT } from '@/constants';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ErrorPage = () => {
  return <>Error</>;
};

ErrorPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.minimal}>{page}</Layout>;
};

ErrorPage.messages = ['ErrorPage', ...Layout.messages];

export default ErrorPage;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ErrorPage.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
