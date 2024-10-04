import { env } from '@/env.mjs';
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
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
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

    if (isUc3m) {
      result.forEach((us) => {
        us.user.name = null;
        us.user.email = null;
        if (us.user.details) {
          us.user.details.firstLastName = null;
          us.user.details.secondLastName = null;
          us.user.details.firstName = null;
        }
      });
    }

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
