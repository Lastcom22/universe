import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import { prisma } from "@/server/db";
import type { Category, Contest, ContestToLanguage, Room, RoomToLanguage } from "@prisma/client";
import UpdateContest from "@/components/contest/UpdateContest";

export type ContestUpdateType = Contest & {contestInfo: ContestToLanguage[], room: Room & {roomInfo: RoomToLanguage[]}, categories: Category[]}

function Page({contest}: {contest: ContestUpdateType}) {
  return <UpdateContest contest={contest}/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  
  const { id } = context.query;
  
  const contestDb = await prisma.contest.findUnique({
    where: {id: id as string},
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

  if (!contestDb) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      contest: {
        ...contestDb,
        startDate: contestDb.startDate.getTime(),
        voteDate: contestDb.voteDate?.getTime() ?? null,
        deliberationDate: contestDb.deliberationDate?.getTime() ?? null,
        endDate: contestDb.endDate.getTime(),
        room: {
          ...contestDb.room,
          createdAt: contestDb.room?.createdAt.getTime() ?? null,
        },
        categories: contestDb.categories.map((cat)=> ({
          ...cat,
          createdAt: cat.createdAt.getTime()
        }))
      }
    }
  };
}
