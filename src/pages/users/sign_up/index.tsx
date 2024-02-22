import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import type { ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import Register from '@/components/authentication/register';
import { get } from '@vercel/edge-config';
import type { EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

const sign_up = ({ settings }: {settings: EdgeConfig}) => {
  return <Register settings={settings.login} />;
};

sign_up.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

sign_up.messages = ['Login', ...Layout.messages];

export default sign_up;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, sign_up.messages);
  const settings = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  return {
    props: {
      messages,
      settings: settings
    }
  };
}
