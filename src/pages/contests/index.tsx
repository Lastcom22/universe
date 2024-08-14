import ListContest from '@/components/contest/ListContest';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { getServerAuthSession } from '@/server/auth';

function Page({ setting }: { setting: EdgeConfig }) {
  return <ListContest settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  //settings
  const require_login = setting?.login.require_login === 'true';
  if (require_login) {
    const userSession = await getServerAuthSession(context);
    if (!userSession?.user) {
      return {
        redirect: {
          permanent: false,
          destination: '/login'
        }
      };
    }
  }

  return {
    props: {
      messages,
      setting
    }
  };
}
