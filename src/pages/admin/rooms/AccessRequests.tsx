/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import type { RoomInvitation, User } from '@prisma/client';
import Admin from '..';
import { prisma } from '@/server/db';
import { type roomFull } from '.';
import AdminRooms from '@/components/admin/room/AccessRequests';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

type props = RoomInvitation & { room: roomFull; user: User };

function Page({ roomInvitation, totalRoomsInvitation }: { roomInvitation: props[]; totalRoomsInvitation: number }) {
  return <AdminRooms roomInvitation={roomInvitation} totalRoomsInvitation={totalRoomsInvitation} />;
}

export default Page;

Page.messages = ['AdminExpertArea', 'AdminIdeas', ...Admin.messages, ...Layout.messages];
Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="requestAccess" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const disabledRoom = setting.rooms.disabled === 'true';

  if (disabledRoom) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const roomInvitation = await prisma.roomInvitation.findMany({
    include: {
      room: {
        include: {
          roomInfo: {
            include: {
              language: true
            }
          }
        }
      },
      user: true
    }
  });

  const totalRoomsInvitation = await prisma.roomInvitation.count();

  return {
    props: {
      messages,
      setting,
      roomInvitation: roomInvitation.map((roomi) => ({
        ...roomi,
        room: {
          ...roomi.room,
          createdAt: roomi.room.createdAt.getTime()
        },
        createdAt: roomi.createdAt.getTime(),
        user: {
          ...roomi.user,
          createdAt: roomi.user.createdAt.getTime(),
          updatedAt: roomi.user.updatedAt.getTime(),
          emailVerified: roomi.user.emailVerified?.getTime() ?? null,
          lastConnectionAt: roomi.user.lastConnectionAt?.getTime() ?? null,
          passwordUpdatedAt: roomi.user.passwordUpdatedAt?.getTime() ?? null
        }
      })),
      totalRoomsInvitation
    }
  };
}
