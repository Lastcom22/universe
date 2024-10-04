import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import type { Category, Contest, ContestToLanguage, Language, Room, RoomToLanguage } from '@prisma/client';
import UpdateContest from '@/components/contest/UpdateContest';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { getServerAuthSession } from '@/server/auth';

export type ContestUpdateType = Contest & {
  contestInfo: ContestToLanguage[];
  room: Room & { roomInfo: RoomToLanguage[] };
  categories: Category[];
};

function Page({ setting, language, contest }: { setting: EdgeConfig; language: Language[]; contest: ContestUpdateType }) {
  return <UpdateContest languageData={language} contest={contest} setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const userSession = await getServerAuthSession(context);

  const isAdmin = userSession?.user.role?.name === 'ADMIN';

  const { id } = context.query;

  const contestDb = isAdmin
    ? await prisma.contest.findUnique({
        where: { id: id as string },
        include: {
          contestInfo: true,
          room: {
            include: {
              roomInfo: true
            }
          },
          categories: true
        }
      })
    : undefined;

  if (!contestDb) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const language = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  return {
    props: {
      messages,
      setting,
      language,
      contest: {
        ...contestDb,
        startDate: contestDb.startDate.getTime(),
        voteDate: contestDb.voteDate?.getTime() ?? null,
        deliberationDate: contestDb.deliberationDate?.getTime() ?? null,
        endDate: contestDb.endDate.getTime(),
        room: {
          ...contestDb.room,
          createdAt: contestDb.room?.createdAt.getTime() ?? null
        },
        categories: contestDb.categories.map((cat) => ({
          ...cat,
          createdAt: cat.createdAt.getTime()
        }))
      }
    }
  };
}
