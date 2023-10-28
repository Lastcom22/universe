import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import { LAYOUT } from '@/constants';
import Layout from "@/layout";
import SelectAccount from "@/components/profile/Metabo";

function Page() {
  return <SelectAccount />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.metabo}>{page}</Layout>;
};

Page.messages = ['ExpertArea','Analytics','Pagination', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}