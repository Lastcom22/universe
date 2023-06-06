import ListNotification from "@/components/notification/ListNotification";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import { LAYOUT } from "@/constants";

function Page() {
  return <ListNotification/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['Notification', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
