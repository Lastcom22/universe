import EditIdeaExtraField from "@/components/ideaExtraField/EditIdeaExtraField";
import Layout from "@/layout"
import { api } from "@/utils/api";
import { getUserLocaleMessages } from "@/utils/messages";
import type { IdeaExtraField } from "@prisma/client";
import type { GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import type { ReactElement } from "react"

function Page() {
    const router = useRouter();
    const ideaExtraFieldId = router.query.id as string
    const { data: ideaExtrraField } = api.ideaExtraField.get.useQuery({ id: ideaExtraFieldId })

    return <EditIdeaExtraField ideaExtraField={ideaExtrraField as IdeaExtraField} />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>;
};

Page.messages = ['CreateEditExtraFields', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, Page.messages);

    return {
        props: {
            messages
        }
    };
}