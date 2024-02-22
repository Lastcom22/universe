import CreateContest from "@/components/contest/CreateContest";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import { env } from "@/env.mjs";
import {type EdgeConfig } from "@/types/edge_config";
import { get } from "@vercel/edge-config";

function Page({setting}: {setting: EdgeConfig}) {
  return <CreateContest setting={setting}/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
