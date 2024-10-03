import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import type { Contest, ContestToLanguage, Notification, NotificationUser } from '@prisma/client';
import ViewNotificationsToContest from '@/components/contest/NotificationsToContest';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { getServerAuthSession } from '@/server/auth';
export type NotificationToContest = NotificationUser & { notification: Notification };

function Page({
  contestId,
  contestName,
  uniqueNotifications
}: {
  uniqueNotifications: NotificationToContest[];
  contestId: string;
  contestName?: string;
}) {
  return <ViewNotificationsToContest uniqueNotifications={uniqueNotifications} contestName={contestName} contestId={contestId} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Breadcrumbs', 'Unauthorized', 'FormatRelativeDate', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const userSession = await getServerAuthSession(context);

  const { id } = context.query;

  const notificationsToContest = await prisma.notificationUser.findMany({
    where: {
      contestId: id as string
    },
    include: {
      notification: true,
      Contest: {
        include: {
          contestInfo: true
        }
      }
    },
    orderBy: {
      sendingDate: 'asc'
    }
  });

  const isAdmin = userSession?.user.role?.name === 'ADMIN';

  if (!isAdmin) {
    return {
      redirect: {
        permanent: false,
        destination: '/402'
      }
    };
  }

  const uniqueNotifications = Object.values(
    notificationsToContest?.reduce((acc, { notification, ...rest }) => {
      const code = notification.code;

      if (!acc[code]) {
        acc[code] = { notification, ...rest };
      }

      return acc;
    }, {} as Record<string, NotificationUser & { notification: Notification; Contest?: (Contest & { contestInfo: ContestToLanguage[] }) | null }>)
  );

  return {
    props: {
      messages,
      setting,
      contestId: id,
      contestName: uniqueNotifications[0]?.Contest?.contestInfo[0]?.title ?? null,
      uniqueNotifications: uniqueNotifications.map((noti) => ({
        ...noti,
        createdAt: noti.createdAt.getTime(),
        sentAt: noti.sentAt?.getTime() ?? null,
        seenAt: noti.seenAt?.getTime() ?? null,
        sendingDate: noti.sendingDate?.getTime() ?? null,
        Contest: {
          ...noti.Contest,
          startDate: noti.Contest?.startDate.getTime(),
          voteDate: noti.Contest?.voteDate?.getTime() ?? null,
          deliberationDate: noti.Contest?.deliberationDate?.getTime() ?? null,
          endDate: noti.Contest?.endDate.getTime()
        }
      }))
    }
  };
}
