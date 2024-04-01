
import EditKarma from "@/components/admin/karma/edit";
import { LAYOUT } from "@/constants";
import { env } from "@/env.mjs";
import Layout from "@/layout"
import { prisma } from "@/server/db";
import { getUserLocaleMessages } from "@/utils/messages";
import type { Karma } from "@prisma/client";
import { get } from "@vercel/edge-config";
import type { GetServerSidePropsContext } from "next";
import type { ReactElement } from "react"

function Page({ KarmaPoints }: { KarmaPoints: Karma }) {
    return <EditKarma KarmaPoints={KarmaPoints} />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout namePage='settings' variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['AdminConfig', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const { id } = context.query

    const messages = await getUserLocaleMessages(context, Page.messages);
    const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
    const KarmaPoints = await prisma.karma.findUniqueOrThrow({
        where: { id: id as string },
    })

    if (!KarmaPoints) {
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
            KarmaPoints: {
                ...KarmaPoints
            }
        }
    };
}