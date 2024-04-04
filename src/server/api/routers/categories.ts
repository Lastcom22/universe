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
    .query(({ ctx, input }) => {
      if (input?.idContest) {
        return ctx.prisma.category.findMany({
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
      } else if (input?.idRoom) {
        return ctx.prisma.category.findMany({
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
      } else {
        return ctx.prisma.category.findMany({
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
      }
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
      },
      include: {
        ideas: true,
        users: true,
        contests: true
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
      },
      include: {
        ideas: true,
        users: true,
        contests: true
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
        include: {
          ideas: {
            where: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            },
            include: {
              ideaInfo: true,
              ideaToContest: true,
              status: {
                include: {
                  LifeCycleGroup: true
                }
              }
            }
          },
          users: true,
          contests: true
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
