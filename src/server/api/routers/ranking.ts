import { createTRPCRouter, protectedOrPublicProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { nullifyPassword } from '@/utils/excludePassword';
import { z } from 'zod';

export const rankingRouter = createTRPCRouter({
  getAll: protectedOrPublicProcedure.query(async ({ ctx }) => {
    const result = await ctx.prisma.ranking.findMany({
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
        position: 'asc'
      }
    });
    result.forEach((u) => {
      u.user = nullifyPassword(u.user);
    });
  }),

  getAllInView: protectedOrPublicProcedure.query(async ({ ctx }) => {
    const result = await ctx.prisma.ranking.findMany({
      include: {
        user: {
          include: {
            _count: {
              select: {
                ideas: {
                  where: {
                    active: true,
                    state: 'PUBLISHED'
                  }
                }
              }
            },
            details: {
              include: {
                cities: true
              }
            }
          }
        }
      },
      orderBy: {
        position: 'asc'
      }
    });

    result.forEach((u) => {
      u.user = nullifyPassword(u.user);
    });

    return result;
  }),

  create: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        position: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.ranking.create({
        data: {
          userId: input.id,
          position: input.position
        }
      });
    }),

  delete: protectedProcedureAdmin.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.ranking.delete({ where: { id: input } });
  })
});
