import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const historicVotedRouters = createTRPCRouter({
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

    return ctx.prisma.historicVoted.findMany({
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
        idea: true
      }
    });
  }),


  getAll: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.historicVoted.findMany({
        where: {
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          createdAt: true,
          idea: {
            select: {
              id: true
            }
          },
          user: {
            select: {
              id: true
            }
          }
        }
      });
    })
});
