import type { ReactElement } from 'react';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

const Direct = () => {
  return <></>;
};

Direct.getLayout = function getLayout(page: ReactElement) {
  return (
    <>
      <Layout>{page}</Layout>
    </>
  );
};

Direct.messages = ['Direct', ...Layout.messages];

export default Direct;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Direct.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
