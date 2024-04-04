import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import type { Category, Language, LifeCycle, User } from '@prisma/client';
import type { FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import Admin from '../..';
import { type ReactElement } from 'react';
import AdminViewIdea from '@/components/admin/idea/UpdateIdeas';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

function Page({
  idea,
  languages,
  categories,
  status
}: {
  idea: FullIdea & { category: Category; createdBy: User };
  languages: Language[];
  categories: Category[];
  status: LifeCycle[];
}) {
  return <AdminViewIdea status={status} idea={idea} languages={languages} categories={categories} />;
}

export default Page;

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="ideas" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const idea = await prisma.idea.findUnique({
    where: {
      id: id as string
    },
    include: {
      attachments: true,
      ideaInfo: {
        include: {
          language: true
        }
      },
      createdBy: true,
      category: true,
      status: true,
      ideaToContest: true
    }
  });

  if (!idea) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const categoryInRoom = {
    where: {
      active: true,
      selectable: true,
      rooms: {
        some: {
          id: idea.roomId ?? undefined
        }
      }
    }
  };

  const categoryInContest = {
    where: {
      active: true,
      selectable: true,
      contests: {
        some: {
          id: idea.ideaToContest[0]?.contestId
        }
      }
    }
  };

  const allCategory = {
    where: {
      roomExclusive: false,
      contestExclusive: false
    }
  };

  const where = idea.roomId ? categoryInRoom.where : idea.ideaToContest?.[0]?.contestId ? categoryInContest.where : allCategory.where;

  const categories = await prisma.category.findMany({
    where
  });

  const languages = await prisma.language.findMany({ where: { active: true } });
  const status = await prisma.lifeCycle.findMany({ where: { active: true } });

  return {
    props: {
      messages,
      setting,
      status,
      languages,
      categories: categories.map((cat) => ({
        ...cat,
        createdAt: cat.createdAt.getTime()
      })),
      idea: {
        ...idea,
        category: {
          ...idea.category,
          createdAt: idea.category.createdAt.getTime()
        },
        createdAt: idea.createdAt.getTime(),
        updatedAt: idea.updatedAt.getTime(),
        attachments: idea.attachments.map((att) => {
          return {
            ...att,
            createdAt: att.createdAt.getTime(),
            updatedAt: att.updatedAt.getTime()
          };
        }),
        createdBy: {
          ...idea.createdBy,
          createdAt: idea.createdAt.getTime(),
          updatedAt: idea.updatedAt.getTime(),
          emailVerified: idea.createdBy.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: idea.createdBy.passwordUpdatedAt?.getTime() ?? null
        }
      }
    }
  };
}
