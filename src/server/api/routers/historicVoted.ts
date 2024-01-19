import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const historicVotedRouters = createTRPCRouter({
  getAll: protectedProcedure.input(
    z.object({
      gte: z.string().optional(),
      lte: z.string().optional()
    }).optional()
  ).query(({ ctx, input }) => {
    return ctx.prisma.historicVoted.findMany({
      where: {
        createdAt:{
          gte: input?.gte,
          lte: input?.lte
        }
      },
      include: {
        idea: true,
        user: true
      }
    });
  })
});
