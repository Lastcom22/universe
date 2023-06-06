import CreatePermission from "@/components/permissions/CreatePermission";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import { LAYOUT } from "@/constants";

function Page() {
  return <CreatePermission/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['CreatePermission', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
