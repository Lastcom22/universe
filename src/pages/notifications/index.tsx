import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import AllNotifications from "../../components/notification/AllNofications";
import Layout from "@/layout";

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

  return {
    props: {
      messages
    }
  };
}
