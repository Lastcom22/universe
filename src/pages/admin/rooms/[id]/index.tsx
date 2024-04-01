import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import type { Category, Contest, Language, Room, RoomToLanguage, User } from '@prisma/client';
import Admin from '../..';
import { type ReactElement } from 'react';
import AdminViewRoom from '@/components/admin/room/ViewRoom'
import { type FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import {type EdgeConfig } from '@/types/edge_config';

 type roomFull = Room & {
  roomInfo: (RoomToLanguage & {
      language: Language;
    })[];
    users: User[];
    contest: Contest[];
    ideas: FullIdea[];
    categories: Category[];
}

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
    <Layout namePage='room' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  const disabledRoom = setting.rooms.disabled === 'true';

  if(disabledRoom) {
    return {
        redirect: {
          permanent: false,
          destination: '/404'
        }
      };
}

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
            where: {
              active: true
            },
            include: {
              ideaInfo: {
                include: {
                  language: true
                }
              },
              createdBy: true,
              category: true,
              comments: true
            }
          },
          categories: true,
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
      setting,
      languages,
      room: {
        ...room,
        createdAt: room.createdAt.getTime(),
        categories: room.categories.map((c)=> ({
         ...c,
         createdAt: c.createdAt.getTime()
        })),
        ideas: room.ideas.map((i)=> ({
            ...i,
            createdAt: i.createdAt.getTime(),
            updatedAt: i.updatedAt.getTime(),
            category: {
              ...i.category,
              createdAt: i.category.createdAt.getTime()
            },
            createdBy: {
              ...i.createdBy,
              createdAt: i.createdAt.getTime(),
              updatedAt: i.updatedAt.getTime(),
              emailVerified: i.createdBy.emailVerified?.getTime() ?? null,
              passwordUpdatedAt: i.createdBy.passwordUpdatedAt?.getTime() ?? null
            },
            comments: i.comments.map((c)=> ({
              ...c,
              createdAt: c.createdAt.getTime()
            }))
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
            updatedAt: u.updatedAt.getTime(),
            emailVerified: u.emailVerified?.getTime() ?? null,
            passwordUpdatedAt: u.passwordUpdatedAt?.getTime() ?? null
        }))
      },

    }
  };
}