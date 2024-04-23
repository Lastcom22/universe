import DetailContest from "@/components/contest/DetailContest";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import { env } from "@/env.mjs";
import { get } from "@vercel/edge-config";
import { type EdgeConfig } from "@/types/edge_config";
import { prisma } from "@/server/db";

function Page({ setting }: { setting: EdgeConfig }) {
  return <DetailContest setting={setting} />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Unauthorized', 'IdeaComponent', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const idContest = context.query.id as string;

  const contest = await prisma.contest.findFirst({
    where: {
      active: true,
      id: idContest
    }
  })

  if (!contest) {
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
      setting
    }
  };
}
