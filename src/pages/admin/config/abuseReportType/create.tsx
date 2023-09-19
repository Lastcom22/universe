/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import type { Language } from '@prisma/client';
import { prisma } from '@/server/db';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import CreateAbuseType from '@/components/admin/abuseReportType/AbuseReportType';

function Page({ langs }: { langs: Language[] }) {
  return <CreateAbuseType langs={langs}/>;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export default Page;
Page.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const langs = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  return {
    props: {
      messages,
      langs
    }
  };
}
