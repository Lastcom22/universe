import ViewRoom from "@/components/room/ViewRoom";
import { env } from "@/env.mjs";
import Layout from "@/layout";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";

function Page() {
    return <ViewRoom/>
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout requiredUser>{page}</Layout>
};

Page.messages = ['ViewRoom','Unauthorized', ...Layout.messages];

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
