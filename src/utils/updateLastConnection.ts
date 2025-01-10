
import { type GetServerSidePropsContext } from "next";
import { getServerSession } from "next-auth";

import { prisma } from "@/server/db";
import { authOptions } from "@/server/auth";

export async function updateLastConnection(context: GetServerSidePropsContext) {
    try {
        const session = await getServerSession(context.req, context.res, authOptions);

        if (!session?.user?.email) {
            console.error("Unauthorized attempt to update connection");
            return;
        }

        await prisma.user.update({
            where: { email: session.user.email },
            data: { lastConnectionAt: new Date() }
        });
        console.log(`Last connection updated for: ${session.user.email}`);
    } catch (error) {
        console.error("Error updating last connection:", error);
    }
}