import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '../../..';
import UpdateItemCardWidget from '@/components/ui-component/Admin/CMS/CardWidget/create/Update';
import { prisma } from '@/server/db';
import type { Language, cardWidget, translationsCardWidget } from '@prisma/client';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type TranslatesCardsWidget = translationsCardWidget & { lang: Language };
export type dataWidgetCard = cardWidget & { translations: TranslatesCardsWidget[] };

function Page({ data }: { data: dataWidgetCard }) {
  return <UpdateItemCardWidget data={data} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export default Page;
Page.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const { id } = context.query;

  const ItemDb = await prisma.cardWidget.findUnique({
    where: {
      id: id as string
    },
    include: {
      translations: {
        include: {
          lang: true
        }
      }
    }
  });

  if (!ItemDb) {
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
      setting,
      data: {
        ...ItemDb,
        createdAt: ItemDb.createdAt.getTime(),
        updatedAt: ItemDb.createdAt.getTime()
      }
    }
  };
}
