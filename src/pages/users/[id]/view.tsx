import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ViewUser, { type FullUser } from '@/components/user/ViewUser';
import { prisma } from '@/server/db';

function Page({ user }: { user: FullUser }) {
  return <ViewUser user={user} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['ViewUser', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const { id } = context.query;

  const user = await prisma.user.findFirst({
    where: {
      id: id as string
    },
    include: {
      ideas: {
        include: {
          ideaInfo: {
            include: {
              language: true
            }
          },
          authors: true,
          createdBy: true,
          category: true,
          status: true,
          comments: true,
          tags: true,
          userInteractions: true          
        }
      },
      details: true,
      rooms: {
        include: {
          roomInfo: true
        }
      },
      subscriptions: {
        include: {
          idea: true
        }
      }
    }
  });

  if (!user) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }
  console.log(("////////////"))
  console.log(user.createdAt)
  return {
    props: {
      messages,
      user: {
        ...user,
        createdAt: user.createdAt.getTime(),
        updatedAt: user.updatedAt.getTime(),
        emailVerified: user.emailVerified?.getTime() ?? null,
        ideas: user.ideas.map((idea) => ({
          ...idea,
          authors: idea.authors.map((a) => ({
            ...a,
            emailVerified: a.emailVerified?.getTime() ?? null,
            createdAt: a.createdAt.getTime(),
            updatedAt: a.updatedAt.getTime()
          })),
          createdAt: idea.createdAt.getTime(),
          createdBy: { 
            ...idea.createdBy, 
            emailVerified: idea.createdBy.emailVerified?.getTime() ?? null,
            createdAt: idea.createdBy.createdAt.getTime(),
            updatedAt: idea.createdBy.updatedAt.getTime(),
          },
          updatedAt: idea.updatedAt.getTime(),

          userInteractions: idea.userInteractions.map((ui) => ({
            ...ui,
            createdAt: ui.createdAt.getTime()
          }))
        }))
      }
    }
  };
}
