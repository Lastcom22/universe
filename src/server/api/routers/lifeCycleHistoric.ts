import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const lifeCycleHistoricRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.lifeCycleHistoric.findMany({
      include: {
        idea: true,
        status: true
      }
    });
  }),

  getAllAnalyticsRange: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.lifeCycleHistoric.findMany({
        where: {
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        include: {
          idea: true,
          oldStatus: {
            include: {
              LifeCycleGroup: true
            }
          },
          status: {
            include: {
              LifeCycleGroup: true
            }
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });
    })
});
