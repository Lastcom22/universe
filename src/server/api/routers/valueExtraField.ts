import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const valueExtraFieldRouter = createTRPCRouter({
    get: protectedProcedure
        .input(
            z.object({
                id: z.string()
            })
        )
        .query(({ ctx, input }) => {
            return ctx.prisma.ideaExtraField.findUniqueOrThrow({
                where: { id: input.id }
            })
        }),
    getFromIdea: protectedProcedure
        .input(
            z.object({
                ideaId: z.string()
            })
        )
        .query(({ ctx, input }) => {
            return ctx.prisma.valueExtraField.findMany({
                where: { ideaId: input.ideaId, ideaExtraField: {hide: false} }
            })
        }),
    getFromUser: protectedProcedure
        .input(
            z.object({
                userId: z.string()
            })
        )
        .query(({ ctx, input }) => {
            return ctx.prisma.valueExtraField.findMany({
                where: { userId: input.userId, userExtraField: {hide: false} }
            })
        })
})