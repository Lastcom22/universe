import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '../../..';
import { prisma } from '@/server/db';
import type { AbuseReportType, AbuseReportTypeToLanguage, Language } from '@prisma/client';
import UpdateAbuseReportType from '@/components/admin/abuseReportType/UpdateAbuseReportType';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

type TranslatedItmes = AbuseReportTypeToLanguage & { language: Language };
export type dataAbuseReportType = AbuseReportType & { abuseReportTypeInfo: TranslatedItmes[] };

function Page({ data }: { data: dataAbuseReportType }) {
  return <UpdateAbuseReportType data={data} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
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

  const ItemDb = await prisma.abuseReportType.findUnique({
    where: {
      id: id as string
    },
    include: {
      abuseReportTypeInfo: {
        include: {
          language: true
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
