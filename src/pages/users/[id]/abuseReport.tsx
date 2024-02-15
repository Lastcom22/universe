import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import CreateAbuseReport from '../../../components/idea/abuse_reports/CreateAbuseReports';
import Layout from '@/layout';

function Page({ id }: { id: string }) {
  return <CreateAbuseReport id={id} type="USER" />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};
Page.messages = ['AbuseReport', ...Layout.messages];

export default Page;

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
