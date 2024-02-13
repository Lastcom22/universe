import UpdateRoom from "@/components/room/UpdateRoom";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import React from "react";

function Page() {
  return <UpdateRoom />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['Room', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}