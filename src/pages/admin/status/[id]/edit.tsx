import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { GUARDS, LAYOUT } from '@/constants';
import Admin from '..';
import EditStatus from '@/components/admin/status/edit/edit';
import type { LifeCycle, LifeCycleGroup, Notification, NotificationToLanguage } from '@prisma/client';

export type statusAndGroup = LifeCycle & {
  LifeCycleGroup: LifeCycleGroup;
};

export type NotificationStatus = Notification & {
  info: NotificationToLanguage[]
}

function Page({ status, notification }: { status: statusAndGroup; notification:  NotificationStatus}) {
  return <EditStatus status={status} notification={notification}/>;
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

  const notification = await prisma.notification.findFirst({
    where: {
     code: status?.id
    },
    include: {
      info: true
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
      status,
      notification
    }
  };
}
