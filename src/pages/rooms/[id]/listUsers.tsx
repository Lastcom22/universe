import ListUsers from "@/components/room/ListUsers";
import { env } from "@/env.mjs";
import Layout from "@/layout";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";

function Page() {
    return <ListUsers/>
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout requiredUser>{page}</Layout>
};

Page.messages = ['ViewRoom','ListUser','Pagination', 'Unauthorized', ...Layout.messages];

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
