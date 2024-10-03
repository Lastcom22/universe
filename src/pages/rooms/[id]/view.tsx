import ViewRoom from '@/components/room/ViewRoom';
import { env } from '@/env.mjs';
import Layout from '@/layout';
import { type EdgeConfig } from '@/types/edge_config';
import { getUserLocaleMessages } from '@/utils/messages';
import { get } from '@vercel/edge-config';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';

function Page({ setting }: { setting: EdgeConfig }) {
  return <ViewRoom settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['ViewRoom', 'Breadcrumbs', 'Pagination', 'Unauthorized', 'IdeaComponent', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const disabledRoom = setting.rooms.disabled === 'true';

  if (disabledRoom) {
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
