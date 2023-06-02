import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { ExtraFieldType } from "@prisma/client";
import { connect } from "http2";

export const valueExtraFieldRouter = createTRPCRouter({
    getAll: protectedProcedure
        .query(({ ctx }) => {
            return ctx.prisma.ideaExtraField.findMany();
        }),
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
                where: { ideaId: input.ideaId }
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
                where: { userId: input.userId }
            })
        }),
    createForIdea: protectedProcedure
        .input(
            z.object({
                lista: z.array(z.object({
                    ideaId: z.string(),
                    ideaExtraFieldId: z.string(),
                    value: z.string(),
                })),
            })
        )
        .mutation(({ ctx, input }) => {
            return ctx.prisma.valueExtraField.createMany({
                data: input.lista.map((item) => {
                    return {
                        ideaExtraField: {
                            connect: { id: item.ideaExtraFieldId }
                        },
                        idea: {
                            connect: { id: item.ideaId }
                        },
                        value: item.value
                    }
                })

            })
        }),
    editForIdea: protectedProcedure
        .input(
            z.array(
                z.object({
                    ideaId: z.string(),
                    ideaExtraFieldId: z.string(),
                    value: z.string(),
                    id: z.string().optional(),
                }))
        )
        .mutation(({ ctx, input }) => {
            return ctx.prisma.$transaction(
                input.map((data) => {
                    return ctx.prisma.valueExtraField.upsert({
                        where: (data.id ? { id: data.id } : { id: ''}),
                        update: {
                            ideaExtraField: {
                                connect: { id: data.ideaExtraFieldId }
                            },
                            idea: {
                                connect: { id: data.ideaId }
                            },
                            value: data.value
                        },
                        create: {
                            ideaExtraField: {
                                connect: { id: data.ideaExtraFieldId }
                            },
                            idea: {
                                connect: { id: data.ideaId }
                            },
                            value: data.value
                        }
                    })
                })
            )
        }),
    createForUser: protectedProcedure
        .input(
            z.object({
                userId: z.string(),
                userExtraFieldId: z.string(),
                value: z.string(),
            })
        )
        .mutation(({ ctx, input }) => {
            return ctx.prisma.valueExtraField.create({
                data: {
                    userExtraField: {
                        connect: { id: input.userExtraFieldId }
                    },
                    user: {
                        connect: { id: input.userId }
                    },
                    value: input.value
                }
            })
        }),
    editForUser: protectedProcedure
    .input(
        z.array(
            z.object({
                userId: z.string(),
                userExtraFieldId: z.string(),
                value: z.string(),
                id: z.string().optional(),
            }))
        )
        .mutation(({ ctx, input }) => {
            return ctx.prisma.$transaction(
                input.map((data) => {
                    return ctx.prisma.valueExtraField.upsert({
                        where: (data.id ? { id: data.id } : { id: ''}),
                        update: {
                            userExtraField: {
                                connect: { id: data.userExtraFieldId }
                            },
                            user: {
                                connect: { id: data.userId }
                            },
                            value: data.value
                        },
                        create: {
                            userExtraField: {
                                connect: { id: data.userExtraFieldId }
                            },
                            user: {
                                connect: { id: data.userId }
                            },
                            value: data.value
                        }
                    })
                })
            )
        })
})