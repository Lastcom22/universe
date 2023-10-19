import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import type { Language } from '@prisma/client';
import Admin from '../..';
import { type ReactElement } from 'react';
import AdminViewRoom from '@/components/admin/room/ViewRoom'
import {type roomFull } from '..';


function Page({ room,
  languages,
}: {
room: roomFull;
  languages: Language[];
}) {
  return <AdminViewRoom room={room} languages={languages} />
}

export default Page;

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const { id } = context.query;

  const room = await prisma.room.findUnique({
    where: {
        id: id as string
      },
      include: {
          roomInfo: {
              include: {
                  language: true
              }
          },
          users: true,
          ideas: {
            include: {
              ideaInfo: true
            }
          },
          contest: true
      }
    });

  if (!room) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const languages = await prisma.language.findMany({where: {active: true}});

  return {
    props: {
      messages,
      languages,
      room: {
        ...room,
        ideas: room.ideas.map((i)=> ({
            ...i,
            createdAt: i.createdAt.getTime(),
            updatedAt: i.updatedAt.getTime()
        })),
        contest: room.contest.map((c)=> ({
            ...c,
            startDate: c.startDate.getTime(),
            voteDate: c.voteDate?.getTime(),
            deliberationDate: c.deliberationDate?.getDate(),
            endDate: c.endDate.getTime()
        })),
        users: room.users.map((u)=>({
            ...u,
            createdAt: u.createdAt.getTime(),
            updatedAt: u.updatedAt.getTime()
        }))
      },

    }
  };
}