import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import AllNotifications from "../../components/notification/AllNofications";
import Layout from "@/layout";


function PageNotifications() {
    return (
        <AllNotifications />
    );
}

PageNotifications.getLayout = function getLayout(PageNotifications: ReactElement) {
    return <Layout>{PageNotifications}</Layout>;
};
PageNotifications.messages = ['Notifications', ...Layout.messages];

export default PageNotifications;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, PageNotifications.messages);
  
    return {
      props: {
        messages
      }
    };
  }
  