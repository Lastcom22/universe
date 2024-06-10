import type { ReactElement } from 'react';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { LAYOUT } from '@/constants';
import { get } from '@vercel/edge-config';
import {type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { api } from '@/utils/api';

const Home = () => {
  const {data, isLoading } = api.historicVoted.getAlls.useQuery();
  console.log(data)
  return <></>;
};

Home.getLayout = function getLayout(page: ReactElement) {
  return (
    <>
      <Layout >{page}</Layout>
    </>
  );
};

Home.messages = ['Home', 'Contest', 'ListUser', 'IdeaComponent', ...Layout.messages];

export default Home;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Home.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
