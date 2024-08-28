import EditIdeaExtraField from "@/components/ideaExtraField/EditIdeaExtraField";
import { LAYOUT } from "@/constants";
import { env } from "@/env.mjs";
import Layout from "@/layout"
import { prisma } from "@/server/db";
import { getUserLocaleMessages } from "@/utils/messages";
import type { IdeaExtraField } from "@prisma/client";
import { get } from "@vercel/edge-config";
import type { GetServerSidePropsContext } from "next";
import type { ReactElement } from "react"

function Page({ ideaExtraFieldDb }: { ideaExtraFieldDb: IdeaExtraField }) {
    return <EditIdeaExtraField ideaExtraField={ideaExtraFieldDb} />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout namePage='settings' variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['CreateEditExtraFields', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const { id } = context.query

    const messages = await getUserLocaleMessages(context, Page.messages);
    const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

    const ideaExtraFieldDb = await prisma.ideaExtraField.findUniqueOrThrow({
        where: { id: id as string },
    })

    if (!ideaExtraFieldDb) {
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
            ideaExtraFieldDb: {
                ...ideaExtraFieldDb,
                createdAt: ideaExtraFieldDb.createdAt.getTime(),
                updatedAt: ideaExtraFieldDb.updatedAt.getTime()
            }
        }
    };
}