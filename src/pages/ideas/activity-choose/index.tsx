import ChooseRoomContest from '@/components/activityChoose/ChooseRoomContest';
import { env } from '@/env.mjs';
import Layout from '@/layout';
import { type EdgeConfig } from '@/types/edge_config';
import { getUserLocaleMessages } from '@/utils/messages';
import { get } from '@vercel/edge-config';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';

function Page({ setting }: { setting: EdgeConfig }) {
  return <ChooseRoomContest settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['ChooseActivity', 'Pagination', ...Layout.messages];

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
