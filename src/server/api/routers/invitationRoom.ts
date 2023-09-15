import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { RoomAccess } from '@prisma/client';
import { z } from 'zod';

export const inivitationRoomRouter = createTRPCRouter({
    getALL: protectedProcedure.input(z.object({ take: z.number().optional(), skip: z.number().optional() })).query(({ ctx, input }) => {
        return ctx.prisma.$transaction([
            ctx.prisma.roomInvitation.findMany({
                take: input.take ?? 100,
                skip: input.skip ?? 0,
                include: {
                    room: true,
                    user: {
                        include: {
                            ideas: true
                        }
                    }
                },
                where: {
                    managed: false
                }
            }),
            ctx.prisma.roomInvitation.count({where: {
                managed: false
            }})
        ])
    }),
    getRoom: protectedProcedure.input(z.object({ take: z.number().optional(), skip: z.number().optional(), roomId: z.string().optional() })).query(({ ctx, input }) => {
        return ctx.prisma.$transaction([
            ctx.prisma.roomInvitation.findMany({
                take: input.take ?? 100,
                skip: input.skip ?? 0,
                include: {
                    room: true,
                    user: {
                        include: {
                            ideas: true
                        }
                    }
                },
                where: {
                    managed: false
                }
            }),
            ctx.prisma.roomInvitation.count({where: {
                managed: false,
                roomId: input.roomId 
            }})
        ])
    }),
    delete: protectedProcedure
        .input(
            z.object({
                invitationId: z.string()
            })
        )
        .mutation(({ ctx, input }) => {
            return ctx.prisma.roomInvitation.delete({
                where: { id: input.invitationId }
            })
        }),
    create: protectedProcedure
        .input(
            z.object({
                roomId: z.string(),
                userId: z.string(),
                type: z.enum([RoomAccess.INVITATION, RoomAccess.PETITION])
            })
        ).mutation(({ ctx, input }) => {
            return ctx.prisma.roomInvitation.create({
                data: {
                    type: input.type,
                    room: {
                        connect: { id: input.roomId }
                    },
                    user: {
                        connect: { id: input.userId }
                    },
                    createdAt: new Date()
                }
            })
        }),
    manage: protectedProcedure
        .input(
            z.object({
                invitationId: z.string()
            })
        )
        .mutation(({ ctx, input }) => {
            return ctx.prisma.roomInvitation.update({
                data: {managed: true},
                where: { id: input.invitationId }
            })
        }),
});