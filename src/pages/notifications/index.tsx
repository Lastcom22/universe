import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import AllNotifications from "../../components/notification/AllNofications";
import Layout from "@/layout";
import { env } from "@/env.mjs";
import { get } from "@vercel/edge-config";

function Page() {
  return (
    <AllNotifications />
  );
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};
Page.messages = ['WidgetNotificationList', 'AllNotifications', 'Pagination', ...Layout.messages];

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
