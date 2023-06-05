import CreateIdeaExtraField from "@/components/ideaExtraField/CreateIdeaExtraField";
import Layout from "@/layout"
import { getUserLocaleMessages } from "@/utils/messages";
import type { GetServerSidePropsContext } from "next";
import type { ReactElement } from "react"

function Page() {
    return <CreateIdeaExtraField />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>;
};

Page.messages = ['CreateEditIdeaExtraFields', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, Page.messages);

    return {
        props: {
            messages
        }
    };
}