import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import {GUARDS, LAYOUT } from '@/constants';
import Layout from "@/layout";
import Analytics from "@/components/profile/Analytics/Analytics";
import { get } from "@vercel/edge-config";
import { env } from "@/env.mjs";

function Page() {
  return <Analytics />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.analytics} guard={GUARDS.ADMIN}>{page}</Layout>;
};

Page.messages = ['ExpertArea','Analytics','Pagination', 'FormatRelativeDate', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
