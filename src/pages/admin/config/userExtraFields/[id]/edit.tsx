import EditUserExtraField from "@/components/userExtraField/EditUserExtraField";
import { LAYOUT } from "@/constants";
import Layout from "@/layout"
import { prisma } from "@/server/db";
import { getUserLocaleMessages } from "@/utils/messages";
import type { UserExtraField } from "@prisma/client";
import type { GetServerSidePropsContext } from "next";
import type { ReactElement } from "react"

function Page({userExtraField}: {userExtraField: UserExtraField}) {
    return <EditUserExtraField userExtraField={userExtraField} />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['CreateEditExtraFields', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, Page.messages);

    const { id } = context.query

    const userExtraField = await prisma.userExtraField.findUniqueOrThrow({
        where: { id: id as string}
    })

    if (!userExtraField) {
        return {
            redirect: {
                permanet: false,
                destination: '/404'
            }
        }
    }

    return {
        props: {
            messages,
            userExtraField: {
                ...userExtraField,
                createdAt: userExtraField.createdAt.getTime(),
                updatedAt: userExtraField.updatedAt.getTime()
            }
        }
    };
}