import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import createNotification from '@/utils/notifications/createNotifications';
import { NotificationCode, RoomAccess } from '@prisma/client';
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
            ctx.prisma.roomInvitation.count({
                where: {
                    managed: false
                }
            })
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
                    managed: false,
                    roomId: input.roomId
                }
            }),
            ctx.prisma.roomInvitation.count({
                where: {
                    managed: false,
                    roomId: input.roomId
                }
            })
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
        ).mutation(async ({ ctx, input }) => {
           
            const invitation = await ctx.prisma.roomInvitation.create({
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
            });

            const admins = await ctx.prisma.user.findMany({
                where: {
                   role: {
                    name: 'ADMIN',
                   }
                }
            });
            const adminIds = admins.map((admins) => admins.id);

            await ctx.prisma.$transaction(async (tx) => {
                await createNotification({
                    tx: tx,
                    notificationCodes: [NotificationCode.RequestToEnterTheRoom],
                    objectId: input.roomId,
                    usersID: adminIds,
                    ofUsers: ctx.session.user.id,
                    objectType: 'room'
                });

            });
            
            return invitation;
           
        }),
    manage: protectedProcedure
        .input(
            z.object({
                invitationId: z.string(),
                MangeDelete: z.boolean().optional()
            })
        )
        .mutation(async({ ctx, input }) => {
            const DeleteInvitation = await ctx.prisma.roomInvitation.update({
                data: { managed: true },
                where: { id: input.invitationId },
            })

            if(input.MangeDelete){
                await ctx.prisma.$transaction(async (tx) => {
                    await createNotification({
                        tx: tx,
                        notificationCodes: [NotificationCode.RoomAccessRequestRejected],
                        objectId: DeleteInvitation.roomId,
                        usersID: [DeleteInvitation.userId],
                        objectType: 'room'
                    });
                });    
            }
            
            return DeleteInvitation
        }),
});