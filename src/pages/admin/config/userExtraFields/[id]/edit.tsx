import EditUserExtraField from "@/components/userExtraField/EditUserExtraField";
import { LAYOUT } from "@/constants";
import { env } from "@/env.mjs";
import Layout from "@/layout"
import { prisma } from "@/server/db";
import { getUserLocaleMessages } from "@/utils/messages";
import type { UserExtraField } from "@prisma/client";
import { get } from "@vercel/edge-config";
import type { GetServerSidePropsContext } from "next";
import type { ReactElement } from "react"

function Page({userExtraField}: {userExtraField: UserExtraField}) {
    return <EditUserExtraField userExtraField={userExtraField} />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout namePage='settings' variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['CreateEditExtraFields', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, Page.messages);
    const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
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
            setting,
            userExtraField: {
                ...userExtraField,
                createdAt: userExtraField.createdAt.getTime(),
                updatedAt: userExtraField.updatedAt.getTime()
            }
        }
    };
}