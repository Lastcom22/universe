import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import UpdateIdea from '@/components/idea/UpdateIdea';
import { type IdeaView } from '@/components/ui-component/Idea';
import { getServerAuthSession } from '@/server/auth';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import AuthorizedToEdit from '@/utils/IdeasActions/AuthorizedToEdit';
function Page({ idea, setting }: { idea: IdeaView; setting: EdgeConfig }) {
  return <UpdateIdea idea={idea} fromContribution={false} setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['UpdateIdea', 'IdeaInfo', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const userSession = await getServerAuthSession(context);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const ideaDb = await prisma.idea.findUnique({
    where: { id: id as string },
    include: {
      authors: true,
      createdBy: true,
      bag: true,
      category: true,
      status: true,
      Room: true,
      comments: true,
      tags: true,
      attachments: true,
      userInteractions: {
        where: {
          userId: userSession?.user.id
        }
      },
      valueExtraField: {
        include: {
          ideaExtraField: true
        }
      },
      ideaToContest: {
        include: {
          contest: true
        }
      }
    }
  });

  if (!ideaDb) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const EditIdea = AuthorizedToEdit({ idea: ideaDb, user: { id: userSession?.user.id ?? null } });

  if (!EditIdea.Authorized) {
    return {
      redirect: {
        permanent: false,
        destination: '/402'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      idea: {
        ...ideaDb,
        category: {
          ...ideaDb.category,
          createdAt: ideaDb.category.createdAt.getTime()
        },
        createdAt: ideaDb.createdAt.getTime(),
        updatedAt: ideaDb.createdAt.getTime(),
        createdBy: {
          ...ideaDb.createdBy,
          password: null,
          salt: null,
          createdAt: ideaDb.createdBy.createdAt.getTime(),
          updatedAt: ideaDb.createdBy.updatedAt.getTime(),
          emailVerified: ideaDb.createdBy.emailVerified?.getTime() ?? null,
          lastConnectionAt: ideaDb.createdBy.lastConnectionAt?.getTime() ?? null,
          passwordUpdatedAt: ideaDb.createdBy.passwordUpdatedAt?.getTime() ?? null
        },
        ideaToContest: ideaDb.ideaToContest.map((contest) => ({
          ...contest,
          contest: {
            ...contest.contest,
            startDate: contest.contest.startDate.getTime(),
            endDate: contest.contest.endDate.getTime(),
            deliberationDate: contest.contest.deliberationDate?.getTime() ?? null,
            voteDate: contest.contest.voteDate?.getTime() ?? null
          }
        })),
        authors: ideaDb.authors.map((x) => {
          return {
            ...x,
            password: null,
            salt: null,
            createdAt: x.createdAt.getTime(),
            updatedAt: x.updatedAt.getTime(),
            emailVerified: x.emailVerified?.getTime() ?? null,
            lastConnectionAt: x.lastConnectionAt?.getTime() ?? null,
            passwordUpdatedAt: x.passwordUpdatedAt?.getTime() ?? null
          };
        }),
        bag: null,
        userInteractions: ideaDb.userInteractions.map((x) => {
          return { ...x, createdAt: x.createdAt.getTime(), updatedAt: x.updatedAt.getTime() };
        }),
        comments: ideaDb.comments.map((x) => {
          return { ...x, createdAt: x.createdAt.getTime() };
        }),
        valueExtraField: ideaDb.valueExtraField.map((extra) => {
          return {
            ...extra,
            createdAt: extra.createdAt.getTime(),
            updatedAt: extra.updatedAt.getTime(),
            ideaExtraField: {
              ...extra.ideaExtraField,
              createdAt: extra.ideaExtraField?.createdAt.getTime(),
              updatedAt: extra.ideaExtraField?.updatedAt.getTime()
            }
          };
        }),
        attachments: ideaDb.attachments.map((att) => {
          return {
            ...att,
            createdAt: att.createdAt.getTime(),
            updatedAt: att.updatedAt.getTime()
          };
        })
      }
    }
  };
}
