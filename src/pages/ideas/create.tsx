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
import { RoleName, type ContestToLanguage } from '@prisma/client';
import { updateLastConnection } from '@/utils/updateLastConnection';
function Page({
  setting,
  contestId,
  contestRoomId,
  userId,
  contestInfo
}: {
  setting: EdgeConfig;
  contestId?: string;
  contestRoomId?: string | null;
  contestInfo?: ContestToLanguage[] | undefined;
  userId: string | undefined;
}) {
  return (
    <CreateIdea
      contestInfo={contestInfo}
      contestRoomId={contestRoomId}
      contestId={contestId?.length ? contestId : undefined}
      setting={setting}
      userId={userId}
    />
  );
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['CreateIdea', 'IdeaInfo', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  await updateLastConnection(context)
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const userSession = await getServerAuthSession(context);

  const contestId = context.query.contestId as string | undefined;

  if (!contestId && setting.abstract.reception_of_ideas === 'allow_ideas_only_inside_concurso') {
    return {
      redirect: {
        permanent: false,
        destination: '/402'
      }
    };
  }

  let whereCondition = {};

  const userAdmin = userSession?.user?.role?.name === RoleName.ADMIN;

  const userMe = userSession?.user?.id ?? undefined;

  if (userAdmin) {
    whereCondition = {
      id: contestId
    };
  } else {
    whereCondition = {
      id: contestId,
      OR: [
        {
          room: {
            users: {
              some: {
                id: userMe
              }
            }
          }
        },
        {
          room: {
            access: 'DIRECT'
          }
        },
        {
          roomId: null
        }
      ]
    };
  }

  if (contestId) {
    const now = new Date();
    const contest = await prisma.contest.findFirst({
      where: whereCondition,
      include: {
        contestInfo: true
      }
    });

    if (contest) {
      const endDate = contest.voteDate ?? contest.deliberationDate ?? contest.endDate;

      if (!(contest.startDate <= now && endDate >= now)) {
        return {
          redirect: {
            permanent: false,
            destination: '/404'
          }
        };
      } else {
        return {
          props: {
            messages,
            contestRoomId: contest.roomId ?? null,
            contestId: contestId ?? '',
            contestInfo: contest.contestInfo,
            userId: userSession?.user.id ?? null,
            setting
          }
        };
      }
    } else {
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
      contestId: '',
      userId: userSession?.user.id ?? null,
      setting
    }
  };
}
