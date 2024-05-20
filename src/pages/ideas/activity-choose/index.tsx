import ChooseRoomContest from '@/components/activityChoose/ChooseRoomContest';
import { type contestCardChoose } from '@/components/ui-component/ContestCard/ChooseContestCard';
import { type RoomPropsCardChoose } from '@/components/ui-component/RoomCard/ChooseRoomCard';
import { env } from '@/env.mjs';
import Layout from '@/layout';
import { getServerAuthSession } from '@/server/auth';
import { prisma } from '@/server/db';
import { type EdgeConfig } from '@/types/edge_config';
import { getUserLocaleMessages } from '@/utils/messages';
import { get } from '@vercel/edge-config';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';

function Page({ setting, contests, rooms }: { setting: EdgeConfig; contests: contestCardChoose[]; rooms: RoomPropsCardChoose[] }) {
  return <ChooseRoomContest contests={contests} rooms={rooms} settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['ChooseActivity', 'Pagination', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const userSession = await getServerAuthSession(context);
  const userId = userSession?.user.id;

  if (!userId)
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };

  const today = new Date();

  const rooms = await prisma.room.findMany({
    where: {
      active: true,
      OR: [
        {
          users: {
            some: {
              id: userId
            }
          }
        },
        {
          access: 'DIRECT'
        }
      ]
    },
    select: {
      id: true,
      image: true,
      roomInfo: true
    }
  });

  const contests = await prisma.contest.findMany({
    where: {
      startDate: {
        lte: today
      },
      endDate: {
        gte: today
      },
      active: true,
      visibility: 'PUBLIC'
    },
    select: {
      id: true,
      image: true,
      contestInfo: true
    }
  });

  if (rooms.length <= 0 && contests.length <= 0) {
    return {
      redirect: {
        permanent: false,
        destination: '/ideas/create'
      }
    };
  }

  return {
    props: {
      messages,
      contests,
      rooms,
      setting
    }
  };
}
