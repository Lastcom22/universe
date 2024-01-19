import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '../../..';
import ViewAbuseReportTypes from '@/components/admin/abuseReportType/ViewAbuseReportType';

function Page({ id }: { id: string }) {
  return <ViewAbuseReportTypes id={id} />;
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

  const { id } = context.query;

  return {
    props: {
      messages,
      id
    }
  };
}
