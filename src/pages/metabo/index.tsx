import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import { GUARDS, LAYOUT } from '@/constants';
import Layout from "@/layout";
import SelectAccount from "@/components/profile/metabo/Metabo";
import { env } from "@/env.mjs";
import { get } from "@vercel/edge-config";

function Page() {
  return <SelectAccount />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.metabo} guard={GUARDS.ADMIN}>{page}</Layout>;
};

Page.messages = ['Pagination', ...Layout.messages];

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