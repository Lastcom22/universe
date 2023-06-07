import EditUserExtraField from "@/components/userExtraField/EditUserExtraField";
import Layout from "@/layout"
import { api } from "@/utils/api";
import { getUserLocaleMessages } from "@/utils/messages";
import type { UserExtraField } from "@prisma/client";
import type { GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import type { ReactElement } from "react"

function Page() {
    const router = useRouter();
    const userExtraFieldId = router.query.id as string

    const {data: userExtraFieldData} = api.userExtraField.get.useQuery({ id: userExtraFieldId})

    return <EditUserExtraField userExtraField={userExtraFieldData as UserExtraField} />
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