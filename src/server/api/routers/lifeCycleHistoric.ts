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

  getAllFromExpert: protectedProcedure.query(async ({ ctx }) => {
    const userIdSession = ctx.session.user.id;

    const userSession = await ctx.prisma.user.findUnique({
      where: {
        id: userIdSession
      },
      include: {
        categories: true,
        contests: true
      }
    });

    if (!userSession) return;

    return ctx.prisma.lifeCycleHistoric.findMany({
      where: {
        idea: {
          active: true,
          state: 'PUBLISHED',
          OR: [
            {
              AND: [
                {
                  ideaToContest: {
                    none: {}
                  },
                  categoryId: {
                    in: userSession.categories.map((category) => category.id)
                  }
                }
              ]
            },
            {
              ideaToContest: {
                some: {
                  contest: {
                    id: {
                      in: userSession.contests.map((contest) => contest.id)
                    }
                  }
                }
              }
            }
          ]
        }
      },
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
        select: {
          id: true,
          diffTime: true,
          idea: {
            select: {
              id: true
            }
          },
          oldStatus: {
            select: {
              id: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          },
          status: {
            select: {
              id: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          },
        },
        orderBy: {
          createdAt: 'asc'
        }
      });
    })
});
