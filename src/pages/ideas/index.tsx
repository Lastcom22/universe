import ListIdeas from "@/components/idea/ListIdeas";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import {type EdgeConfig } from "@/types/edge_config";
import { get } from "@vercel/edge-config";
import { env } from "@/env.mjs";

function Page({settings}: {settings: EdgeConfig}) {
  return <ListIdeas settings={settings}/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Ideas', 'Pagination', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const settings = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  return {
    props: {
      messages,
      settings
    }
  };
}
