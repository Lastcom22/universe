import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { subDays } from 'date-fns';

export const lifeCycleHistoricRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.lifeCycleHistoric.findMany({
      select: {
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
      select: {
        categories: {
          select: { id: true }
        },
        contests: {
          select: { id: true }
        }
      }
    });

    if (!userSession) return;

    const categoryIds = userSession.categories.map((category) => category.id);
    const contestIds = userSession.contests.map((contest) => contest.id);
    const sevenDaysAgo = subDays(new Date(), 7);

    return ctx.prisma.historicVoted.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo
        },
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
                    in: categoryIds
                  }
                }
              ]
            },
            {
              ideaToContest: {
                some: {
                  contestId: { in: contestIds }
                }
              }
            }
          ]
        }
      },
      include: {
        idea: {
          select: {
            id: true,
            createdAt: true
          }
        }
      }
    });
  })
});
