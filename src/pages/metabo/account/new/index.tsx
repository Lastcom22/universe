import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import { GUARDS, LAYOUT } from '@/constants';
import Layout from "@/layout";
import NewAccount from "@/components/profile/metabo/account/new";

function Page() {
  return <NewAccount />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.metabo} guard={GUARDS.ADMIN}>{page}</Layout>;
};

Page.messages = ['Pagination', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}