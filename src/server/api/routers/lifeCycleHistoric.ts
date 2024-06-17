import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';

export const lifeCycleHistoricRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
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
  })
});
