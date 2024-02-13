import CreateIdea from "@/components/idea/CreateIdea";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import { type ReactElement } from "react";
import Layout from "@/layout";
function Page() {
  const router = useRouter();
  const contestId = (router.query.contestId ?? "") as string
  return <CreateIdea contestId={contestId.length ? contestId : undefined}/>
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['CreateIdea', 'IdeaInfo', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
