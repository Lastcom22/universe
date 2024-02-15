import Layout from "@/layout";
import AwaitingRequests from "@/components/room/AwaitingRequests";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import { env } from "@/env.mjs";

function Page() {
    return <AwaitingRequests />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout requiredUser>{page}</Layout>
};

Page.messages = ['ViewRoom','ListUser', 'ListRoomInvitation', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, Page.messages);

    const disabledRoom = env.NEXT_PUBLIC_CONFIG_DISABLED_ROOMS === 'true';

    if(disabledRoom) {
      return {
          redirect: {
            permanent: false,
            destination: '/404'
          }
        };
  }

    return {
        props: {
            messages
        }
    };
}
