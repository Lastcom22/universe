import CreateIdeaExtraField from '@/components/admin/config/ideaExtraField/CreateIdeaExtraField';
import { LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { get } from '@vercel/edge-config';
import type { GetServerSidePropsContext } from 'next';
import type { ReactElement } from 'react';

function Page() {
  return <CreateIdeaExtraField />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms}>
      {page}
    </Layout>
  );
};

Page.messages = ['CreateEditExtraFields', 'Unauthorized', ...Layout.messages];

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
