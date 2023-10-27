
import EditKarma from "@/components/admin/karma/edit";
import { LAYOUT } from "@/constants";
import Layout from "@/layout"
import { prisma } from "@/server/db";
import { getUserLocaleMessages } from "@/utils/messages";
import type { Karma } from "@prisma/client";
import type { GetServerSidePropsContext } from "next";
import type { ReactElement } from "react"

function Page({ KarmaPoints }: { KarmaPoints: Karma }) {
    return <EditKarma KarmaPoints={KarmaPoints} />
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['AdminConfig', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const { id } = context.query

    const messages = await getUserLocaleMessages(context, Page.messages);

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
            KarmaPoints: {
                ...KarmaPoints
            }
        }
    };
}