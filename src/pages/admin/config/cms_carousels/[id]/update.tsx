import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '../../..';
import UpdateItems from '@/components/ui-component/Admin/CMS/Carrousel/CreateItems/Update';
import { prisma } from '@/server/db';
import type { CarouselToTranslation, Language, cms_carousels } from '@prisma/client';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

type TranslatedItmes = CarouselToTranslation & { lang: Language };
export type dataCarrousel = cms_carousels & { translations: TranslatedItmes[] };

function Page({ data }: { data: dataCarrousel }) {
  return <UpdateItems data={data} />;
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

  const ItemDb = await prisma.cms_carousels.findUnique({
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
