import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const lifeCycleRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.lifeCycle.findMany({
      where: {
        active: true
      },
      include: {
        ideas: {
          where: {
            active: true,
            state: 'PUBLISHED'
          }
        }
      }
    });
  }),

  getAllRangeAnalytics: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.lifeCycle.findMany({
        where: {
          active: true
        },
        include: {
          LifeCycleGroup: true,
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          }
        }
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        order: z.number(),
        LifeCycleGroupId: z.string(),
        vote: z.boolean(),
        edit: z.boolean(),
        contribute: z.boolean(),
        image: z.string().optional(),
        Comment: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.lifeCycle.create({
        data: {
          comment: input.Comment,
          vote: input.vote,
          order: input.order,
          edit: input.edit,
          contribute: input.contribute,
          LifeCycleGroupId: input.LifeCycleGroupId,
          name: input.title,
          ...(input.image ? { image: input?.image } : {})
        }
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string(),
        order: z.number(),
        LifeCycleGroupId: z.string(),
        vote: z.boolean(),
        edit: z.boolean(),
        contribute: z.boolean(),
        image: z.string().optional(),
        Comment: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.lifeCycle.update({
        where: {
          id: input.id
        },
        data: {
          comment: input.Comment,
          vote: input.vote,
          edit: input.edit,
          order: input.order,
          contribute: input.contribute,
          LifeCycleGroupId: input.LifeCycleGroupId,
          name: input.title,
          ...(input.image ? { image: input?.image } : {})
        }
      });
    }),

  delete: protectedProcedure.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.lifeCycle.update({ where: { id: input }, data: { active: false } });
  }),

  deleteMass: protectedProcedure
    .input(
      z.object({
        idStatus: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idStatus } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idStatus.map(async (st) => {
            await tx.lifeCycle.update({
              where: {
                id: st
              },
              data: {
                active: false
              }
            });
          })
        );
      });
    })
});
