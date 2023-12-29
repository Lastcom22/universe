import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import ViewStatus from '@/components/admin/status/viewStatus/view';
import {type statusAndGroup } from './edit';

function Page({ status }: { status: statusAndGroup }) {
  return <ViewStatus status={status} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export default Page;
Page.messages = ['AdminStatus', 'Notification', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const { id } = context.query;

  const status = await prisma.lifeCycle.findUnique({
    where: {
      id: id as string
    },
    include: {
      LifeCycleGroup: true
    }
  });

  if (!status) {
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
      status
    }
  };
}
