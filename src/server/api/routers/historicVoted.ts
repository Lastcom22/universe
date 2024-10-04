import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { subDays } from 'date-fns';

export const historicVotedRouters = createTRPCRouter({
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

    // Registros de los últimos 7 días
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
      },
      orderBy: {
        idea: {
          createdAt: 'desc'
        }
      }
    });
  })
});
