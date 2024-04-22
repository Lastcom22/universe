import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const rankingRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.ranking.findMany({
      include: {
        user: {
          include: {
            ideas: true,
            details: {
              include: {
                cities: true
              }
            }
          }
        }
      },
      orderBy: {
        position: 'asc',
      }
    });
  }),

  create: protectedProcedure.input(z.object({
    id: z.string(),
    position: z.string(),
  })).mutation(({ctx, input}) => {
    return ctx.prisma.ranking.create({
      data: {
        userId: input.id,
        position: input.position,
      }
    })
  }),

  delete: protectedProcedure.input(z.string()).mutation(({ctx, input}) => {return ctx.prisma.ranking.delete({where: {id: input}})})

});