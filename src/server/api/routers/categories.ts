import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const categoryRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.category.findMany({
      include: {
        ideas: true,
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
          ...(input?.image ? { image: input?.image}: {}),
        },
        where: {
          id: input.id
        }
      });
    })
});
