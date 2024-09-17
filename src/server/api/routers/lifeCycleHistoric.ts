import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';

export const lifeCycleHistoricRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
    // Cargar solo los campos necesarios de `idea` y `status`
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

    return ctx.prisma.lifeCycleHistoric.findMany({
      where: {
        idea: {
          active: true,
          state: 'PUBLISHED',
          OR: [
            {
              categoryId: { in: categoryIds },
              ideaToContest: {
                none: {}
              }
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
      select: {
        idea: true,
        status: true,
        createdAt: true
      }
    });
  })
});
