import { env } from '@/env.mjs';
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const categoryRouter = createTRPCRouter({
  getAll: publicProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          idContest: z.string().optional(),
          idRoom: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
      if (input?.idContest) {
        const result = await ctx.prisma.category.findMany({
          where: {
            active: true,
            selectable: true,
            contests: {
              some: {
                id: input?.idContest
              }
            },
            createdAt: {
              gte: input?.gte,
              lte: input?.lte
            }
          },
          include: {
            ideas: true,
            users: true,
            contests: true
          }
        });
        if (isUc3m) {
          result.forEach((cat) => {
            cat.users.forEach((u) => {
              u.name = null;
              u.email = null;
            });
          });
        }
        return result;
      } else if (input?.idRoom) {
        const resultR = await ctx.prisma.category.findMany({
          where: {
            active: true,
            selectable: true,
            rooms: {
              some: {
                id: input?.idRoom
              }
            },
            createdAt: {
              gte: input?.gte,
              lte: input?.lte
            }
          },
          include: {
            ideas: true,
            users: true,
            contests: true
          }
        });

        if (isUc3m) {
          resultR.forEach((cat) => {
            cat.users.forEach((u) => {
              u.name = null;
              u.email = null;
            });
          });
        }
        return resultR;
      } else {
        const resultD = await ctx.prisma.category.findMany({
          where: {
            active: true,
            selectable: true,
            createdAt: {
              gte: input?.gte,
              lte: input?.lte
            }
          },
          include: {
            ideas: true,
            users: true,
            contests: true
          }
        });

        if (isUc3m) {
          resultD.forEach((cat) => {
            cat.users.forEach((u) => {
              u.name = null;
              u.email = null;
            });
          });
        }
        return resultD;
      }
    }),
  getAnalyticsActive: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.category.findMany({
        where: {
          active: true,
          ideas: {
            some: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          }
        },
        select: {
          id: true,
          name: true
        }
      });
    }),
  getAllAvailableForContests: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.category.findMany({
      where: {
        active: true,
        selectable: true,
        OR: [
          {
            contestExclusive: true
          },
          {
            roomExclusive: false
          }
        ]
      }
    });
  }),

  getAllAvailableForRoom: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.category.findMany({
      where: {
        active: true,
        selectable: true,
        OR: [
          {
            roomExclusive: true
          },
          {
            contestExclusive: false
          }
        ]
      }
    });
  }),

  getCategoryAnalytics: protectedProcedure
    .input(
      z
        .object({
          id: z.string(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.category.findUnique({
        where: {
          id: input?.id
        },
        select: {
          id: true,
          name: true,
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            },
            select: {
              id: true,
              createdAt: true,
              updatedAt: true,
              ideaToContest: {
                select: {
                  contestId: true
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
              }
            }
          },
          users: {
            select: {
              id: true
            }
          },
          contests: {
            select: {
              id: true
            }
          }
        }
      });
    }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        color: z.string(),
        contestExclusive: z.boolean(),
        roomExclusive: z.boolean(),
        selectable: z.boolean(),
        image: z.string().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.category.create({
        data: {
          color: input.color,
          name: input.title,
          contestExclusive: input.contestExclusive,
          roomExclusive: input.roomExclusive,
          selectable: input.selectable,
          image: input?.image
        }
      });
    }),
  deleteMass: protectedProcedure
    .input(
      z.object({
        idCategory: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idCategory } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idCategory.map(async (Cat) => {
            await tx.category.update({
              where: {
                id: Cat
              },
              data: {
                active: false
              }
            });
          })
        );
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        color: z.string(),
        contestExclusive: z.boolean(),
        roomExclusive: z.boolean(),
        selectable: z.boolean(),
        image: z.string().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.category.update({
        data: {
          name: input.name,
          color: input.color,
          contestExclusive: input.contestExclusive,
          roomExclusive: input.roomExclusive,
          selectable: input.selectable,
          ...(input?.image ? { image: input?.image } : {})
        },
        where: {
          id: input.id
        }
      });
    })
});
