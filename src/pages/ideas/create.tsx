import CreateIdea from '@/components/idea/CreateIdea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { getServerAuthSession } from '@/server/auth';
import { prisma } from '@/server/db';
function Page({ setting, contestId, userId }: { setting: EdgeConfig; contestId?: string; userId: string | undefined }) {
  return <CreateIdea contestId={contestId?.length ? contestId : undefined} setting={setting} userId={userId} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['CreateIdea', 'IdeaInfo', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const userSession = await getServerAuthSession(context);

  const contestId = context.query.contestId as string | undefined;

  if (!contestId && setting.abstract.reception_of_ideas === 'allow_ideas_only_inside_concurso') {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  if (contestId) {
    const now = new Date();
    const contest = await prisma.contest.findFirst({
      where: {
        id: contestId,
        OR: [
          {
            startDate: {
              gt: now
            }
          },
          {
            endDate: {
              lt: now
            }
          }
        ]
      }
    });

    if (contest) {
      return {
        redirect: {
          permanent: false,
          destination: '/404'
        }
      };
    }
  }

  return {
    props: {
      messages,
      contestId: contestId ?? '',
      userId: userSession?.user.id,
      setting
    }
  };
}
