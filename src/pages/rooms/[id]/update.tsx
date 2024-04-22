import UpdateRoom from '@/components/room/UpdateRoom';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import React from 'react';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { prisma } from '@/server/db';
import { type Language } from '@prisma/client';

function Page({ setting, language }: { setting: EdgeConfig; language: Language[] }) {
  return <UpdateRoom languageData={language} settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['Room', 'Unauthorized', ...Layout.messages];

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

  const language = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  return {
    props: {
      messages,
      setting,
      language
    }
  };
}
