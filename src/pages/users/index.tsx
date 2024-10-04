/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ListUser from '@/components/user/ListUser';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { getServerAuthSession } from '@/server/auth';

function Page({ setting }: { setting: EdgeConfig }) {
  return <ListUser settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['List', 'ListUser', 'Pagination', ...Layout.messages];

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

  const userAnonymize = setting.profile.anonymize_users === 'true';

  if (userAnonymize) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting
    }
  };
}
