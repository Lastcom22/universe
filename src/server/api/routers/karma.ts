import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const karmaRouter = createTRPCRouter({
  get: protectedProcedure.input(z.object({ code: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.karma.findMany({
      where: {
        code: input.code
      },
    });
  }),
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.karma.findMany()
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        value: z.number(),
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, name, value } = input;
      return ctx.prisma.$transaction(async (tx) => {

        await tx.karma.update({
          data: {
            name: name,
            value: value,
          },
          where: {
            id: id
          }
        });
      });
    })
});
