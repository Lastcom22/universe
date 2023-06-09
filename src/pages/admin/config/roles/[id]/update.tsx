import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import UpdateRole from "@/components/role/UpdateRole";
import { GUARDS, LAYOUT } from "@/constants";

function Page() {
  return <UpdateRole/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

Page.messages = ['UpdateRole', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
