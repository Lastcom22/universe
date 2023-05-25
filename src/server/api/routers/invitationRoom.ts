import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { includes } from 'lodash';
import { z } from 'zod';

export const inivitationRoomRouter = createTRPCRouter({
    getALL: protectedProcedure.input( z.object({ take: z.number(), skip: z.number() })).query(({ ctx, input }) => {
        return ctx.prisma.$transaction([
            ctx.prisma.roomInvitation.findMany({
                take: input.take,
                skip: input.skip,
                include: {
                    room: true,
                    user: true
                }
            }),
            ctx.prisma.roomInvitation.count()
        ])
    })
});